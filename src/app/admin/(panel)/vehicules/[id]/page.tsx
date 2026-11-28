import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VehicleForm from "../VehicleForm";
import { updateVehicle } from "../actions";

export default async function EditVehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await prisma.vehicle.findUnique({ where: { id }, include: { photos: { orderBy: { position: "asc" } } } });
  if (!v) notFound();

  return (
    <div className="max-w-5xl">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">
        Modifier : {v.brand} {v.model} <span className="text-black/35">({v.reference})</span>
      </h1>
      <VehicleForm
        action={updateVehicle.bind(null, v.id)}
        submitLabel="Enregistrer les modifications"
        initial={{
          reference: v.reference,
          brand: v.brand,
          model: v.model,
          year: v.year,
          mileage: v.mileage,
          fuel: v.fuel,
          transmission: v.transmission,
          category: v.category,
          engine: v.engine ?? "",
          price: v.price,
          location: v.location,
          description: v.description,
          features: v.features.join("\n"),
          status: v.status,
          published: v.published,
          showSoldPrice: v.showSoldPrice,
          isDemo: v.isDemo,
          photos: v.photos.map((p) => ({ url: p.url, publicId: p.publicId })),
        }}
      />
    </div>
  );
}
