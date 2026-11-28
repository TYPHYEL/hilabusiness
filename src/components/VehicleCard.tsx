import Link from "next/link";
import VehicleImage from "@/components/VehicleImage";
import { formatKm, formatPrice } from "@/lib/format";
import { FUEL_LABELS, TRANSMISSION_LABELS, type FuelKey, type TransmissionKey } from "@/lib/labels";

export type CardVehicle = {
  id: string;
  slug: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel: string;
  transmission: string;
  price: number;
  showSoldPrice: boolean;
  status: "AVAILABLE" | "SOLD";
  isDemo: boolean;
  photo: string | null;
};

export default function VehicleCard({ v, priority = false }: { v: CardVehicle; priority?: boolean }) {
  const sold = v.status === "SOLD";
  const title = `${v.brand} ${v.model}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 shadow-[0_2px_20px_rgba(0,0,0,0.05)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(0,0,0,0.14)]">
      <Link href={`/vehicules/${v.slug}`} className="flex h-full flex-col" aria-label={`Voir ${title} ${v.year}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-zinc-200">
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
            <VehicleImage src={v.photo} alt={`${title} ${v.year}`} priority={priority} />
          </div>
          <div className="absolute left-4 top-4 flex gap-2">
            {sold ? (
              <span className="rounded-full bg-brand px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-lg shadow-brand/30">
                Vendu
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Disponible
              </span>
            )}
            {v.isDemo && (
              <span className="rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm">
                Exemple
              </span>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/45 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
          {sold && <div className="absolute inset-0 bg-ink/20" />}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-bold leading-snug tracking-tight text-ink">
              {title}
            </h3>
            <span className="mt-1 shrink-0 rounded-full bg-mist px-3 py-1 text-xs font-bold text-black/55">
              {v.year}
            </span>
          </div>
          <p className="mt-2 text-sm text-black/50">
            {formatKm(v.mileage)} · {FUEL_LABELS[v.fuel as FuelKey] ?? v.fuel} ·{" "}
            {TRANSMISSION_LABELS[v.transmission as TransmissionKey] ?? v.transmission}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/5 pt-5">
            {sold ? (
              <span className="text-sm font-bold text-ink">
                {v.showSoldPrice ? formatPrice(v.price) : "Véhicule vendu"}
              </span>
            ) : (
              <span className="font-display text-2xl font-extrabold tracking-tight text-brand">
                {formatPrice(v.price)}
              </span>
            )}
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-ink transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
