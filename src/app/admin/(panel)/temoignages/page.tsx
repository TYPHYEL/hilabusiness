import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/ConfirmButton";
import { deleteTestimonial } from "./actions";

export default async function AdminTestimonials() {
  const items = await prisma.testimonial.findMany({
    orderBy: { createdAt: "desc" },
    include: { vehicle: { select: { brand: true, model: true, year: true } } },
  });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">Témoignages ({items.length})</h1>
        <Link href="/admin/temoignages/nouveau" className="btn-primary">Ajouter</Link>
      </div>

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-2xl border border-black/5 bg-white p-10 text-center text-sm text-black/50 shadow-sm">
            Aucun témoignage. N'ajoutez que des témoignages authentiques, publiés avec l'accord du client.
          </p>
        )}
        {items.map((t) => (
          <div key={t.id} className="flex flex-col gap-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="font-bold text-ink">
                {t.authorName}
                {t.vehicle && <span className="font-normal text-black/50"> · {t.vehicle.brand} {t.vehicle.model} {t.vehicle.year}</span>}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-black/60">{t.content}</p>
              <p className="mt-2 flex gap-2 text-xs font-semibold">
                <span className={t.published ? "text-green-700" : "text-black/40"}>{t.published ? "Publié" : "Masqué"}</span>
                <span className={t.consent ? "text-green-700" : "text-brand"}>{t.consent ? "Accord client ✓" : "Sans accord : non affiché"}</span>
              </p>
            </div>
            <div className="flex shrink-0 gap-2 text-xs font-semibold">
              <Link href={`/admin/temoignages/${t.id}`} className="rounded-full border border-black/15 px-3 py-1.5 hover:bg-mist">Modifier</Link>
              <form action={deleteTestimonial.bind(null, t.id)}>
                <ConfirmButton message="Supprimer ce témoignage ?" className="rounded-full border border-red-200 px-3 py-1.5 text-brand hover:bg-red-50">Supprimer</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
