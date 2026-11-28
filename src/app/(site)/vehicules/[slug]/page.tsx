import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import ContactActions from "@/components/ContactActions";
import TestimonialCard from "@/components/TestimonialCard";
import { getVehicleBySlug } from "@/lib/vehicles";
import { getSettings, SITE_URL } from "@/lib/settings";
import { formatKm, formatPrice } from "@/lib/format";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVehicleBySlug(slug);
  if (!v) return { title: "Véhicule introuvable" };
  const title = `${v.brand} ${v.model} ${v.year}${v.status === "SOLD" ? " (vendu)" : ""}`;
  const description = v.description.slice(0, 160);
  const image = v.photos[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/vehicules/${v.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: image ? [{ url: image.startsWith("http") ? image : `${SITE_URL}${image}` }] : undefined,
    },
  };
}

export default async function VehiclePage({ params }: Props) {
  const { slug } = await params;
  const [v, settings] = await Promise.all([getVehicleBySlug(slug), getSettings()]);
  if (!v) notFound();

  const sold = v.status === "SOLD";
  const title = `${v.brand} ${v.model}`;
  const specs: [string, string][] = [
    ["Marque", v.brand],
    ["Modèle", v.model],
    ["Année", String(v.year)],
    ["Kilométrage", formatKm(v.mileage)],
    ["Carburant", FUEL_LABELS[v.fuel]],
    ["Transmission", TRANSMISSION_LABELS[v.transmission]],
    ["Catégorie", CATEGORY_LABELS[v.category]],
    ...(v.engine ? ([["Motorisation", v.engine]] as [string, string][]) : []),
    ["Localisation", v.location],
    ["Référence", v.reference],
  ];

  const jsonLd = !sold
    ? {
        "@context": "https://schema.org",
        "@type": "Car",
        name: `${title} ${v.year}`,
        brand: { "@type": "Brand", name: v.brand },
        model: v.model,
        vehicleModelDate: String(v.year),
        mileageFromOdometer: { "@type": "QuantitativeValue", value: v.mileage, unitCode: "KMT" },
        offers: { "@type": "Offer", price: v.price, priceCurrency: "XAF", availability: "https://schema.org/InStock" },
      }
    : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}

      <div className="bg-mist">
        <div className="container-x py-4 text-sm text-black/55">
          <Link href="/" className="hover:text-ink">Accueil</Link> ›{" "}
          <Link href={sold ? "/vendus" : "/catalogue"} className="hover:text-ink">
            {sold ? "Véhicules vendus" : "Véhicules disponibles"}
          </Link>{" "}
          › <span className="text-ink">{title}</span>
        </div>
      </div>

      <section className="py-10">
        <div className="container-x grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <Gallery photos={v.photos.map((p) => p.url)} title={`${title} ${v.year}`} />
          </div>

          <aside className="rounded-3xl border border-black/5 bg-white p-7 shadow-[0_10px_40px_rgba(0,0,0,0.07)] lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-wrap items-center gap-2">
              {sold ? (
                <span className="rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">Vendu</span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Disponible
                </span>
              )}
              {v.isDemo && (
                <span className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
                  Véhicule d'exemple
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {title} <span className="text-black/35">{v.year}</span>
            </h1>
            <p className="mt-2 text-sm text-black/55">
              {formatKm(v.mileage)} · {FUEL_LABELS[v.fuel]} · {TRANSMISSION_LABELS[v.transmission]}
            </p>

            <div className="mt-6 rounded-2xl bg-mist px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-black/50">
                {sold ? "Statut" : "Prix de vente"}
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-brand sm:text-4xl">
                {sold ? (v.showSoldPrice ? formatPrice(v.price) : "Véhicule vendu") : formatPrice(v.price)}
              </p>
              {sold && v.showSoldPrice && (
                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-black/45">Vendu</p>
              )}
            </div>

            <div className="mt-8">
              <ContactActions
                settings={settings}
                vehicle={{ brand: v.brand, model: v.model, year: v.year, reference: v.reference, status: v.status }}
              />
            </div>

            {sold && (
              <p className="mt-5 rounded-xl bg-mist p-4 text-sm text-black/60">
                Ce véhicule a été vendu. Contactez-nous pour connaître des véhicules similaires.
              </p>
            )}
          </aside>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-extrabold text-ink">Description</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-black/65">{v.description}</p>

            {v.features.length > 0 && (
              <>
                <h2 className="mt-10 text-xl font-extrabold text-ink">Équipements</h2>
                <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm text-black/65 sm:grid-cols-2">
                  {v.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-ink">Caractéristiques</h2>
            <dl className="mt-4 divide-y divide-black/5 rounded-2xl border border-black/5">
              {specs.map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                  <dt className="text-black/55">{k}</dt>
                  <dd className="text-right font-semibold text-ink">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {sold && v.testimonials.length > 0 && (
        <section className="bg-mist py-20">
          <div className="container-x">
            <h2 className="text-2xl font-extrabold text-ink">Le témoignage du client</h2>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {v.testimonials.map((t) => (
                <TestimonialCard key={t.id} t={{ ...t, vehicle: null }} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
