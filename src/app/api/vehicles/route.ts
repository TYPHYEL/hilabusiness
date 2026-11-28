import { NextResponse, type NextRequest } from "next/server";
import { listVehicles, parseFilters, hasActiveFilters } from "@/lib/vehicles";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

/**
 * GET /api/vehicles?status=available|sold&q=&brand=&model=&minPrice=&maxPrice=&year=&fuel=&transmission=&category=&reveal=1
 * Alimente le filtrage instantané du catalogue et de la page « véhicules vendus ».
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const sold = params.get("status") === "sold";
  const filters = parseFilters(params);

  if (sold) {
    const settings = await getSettings();
    const revealed = params.get("reveal") === "1" || hasActiveFilters(filters);
    if (settings.soldDisplay === "ON_REQUEST" && !revealed) {
      return NextResponse.json({ vehicles: [], hidden: true });
    }
  }

  const vehicles = await listVehicles(sold ? "SOLD" : "AVAILABLE", filters);
  const data = vehicles.map((v) => ({
    id: v.id,
    slug: v.slug,
    brand: v.brand,
    model: v.model,
    year: v.year,
    mileage: v.mileage,
    fuel: v.fuel,
    transmission: v.transmission,
    price: v.price,
    showSoldPrice: v.showSoldPrice,
    status: v.status,
    isDemo: v.isDemo,
    photo: v.photos[0]?.url ?? null,
  }));
  return NextResponse.json({ vehicles: data, hidden: false });
}
