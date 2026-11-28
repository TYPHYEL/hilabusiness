import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { getSettings } from "@/lib/settings";
import { isConfigured, whatsappLink } from "@/lib/contact";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "À propos",
  description: "Découvrez Hilabusiness, entreprise de vente de véhicules à Ngousso, Yaoundé.",
  alternates: { canonical: "/a-propos" },
};

const ENGAGEMENTS = ["Qualité", "Transparence", "Accompagnement", "Professionnalisme", "Satisfaction client"];

export default async function AboutPage() {
  const s = await getSettings();
  const paragraphs = s.aboutText.split(/\n{2,}/).filter(Boolean);
  const waHref = isConfigured(s.whatsapp)
    ? whatsappLink(s.whatsapp, "Bonjour Hilabusiness, je souhaite avoir des informations.")
    : null;

  return (
    <>
      <PageHeader eyebrow="À propos" title="Hilabusiness" />

      <section className="py-20 sm:py-24">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl shadow-black/15">
              <Image
                src="/images/about.jpg"
                alt="Hilabusiness — véhicules à Ngousso, Yaoundé"
                fill
                sizes="(min-width:1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={120} className="space-y-8">
            <div className="space-y-5 text-lg leading-relaxed text-black/70">
              {paragraphs.length > 0 ? (
                paragraphs.map((p, i) => <p key={i}>{p}</p>)
              ) : (
                <>
                  <p>
                    Hilabusiness est une entreprise de vente de véhicules établie à Ngousso, Yaoundé. Nous
                    achetons et vendons des véhicules, et nous vous accompagnons pour trouver celui qui
                    correspond à votre besoin et à votre budget.
                  </p>
                  <p>
                    Notre approche repose sur la transparence : des informations claires sur chaque véhicule,
                    des prix affichés en FCFA et une relation directe avec notre équipe par téléphone ou
                    WhatsApp.
                  </p>
                </>
              )}
            </div>

            <aside className="rounded-3xl bg-ink p-8 text-white">
              <h2 className="font-display text-lg font-bold">Nos engagements</h2>
              <ul className="mt-6 grid gap-3 text-sm text-white/70 sm:grid-cols-2">
                {ENGAGEMENTS.map((x) => (
                  <li key={x} className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" /> {x}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/catalogue" className="btn-primary">Voir nos véhicules</Link>
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    Nous contacter sur WhatsApp
                  </a>
                )}
              </div>
            </aside>
          </Reveal>
        </div>
      </section>
    </>
  );
}
