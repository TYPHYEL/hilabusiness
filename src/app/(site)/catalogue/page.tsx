import type { Metadata } from "next";
import VehicleBrowser from "@/components/VehicleBrowser";
import PageHeader from "@/components/PageHeader";
import { getFilterOptions, listVehicles, parseFilters } from "@/lib/vehicles";
import { toCard } from "@/lib/cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Véhicules disponibles",
  description: "Parcourez les véhicules disponibles chez Hilabusiness à Yaoundé : filtrez par marque, budget, année, carburant et transmission.",
  alternates: { canonical: "/catalogue" },
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await searchParams);
  const [vehicles, options] = await Promise.all([listVehicles("AVAILABLE", filters), getFilterOptions("AVAILABLE")]);

  const initial = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]),
  );

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Véhicules disponibles"
        description="Affinez votre recherche : les résultats se mettent à jour instantanément."
      />
      <section className="bg-mist py-14">
        <div className="container-x">
          <VehicleBrowser mode="available" options={options} initialVehicles={vehicles.map(toCard)} initialFilters={initial} />
        </div>
      </section>
    </>
  );
}
