import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

export default async function LegalPage() {
  const s = await getSettings();
  const paragraphs = s.legalText.split(/\n{2,}/).filter(Boolean);

  return (
    <section className="py-16">
      <div className="container-x max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink">Mentions légales</h1>
        <div className="mt-8 space-y-5 leading-relaxed text-black/70">
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)
          ) : (
            <>
              <p><strong>Éditeur du site :</strong> Hilabusiness, {s.address}.</p>
              <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                Les informations légales complètes (forme juridique, numéro d'immatriculation, hébergeur,
                responsable de publication) doivent être renseignées par l'administrateur dans
                « Paramètres » du tableau de bord avant la mise en ligne.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
