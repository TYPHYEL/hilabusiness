import type { Metadata } from "next";
import VehicleBrowser from "@/components/VehicleBrowser";
import PageHeader from "@/components/PageHeader";
import { getFilterOptions, hasActiveFilters, listVehicles, parseFilters } from "@/lib/vehicles";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nos véhicules vendus",
  description: "Découvrez les véhicules déjà vendus par Hilabusiness à Yaoundé et les témoignages de nos clients.",
  alternates: { canonical: "/vendus" },
};

export default async function SoldPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await searchParams);
  const settings = await getSettings();
  const onRequest = settings.soldDisplay === "ON_REQUEST";
  const visible = !onRequest || hasActiveFilters(filters);

  const [vehicles, options] = await Promise.all([
    visible ? listVehicles("SOLD", filters) : Promise.resolve([]),
    getFilterOptions("SOLD"),
  ]);

  const initial = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]),
  );

  return (
    <>
      <PageHeader
        eyebrow="Références"
        title="Nos véhicules vendus"
        description="Chaque véhicule vendu témoigne de la confiance de nos clients. Ces véhicules ne sont plus à la vente."
      />
      <section className="bg-mist py-14">
        <div className="container-x">
          <VehicleBrowser
            mode="sold"
            options={options}
            initialVehicles={vehicles.map(toCard)}
            initialFilters={initial}
            onRequestOnly={onRequest}
          />
        </div>
      </section>
    </>
  );
}
