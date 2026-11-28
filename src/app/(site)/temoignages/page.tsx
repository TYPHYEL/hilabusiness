import type { Metadata } from "next";
import Link from "next/link";
import TestimonialCard from "@/components/TestimonialCard";
import PageHeader from "@/components/PageHeader";
import { getPublicTestimonials } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ils nous ont fait confiance",
  description: "Les témoignages des clients ayant acheté un véhicule chez Hilabusiness.",
  alternates: { canonical: "/temoignages" },
};

export default async function TestimonialsPage() {
  const items = await getPublicTestimonials();

  return (
    <>
      <PageHeader
        eyebrow="Témoignages"
        title="Ils nous ont fait confiance"
        description="Les avis de clients ayant acheté un véhicule chez Hilabusiness, publiés avec leur accord."
      />
      <section className="bg-mist py-16">
        <div className="container-x">
          {items.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((t) => (
                <TestimonialCard key={t.id} t={t} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-3xl bg-white px-8 py-16 text-center shadow-sm">
              <p className="font-display text-xl font-extrabold text-ink">Les premiers témoignages arrivent bientôt</p>
              <p className="mt-3 text-sm text-black/60">
                En attendant, découvrez les véhicules que nous avons déjà commercialisés.
              </p>
              <Link href="/vendus" className="btn-primary mt-8">Voir les véhicules vendus</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
