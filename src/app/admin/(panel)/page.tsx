import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { isConfigured } from "@/lib/contact";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  "aria-hidden": true as const,
};

export default async function AdminHome() {
  const session = await requireAdmin();
  const [available, sold, hidden, testimonials, settings] = await Promise.all([
    prisma.vehicle.count({ where: { status: "AVAILABLE", published: true } }),
    prisma.vehicle.count({ where: { status: "SOLD" } }),
    prisma.vehicle.count({ where: { published: false } }),
    prisma.testimonial.count(),
    getSettings(),
  ]);

  const stats = [
    {
      label: "Véhicules disponibles",
      value: available,
      hint: "publiés sur le site",
      icon: (
        <svg {...iconProps}>
          <path d="M5 16l1.5-5A2 2 0 018.4 9.5h7.2a2 2 0 011.9 1.5L19 16" />
          <path d="M4 16h16a1 1 0 011 1v1h-2.5M3 18h2.5" />
          <circle cx="7.5" cy="18" r="1.6" />
          <circle cx="16.5" cy="18" r="1.6" />
        </svg>
      ),
      accent: "bg-brand/10 text-brand",
    },
    {
      label: "Véhicules vendus",
      value: sold,
      hint: "archives commerciales",
      icon: (
        <svg {...iconProps}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ),
      accent: "bg-ink/10 text-ink",
    },
    {
      label: "Véhicules masqués",
      value: hidden,
      hint: "non visibles",
      icon: (
        <svg {...iconProps}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
          <path d="M4 4l16 16" />
        </svg>
      ),
      accent: "bg-amber-100 text-amber-700",
    },
    {
      label: "Témoignages",
      value: testimonials,
      hint: "avis clients",
      icon: (
        <svg {...iconProps}>
          <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z" />
        </svg>
      ),
      accent: "bg-brand/10 text-brand",
    },
  ];

  const checks = [
    { ok: isConfigured(settings.whatsapp), label: "Numéro WhatsApp configuré", href: "/admin/parametres" },
    { ok: isConfigured(settings.phone), label: "Numéro de téléphone configuré", href: "/admin/parametres" },
    { ok: settings.address.trim() !== "", label: "Adresse renseignée", href: "/admin/parametres" },
    { ok: available > 0, label: "Au moins un véhicule publié", href: "/admin/vehicules" },
  ];

  const firstName = session.name.split(" ")[0];

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-black/45">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink">
            Bonjour, {firstName}
          </h1>
        </div>
        <Link href="/admin/vehicules/nouveau" className="btn-primary">+ Ajouter un véhicule</Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="group rounded-2xl border border-black/5 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-4xl font-extrabold tracking-tight text-ink">{s.value}</p>
                <p className="mt-1.5 text-sm font-bold text-ink">{s.label}</p>
                <p className="mt-0.5 text-xs text-black/45">{s.hint}</p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.accent}`}>
                {s.icon}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-extrabold text-ink">Actions rapides</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href="/admin/vehicules/nouveau"
              className="flex items-center gap-3 rounded-xl border border-black/8 p-4 transition hover:border-brand/40 hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <svg {...iconProps} viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">Nouveau véhicule</span>
                <span className="block text-xs text-black/50">Ajouter au stock</span>
              </span>
            </Link>
            <Link
              href="/admin/temoignages/nouveau"
              className="flex items-center gap-3 rounded-xl border border-black/8 p-4 transition hover:border-brand/40 hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink/10 text-ink">
                <svg {...iconProps}><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z" /></svg>
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">Nouveau témoignage</span>
                <span className="block text-xs text-black/50">Avec accord client</span>
              </span>
            </Link>
            <Link
              href="/admin/vehicules"
              className="flex items-center gap-3 rounded-xl border border-black/8 p-4 transition hover:border-brand/40 hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <svg {...iconProps}><path d="M5 16l1.5-5A2 2 0 018.4 9.5h7.2a2 2 0 011.9 1.5L19 16" /><path d="M4 16h16a1 1 0 011 1v1h-2.5M3 18h2.5" /><circle cx="7.5" cy="18" r="1.6" /><circle cx="16.5" cy="18" r="1.6" /></svg>
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">Gérer le stock</span>
                <span className="block text-xs text-black/50">{available} disponible{available > 1 ? "s" : ""}</span>
              </span>
            </Link>
            <Link
              href="/admin/parametres"
              className="flex items-center gap-3 rounded-xl border border-black/8 p-4 transition hover:border-brand/40 hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink/10 text-ink">
                <svg {...iconProps}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.9 2.9l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.9-2.9l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.9-2.9l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.9 2.9l-.1.1a1.7 1.7 0 00-.3 1.9v.1a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></svg>
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">Paramètres du site</span>
                <span className="block text-xs text-black/50">Coordonnées, images, textes</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-extrabold text-ink">Mise en route</h2>
          <p className="mt-1 text-xs text-black/50">Points à compléter avant la mise en ligne.</p>
          <ul className="mt-5 space-y-3">
            {checks.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-3 text-sm transition hover:opacity-80">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      c.ok ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {c.ok ? (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M12 8v5M12 16.5v.5" /></svg>
                    )}
                  </span>
                  <span className={c.ok ? "text-black/60" : "font-semibold text-ink"}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
