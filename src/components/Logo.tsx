"use client";

import { useState } from "react";

/**
 * Affiche le logo officiel fourni : placez le fichier dans /public/logo.png
 * (ou /public/logo.svg puis adaptez LOGO_SRC). Le logo n'est jamais redessiné ni modifié :
 * il est affiché dans un badge circulaire (ratio 1:1, object-cover).
 * Tant que le fichier est absent, le nom de l'entreprise est affiché en texte simple.
 */
const LOGO_SRC = "/logo-alpha.png";

export default function Logo({ className = "h-10", light = false }: { className?: string; light?: boolean }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`text-lg font-extrabold uppercase tracking-[0.2em] ${light ? "text-white" : "text-ink"}`}>
        Hila<span className="text-brand">business</span>
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={LOGO_SRC}
      alt="Hilabusiness"
      className={`${className} aspect-square w-auto rounded-full object-cover ring-1 ring-black/10`}
      onError={() => setFailed(true)}
    />
  );
}
