import { prisma } from "@/lib/prisma";
import TestimonialForm, { EMPTY_TESTIMONIAL } from "../TestimonialForm";
import { createTestimonial } from "../actions";

export default async function NewTestimonial() {
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, brand: true, model: true, year: true, status: true } });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">Ajouter un témoignage</h1>
      <TestimonialForm
        action={createTestimonial}
        initial={EMPTY_TESTIMONIAL}
        submitLabel="Créer le témoignage"
        vehicles={vehicles.map((v) => ({ id: v.id, label: `${v.brand} ${v.model} ${v.year}${v.status === "SOLD" ? " (vendu)" : ""}` }))}
      />
    </div>
  );
}
