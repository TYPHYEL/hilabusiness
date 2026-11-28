import { cache } from "react";
import { prisma } from "@/lib/prisma";

/** Paramètres du site (ligne unique, créée à la demande). Aucune coordonnée n'est inventée. */
export const getSettings = cache(async () => {
  return prisma.settings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
});

export type SiteSettings = Awaited<ReturnType<typeof getSettings>>;

export const SITE_NAME = "Hilabusiness";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
