"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export type TestimonialFormState = { error?: string; fieldErrors?: Record<string, string> };

const schema = z.object({
  authorName: z.string().trim().min(2, "Nom requis").max(80),
  content: z.string().trim().min(10, "Témoignage trop court").max(2000),
  authorPhotoUrl: z
    .string()
    .max(500)
    .refine((u) => u === "" || u.startsWith("/uploads/") || u.startsWith("https://res.cloudinary.com/"), "URL non autorisée"),
  rating: z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().int().min(1).max(5).optional()),
  purchaseDate: z.preprocess((v) => (v === "" || v == null ? undefined : new Date(String(v))), z.date().optional()),
  vehicleId: z.string().max(40).optional(),
  showDate: z.boolean(),
  consent: z.boolean(),
  published: z.boolean(),
});

function parse(fd: FormData) {
  return schema.safeParse({
    authorName: fd.get("authorName"),
    content: fd.get("content"),
    authorPhotoUrl: String(fd.get("authorPhotoUrl") ?? ""),
    rating: fd.get("rating"),
    purchaseDate: fd.get("purchaseDate"),
    vehicleId: fd.get("vehicleId") || undefined,
    showDate: fd.get("showDate") === "on",
    consent: fd.get("consent") === "on",
    published: fd.get("published") === "on",
  });
}

function errs(e: z.ZodError): TestimonialFormState {
  const fieldErrors: Record<string, string> = {};
  for (const i of e.issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { error: "Veuillez corriger les champs indiqués.", fieldErrors };
}

const refresh = () => {
  for (const p of ["/", "/temoignages", "/vendus"]) revalidatePath(p);
  revalidatePath("/vehicules/[slug]", "page");
};

export async function createTestimonial(_p: TestimonialFormState, fd: FormData): Promise<TestimonialFormState> {
  await requireAdmin();
  const parsed = parse(fd);
  if (!parsed.success) return errs(parsed.error);
  const d = parsed.data;
  await prisma.testimonial.create({
    data: { ...d, authorPhotoUrl: d.authorPhotoUrl || null, vehicleId: d.vehicleId || null },
  });
  refresh();
  redirect("/admin/temoignages");
}

export async function updateTestimonial(id: string, _p: TestimonialFormState, fd: FormData): Promise<TestimonialFormState> {
  await requireAdmin();
  const parsed = parse(fd);
  if (!parsed.success) return errs(parsed.error);
  const d = parsed.data;
  await prisma.testimonial.update({
    where: { id },
    data: {
      ...d,
      authorPhotoUrl: d.authorPhotoUrl || null,
      vehicleId: d.vehicleId || null,
      rating: d.rating ?? null,
      purchaseDate: d.purchaseDate ?? null,
    },
  });
  refresh();
  redirect("/admin/temoignages");
}

export async function deleteTestimonial(id: string) {
  await requireAdmin();
  await prisma.testimonial.delete({ where: { id } }).catch(() => null);
  refresh();
  revalidatePath("/admin/temoignages");
}
