import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { deleteVehicle, togglePublished, toggleSold } from "./actions";
import ConfirmButton from "@/components/ConfirmButton";

export default async function AdminVehicles() {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { createdAt: "desc" },
    include: { photos: { orderBy: { position: "asc" }, take: 1 } },
  });

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">Véhicules ({vehicles.length})</h1>
        <Link href="/admin/vehicules/nouveau" className="btn-primary">Ajouter</Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-black/5 text-xs uppercase tracking-wider text-black/50">
            <tr>
              <th className="p-4">Véhicule</th>
              <th className="p-4">Prix</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Visibilité</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {vehicles.length === 0 && (
              <tr><td colSpan={5} className="p-10 text-center text-black/50">Aucun véhicule. Ajoutez le premier.</td></tr>
            )}
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {v.photos[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.photos[0].url} alt="" className="h-12 w-16 rounded object-cover" />
                    ) : (
                      <div className="h-12 w-16 rounded bg-zinc-200" />
                    )}
                    <div>
                      <p className="font-bold text-ink">
                        {v.brand} {v.model} {v.year}
                        {v.isDemo && <span className="ml-2 rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold uppercase">Exemple</span>}
                      </p>
                      <p className="text-xs text-black/45">{v.reference}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 font-semibold">{formatPrice(v.price)}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${v.status === "SOLD" ? "bg-brand text-white" : "bg-green-100 text-green-800"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${v.status === "SOLD" ? "bg-white" : "bg-green-600"}`} />
                    {v.status === "SOLD" ? "Vendu" : "Disponible"}
                  </span>
                </td>
                <td className="p-4">
                  {v.published ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1 text-xs font-bold text-ink">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink" /> Publié
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-xs font-bold text-black/40">
                      <span className="h-1.5 w-1.5 rounded-full bg-black/30" /> Masqué
                    </span>
                  )}
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
                    <Link href={`/admin/vehicules/${v.id}`} className="rounded-full border border-black/15 px-3 py-1.5 hover:bg-mist">Modifier</Link>
                    <form action={toggleSold.bind(null, v.id)}>
                      <button className="rounded-full border border-black/15 px-3 py-1.5 hover:bg-mist">
                        {v.status === "SOLD" ? "Remettre en vente" : "Marquer vendu"}
                      </button>
                    </form>
                    <form action={togglePublished.bind(null, v.id)}>
                      <button className="rounded-full border border-black/15 px-3 py-1.5 hover:bg-mist">
                        {v.published ? "Masquer" : "Publier"}
                      </button>
                    </form>
                    <form action={deleteVehicle.bind(null, v.id)}>
                      <ConfirmButton message="Supprimer définitivement ce véhicule et ses photos ?" className="rounded-full border border-red-200 px-3 py-1.5 text-brand hover:bg-red-50">
                        Supprimer
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
