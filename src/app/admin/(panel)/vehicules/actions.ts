"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { CATEGORY_KEYS, FUEL_KEYS, TRANSMISSION_KEYS } from "@/lib/labels";
import { generateReference, slugify } from "@/lib/format";
import { deleteStoredImage } from "@/lib/upload";

export type VehicleFormState = { error?: string; fieldErrors?: Record<string, string> };

const photoSchema = z.object({
  url: z.string().max(500).refine((u) => u.startsWith("/uploads/") || u.startsWith("https://res.cloudinary.com/"), "URL de photo non autorisée"),
  publicId: z.string().max(300).nullable().optional(),
});

const schema = z.object({
  brand: z.string().trim().min(1, "Marque requise").max(60),
  model: z.string().trim().min(1, "Modèle requis").max(60),
  year: z.coerce.number().int().min(1980, "Année invalide").max(new Date().getFullYear() + 1, "Année invalide"),
  mileage: z.coerce.number().int().min(0, "Kilométrage invalide").max(2_000_000),
  fuel: z.enum(FUEL_KEYS),
  transmission: z.enum(TRANSMISSION_KEYS),
  category: z.enum(CATEGORY_KEYS),
  engine: z.string().trim().max(80).optional(),
  price: z.coerce.number().int().min(0, "Prix invalide").max(2_000_000_000),
  location: z.string().trim().min(1).max(120),
  description: z.string().trim().min(10, "Description trop courte").max(5000),
  features: z.string().max(3000).optional(),
  reference: z.string().trim().max(40).optional(),
  status: z.enum(["AVAILABLE", "SOLD"]),
  published: z.boolean(),
  showSoldPrice: z.boolean(),
  isDemo: z.boolean(),
  photos: z.array(photoSchema).max(20, "20 photos maximum"),
});

function parseForm(formData: FormData) {
  let photos: unknown = [];
  try {
    photos = JSON.parse(String(formData.get("photos") ?? "[]"));
  } catch {
    photos = [];
  }
  return schema.safeParse({
    brand: formData.get("brand"),
    model: formData.get("model"),
    year: formData.get("year"),
    mileage: formData.get("mileage"),
    fuel: formData.get("fuel"),
    transmission: formData.get("transmission"),
    category: formData.get("category"),
    engine: formData.get("engine") || undefined,
    price: formData.get("price"),
    location: formData.get("location") || "Ngousso, Yaoundé",
    description: formData.get("description"),
    features: formData.get("features") || undefined,
    reference: formData.get("reference") || undefined,
    status: formData.get("status"),
    published: formData.get("published") === "on",
    showSoldPrice: formData.get("showSoldPrice") === "on",
    isDemo: formData.get("isDemo") === "on",
    photos,
  });
}

