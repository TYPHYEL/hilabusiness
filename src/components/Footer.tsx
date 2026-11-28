import Link from "next/link";
import { getSettings } from "@/lib/settings";

export default async function Footer() {
  const s = await getSettings();
  const socials = [
    { label: "Facebook", href: s.facebook },
    { label: "Instagram", href: s.instagram },
    { label: "TikTok", href: s.tiktok },
    { label: "YouTube", href: s.youtube },
  ].filter((x) => x.href);

  const colTitle = "flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.25em] text-white";
  const colBar = <span className="h-3 w-1 rounded-full bg-brand" aria-hidden="true" />;

  return (
    <footer className="bg-ink text-white/70">
      <div className="h-1 w-full bg-gradient-to-r from-brand via-brand-dark to-brand" aria-hidden="true" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Hilabusiness — accueil">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-lg font-extrabold text-white">
              H
            </span>
            <span className="font-display text-lg font-extrabold uppercase tracking-[0.14em] text-white">
              Hila<span className="text-brand">business</span>
            </span>
          </Link>
          <p className="mt-5 text-sm leading-relaxed">
            Vente de véhicules à Ngousso, Yaoundé. Des véhicules présentés avec transparence et un
            accompagnement sérieux.
          </p>
        </div>

        <div>
          <h3 className={colTitle}>{colBar}Navigation</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link className="transition hover:text-brand" href="/catalogue">Véhicules disponibles</Link></li>
            <li><Link className="transition hover:text-brand" href="/vendus">Véhicules vendus</Link></li>
            <li><Link className="transition hover:text-brand" href="/temoignages">Témoignages</Link></li>
            <li><Link className="transition hover:text-brand" href="/a-propos">À propos</Link></li>
          </ul>
        </div>

        <div>
          <h3 className={colTitle}>{colBar}Nous trouver</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>{s.address}</li>
          </ul>
        </div>

        <div>
          <h3 className={colTitle}>{colBar}Suivez-nous</h3>
          {socials.length > 0 ? (
            <ul className="mt-5 space-y-3 text-sm">
              {socials.map((x) => (
                <li key={x.label}>
                  <a className="transition hover:text-brand" href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm">Nos réseaux sociaux seront bientôt disponibles.</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Hilabusiness. Tous droits réservés.</p>
          <Link href="/mentions-legales" className="transition hover:text-brand">Mentions légales</Link>
        </div>
      </div>
    </footer>
  );
}
