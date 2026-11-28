import type { VehicleCardData } from "@/lib/vehicles";
import type { CardVehicle } from "@/components/VehicleCard";

export function toCard(v: VehicleCardData): CardVehicle {
  return {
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
  };
}