function errorsOf(err: z.ZodError): VehicleFormState {
  const fieldErrors: Record<string, string> = {};
  for (const i of err.issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { error: "Veuillez corriger les champs indiqués.", fieldErrors };
}

const featureList = (raw?: string) =>
  (raw ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 40);

async function uniqueSlug(base: string, ignoreId?: string) {
  let slug = base || "vehicule";
  for (let n = 2; ; n++) {
    const clash = await prisma.vehicle.findUnique({ where: { slug } });
    if (!clash || clash.id === ignoreId) return slug;
    slug = `${base}-${n}`;
  }
}

function refreshPublic() {
  for (const p of ["/", "/catalogue", "/vendus", "/temoignages", "/sitemap.xml"]) revalidatePath(p);
}

export async function createVehicle(_prev: VehicleFormState, formData: FormData): Promise<VehicleFormState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (!parsed.success) return errorsOf(parsed.error);
  const d = parsed.data;

  const reference = d.reference || generateReference();
  try {
    const slug = await uniqueSlug(slugify(`${d.brand}-${d.model}-${d.year}-${reference}`));
    await prisma.vehicle.create({
      data: {
        reference,
        slug,
        brand: d.brand,
        model: d.model,
        year: d.year,
        mileage: d.mileage,
        fuel: d.fuel,
        transmission: d.transmission,
        category: d.category,
        engine: d.engine,
        price: d.price,
        location: d.location,
        description: d.description,
        features: featureList(d.features),
        status: d.status,
        published: d.published,
        showSoldPrice: d.showSoldPrice,
        isDemo: d.isDemo,
        soldAt: d.status === "SOLD" ? new Date() : null,
        photos: { create: d.photos.map((p, i) => ({ url: p.url, publicId: p.publicId ?? null, position: i })) },
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "Cette référence existe déjà.", fieldErrors: { reference: "Référence déjà utilisée" } };
    }
    return { error: "Enregistrement impossible. Réessayez." };
  }
  refreshPublic();
  redirect("/admin/vehicules");
}

export async function updateVehicle(id: string, _prev: VehicleFormState, formData: FormData): Promise<VehicleFormState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (!parsed.success) return errorsOf(parsed.error);
  const d = parsed.data;

  const current = await prisma.vehicle.findUnique({ where: { id }, include: { photos: true } });
  if (!current) return { error: "Véhicule introuvable." };

  const reference = d.reference || current.reference;
  const keptUrls = new Set(d.photos.map((p) => p.url));
  const removed = current.photos.filter((p) => !keptUrls.has(p.url));

  try {
    const slug = await uniqueSlug(slugify(`${d.brand}-${d.model}-${d.year}-${reference}`), id);
    await prisma.$transaction([
      prisma.photo.deleteMany({ where: { vehicleId: id } }),
      prisma.vehicle.update({
        where: { id },
        data: {
          reference,
          slug,
          brand: d.brand,
          model: d.model,
          year: d.year,
          mileage: d.mileage,
          fuel: d.fuel,
          transmission: d.transmission,
          category: d.category,
          engine: d.engine ?? null,
          price: d.price,
          location: d.location,
          description: d.description,
          features: featureList(d.features),
          status: d.status,
          published: d.published,
          showSoldPrice: d.showSoldPrice,
          isDemo: d.isDemo,
          // La date de vente est posée au passage Disponible → Vendu, effacée au retour.
          soldAt: d.status === "SOLD" ? (current.soldAt ?? new Date()) : null,
          photos: { create: d.photos.map((p, i) => ({ url: p.url, publicId: p.publicId ?? null, position: i })) },
        },
      }),
    ]);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "Cette référence existe déjà.", fieldErrors: { reference: "Référence déjà utilisée" } };
    }
    return { error: "Enregistrement impossible. Réessayez." };
  }

  await Promise.all(removed.map((p) => deleteStoredImage(p.url, p.publicId)));
  refreshPublic();
  redirect("/admin/vehicules");
}

export async function deleteVehicle(id: string) {
  await requireAdmin();
  const v = await prisma.vehicle.findUnique({ where: { id }, include: { photos: true } });
  if (!v) return;
  await prisma.vehicle.delete({ where: { id } });
  await Promise.all(v.photos.map((p) => deleteStoredImage(p.url, p.publicId)));
  refreshPublic();
  revalidatePath("/admin/vehicules");
}

/** Bascule rapide Disponible ↔ Vendu depuis la liste. */
export async function toggleSold(id: string) {
  await requireAdmin();
  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v) return;
  const toSold = v.status === "AVAILABLE";
  await prisma.vehicle.update({
    where: { id },
    data: { status: toSold ? "SOLD" : "AVAILABLE", soldAt: toSold ? new Date() : null },
  });
  refreshPublic();
  revalidatePath("/admin/vehicules");
}

export async function togglePublished(id: string) {
  await requireAdmin();
  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v) return;
  await prisma.vehicle.update({ where: { id }, data: { published: !v.published } });
  refreshPublic();
  revalidatePath("/admin/vehicules");
}
