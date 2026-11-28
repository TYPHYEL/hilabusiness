"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { isConfigured, whatsappLink } from "@/lib/contact";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue", label: "Véhicules disponibles" },
  { href: "/vendus", label: "Véhicules vendus" },
  { href: "/temoignages", label: "Témoignages" },
  { href: "/a-propos", label: "À propos" },
];

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/wa.png" alt="" className={className} aria-hidden="true" />
  );
}

export default function Header({ whatsapp = "" }: { whatsapp?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const hasWhatsapp = isConfigured(whatsapp);
  const waHref = hasWhatsapp
    ? whatsappLink(whatsapp, "Bonjour Hilabusiness, je souhaite avoir des informations.")
    : null;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled || open
          ? "border-black/8 bg-white/85 shadow-[0_10px_40px_rgba(0,0,0,0.07)] backdrop-blur-xl"
          : "border-transparent bg-white"
      }`}
    >
      <div className="container-x flex h-[88px] items-center justify-between gap-6">
        <Link href="/" aria-label="Hilabusiness — accueil" className="flex shrink-0 items-center gap-3">
          <Logo className="h-[4.5rem]" />
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Hila<span className="text-brand">business</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`relative rounded-full px-4 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 ${
                active(l.href) ? "text-ink" : "text-black/50 hover:text-ink"
              }`}
            >
              {l.label}
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-brand transition-transform duration-300 ${
                  active(l.href) ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discuter sur WhatsApp"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink transition-all duration-300 hover:scale-105 hover:bg-brand"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-ink transition hover:border-black/25 lg:hidden"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-black/8 bg-white/95 backdrop-blur-xl lg:hidden" aria-label="Navigation mobile">
          <div className="container-x flex flex-col py-3">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`border-b border-black/5 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] last:border-0 ${
                  active(l.href) ? "text-brand" : "text-ink/75"
                }`}
              >
                {l.label}
              </Link>
            ))}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2.5 rounded-full bg-ink py-3.5 text-sm font-bold text-white"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Discuter sur WhatsApp
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
