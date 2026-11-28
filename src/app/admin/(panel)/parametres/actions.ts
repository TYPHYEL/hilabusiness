"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export type SettingsState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const phone = z
  .string()
  .trim()
  .max(25)
  .refine((v) => v === "" || (/^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8), "Numéro invalide (ex. +237 6XX XX XX XX)");
const url = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\//.test(v), "Le lien doit commencer par https://");

const schema = z.object({
  phone,
  whatsapp: phone,
  email: z.string().trim().max(120).refine((v) => v === "" || z.string().email().safeParse(v).success, "E-mail invalide"),
  address: z.string().trim().min(2).max(200),
  hours: z.string().trim().max(300),
  facebook: url,
  instagram: url,
  tiktok: url,
  youtube: url,
  heroImageUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || v.startsWith("/uploads/") || v.startsWith("https://res.cloudinary.com/"), "URL non autorisée"),
  aboutText: z.string().trim().max(6000),
  legalText: z.string().trim().max(10000),
  soldDisplay: z.enum(["PUBLIC", "ON_REQUEST"]),
});

export async function saveSettings(_p: SettingsState, fd: FormData): Promise<SettingsState> {
  await requireAdmin();
  const raw = Object.fromEntries(
    ["phone", "whatsapp", "email", "address", "hours", "facebook", "instagram", "tiktok", "youtube", "heroImageUrl", "aboutText", "legalText", "soldDisplay"].map(
      (k) => [k, String(fd.get(k) ?? "")],
    ),
  );
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Veuillez corriger les champs indiqués.", fieldErrors };
  }

  await prisma.settings.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
  revalidatePath("/", "layout");
  return { ok: true };
}
