import { Prisma, type VehicleStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CATEGORY_KEYS, FUEL_KEYS, TRANSMISSION_KEYS } from "@/lib/labels";

const optionalInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
  z.number().int().nonnegative().max(2_000_000_000).optional(),
);
const optionalText = z.preprocess(
  (v) => (typeof v === "string" && v.trim() !== "" ? v.trim().slice(0, 80) : undefined),
  z.string().optional(),
);
const optionalEnum = <T extends [string, ...string[]]>(values: T) =>
  z.preprocess((v) => (v === "" || v === null ? undefined : v), z.enum(values).optional());

export const filtersSchema = z.object({
  q: optionalText,
  brand: optionalText,
  model: optionalText,
  minPrice: optionalInt,
  maxPrice: optionalInt,
  year: optionalInt,
  fuel: optionalEnum(FUEL_KEYS),
  transmission: optionalEnum(TRANSMISSION_KEYS),
  category: optionalEnum(CATEGORY_KEYS),
});

export type VehicleFilters = z.infer<typeof filtersSchema>;

export function parseFilters(params: URLSearchParams | Record<string, string | string[] | undefined>) {
  const raw: Record<string, unknown> = {};
  const get = (k: string) =>
    params instanceof URLSearchParams ? params.get(k) : Array.isArray(params[k]) ? params[k]![0] : params[k];
  for (const k of ["q", "brand", "model", "minPrice", "maxPrice", "year", "fuel", "transmission", "category"]) {
    raw[k] = get(k) ?? undefined;
  }
  const parsed = filtersSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

export function hasActiveFilters(f: VehicleFilters) {
  return Object.values(f).some((v) => v !== undefined && v !== "");
}

const listInclude = { photos: { orderBy: { position: "asc" as const }, take: 1 } };

export type VehicleCardData = Prisma.VehicleGetPayload<{ include: typeof listInclude }>;

function buildWhere(status: VehicleStatus, f: VehicleFilters): Prisma.VehicleWhereInput {
  const where: Prisma.VehicleWhereInput = { status, published: true };
  if (f.brand) where.brand = { equals: f.brand, mode: "insensitive" };
  if (f.model) where.model = { equals: f.model, mode: "insensitive" };
  if (f.year) where.year = f.year;
  if (f.fuel) where.fuel = f.fuel;
  if (f.transmission) where.transmission = f.transmission;
  if (f.category) where.category = f.category;
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    where.price = { gte: f.minPrice, lte: f.maxPrice };
  }
  if (f.q) {
    where.OR = [
      { brand: { contains: f.q, mode: "insensitive" } },
      { model: { contains: f.q, mode: "insensitive" } },
    ];
  }
  return where;
}

export async function listVehicles(status: VehicleStatus, filters: VehicleFilters = {}, limit?: number) {
  return prisma.vehicle.findMany({
    where: buildWhere(status, filters),
    include: listInclude,
    orderBy: status === "SOLD" ? [{ soldAt: "desc" }, { updatedAt: "desc" }] : { createdAt: "desc" },
    take: limit,
  });
}

export async function getVehicleBySlug(slug: string) {
  return prisma.vehicle.findFirst({
    where: { slug, published: true },
    include: {
      photos: { orderBy: { position: "asc" } },
      testimonials: { where: { published: true, consent: true }, orderBy: { createdAt: "desc" } },
    },
  });
}

/** Valeurs distinctes pour alimenter les filtres (selon le statut). */
export async function getFilterOptions(status: VehicleStatus) {
  const rows = await prisma.vehicle.findMany({
    where: { status, published: true },
    select: { brand: true, model: true, year: true },
  });
  const brands = [...new Set(rows.map((r) => r.brand))].sort((a, b) => a.localeCompare(b));
  const models = [...new Set(rows.map((r) => `${r.brand}||${r.model}`))]
    .map((s) => {
      const [brand, model] = s.split("||");
      return { brand, model };
    })
    .sort((a, b) => a.model.localeCompare(b.model));
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => b - a);
  return { brands, models, years };
}

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;

export async function getPublicTestimonials(limit?: number) {
  return prisma.testimonial.findMany({
    where: { published: true, consent: true },
    include: { vehicle: { select: { brand: true, model: true, year: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
