import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TestimonialForm from "../TestimonialForm";
import { updateTestimonial } from "../actions";

export default async function EditTestimonial({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, vehicles] = await Promise.all([
    prisma.testimonial.findUnique({ where: { id } }),
    prisma.vehicle.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, brand: true, model: true, year: true, status: true } }),
  ]);
  if (!t) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">Modifier le témoignage</h1>
      <TestimonialForm
        action={updateTestimonial.bind(null, t.id)}
        submitLabel="Enregistrer"
        vehicles={vehicles.map((v) => ({ id: v.id, label: `${v.brand} ${v.model} ${v.year}${v.status === "SOLD" ? " (vendu)" : ""}` }))}
        initial={{
          authorName: t.authorName,
          content: t.content,
          authorPhotoUrl: t.authorPhotoUrl ?? "",
          rating: t.rating ? String(t.rating) : "",
          purchaseDate: t.purchaseDate ? t.purchaseDate.toISOString().slice(0, 10) : "",
          vehicleId: t.vehicleId ?? "",
          showDate: t.showDate,
          consent: t.consent,
          published: t.published,
        }}
      />
    </div>
  );
}
