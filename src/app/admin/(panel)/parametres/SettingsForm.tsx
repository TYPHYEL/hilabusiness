"use client";

import { useActionState, useState } from "react";
import { saveSettings, type SettingsState } from "./actions";
import type { SiteSettings } from "@/lib/settings";

export default function SettingsForm({ s }: { s: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettings, {} as SettingsState);
  const [hero, setHero] = useState(s.heroImageUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fe = (k: string) =>
    state.fieldErrors?.[k] ? <p className="mt-1 text-xs text-brand">{state.fieldErrors[k]}</p> : null;

  async function onHero(file?: File) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Échec de l'envoi");
      setHero(data.url);
    } catch (e) {
      setUploadError((e as Error).message);
    }
    setUploading(false);
  }

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="heroImageUrl" value={hero} />
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-brand" role="alert">{state.error}</p>}
      {state.ok && <p className="rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800" role="status">Paramètres enregistrés.</p>}

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Coordonnées</h2>
        <p className="mt-1 text-sm text-black/55">Format international recommandé, ex. +237 6XX XX XX XX. Ces numéros alimentent tous les boutons du site.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="phone">Téléphone</label>
            <input id="phone" name="phone" className="field" defaultValue={s.phone} />
            {fe("phone")}
          </div>
          <div>
            <label className="label" htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" name="whatsapp" className="field" defaultValue={s.whatsapp} />
            {fe("whatsapp")}
          </div>
          <div>
            <label className="label" htmlFor="email">E-mail (facultatif)</label>
            <input id="email" name="email" className="field" defaultValue={s.email} />
            {fe("email")}
          </div>
          <div>
            <label className="label" htmlFor="address">Adresse</label>
            <input id="address" name="address" className="field" defaultValue={s.address} required />
            {fe("address")}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="hours">Horaires (facultatif)</label>
            <textarea id="hours" name="hours" rows={2} className="field" defaultValue={s.hours} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Réseaux sociaux</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {(["facebook", "instagram", "tiktok", "youtube"] as const).map((k) => (
            <div key={k}>
              <label className="label capitalize" htmlFor={k}>{k}</label>
              <input id={k} name={k} className="field" placeholder="https://…" defaultValue={s[k]} />
              {fe(k)}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Véhicules vendus</h2>
        <label className="label mt-5" htmlFor="soldDisplay">Mode d'affichage</label>
        <select id="soldDisplay" name="soldDisplay" className="field max-w-md" defaultValue={s.soldDisplay}>
          <option value="PUBLIC">Public : affichés sur la page « Véhicules vendus » et l'accueil</option>
          <option value="ON_REQUEST">Sur demande : visibles seulement après action du visiteur</option>
        </select>
      </section>

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Contenu du site</h2>
        <div className="mt-5">
          <span className="label">Photo d'accueil (hero)</span>
          {hero && (
            <div className="mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hero} alt="" className="h-32 rounded-lg object-cover" />
              <button type="button" onClick={() => setHero("")} className="mt-2 text-sm font-semibold text-brand">Retirer</button>
            </div>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => onHero(e.target.files?.[0])}
            className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-5 file:py-2.5 file:text-sm file:font-semibold file:text-white"
          />
          {uploading && <p className="mt-2 text-sm text-black/55">Envoi…</p>}
          {uploadError && <p className="mt-2 text-sm font-semibold text-brand">{uploadError}</p>}
          {fe("heroImageUrl")}
        </div>
        <div className="mt-5">
          <label className="label" htmlFor="aboutText">Texte « À propos » (paragraphes séparés par une ligne vide)</label>
          <textarea id="aboutText" name="aboutText" rows={6} className="field" defaultValue={s.aboutText} />
        </div>
        <div className="mt-5">
          <label className="label" htmlFor="legalText">Mentions légales</label>
          <textarea id="legalText" name="legalText" rows={6} className="field" defaultValue={s.legalText} />
        </div>
      </section>

      <button type="submit" className="btn-primary" disabled={pending || uploading}>
        {pending ? "Enregistrement…" : "Enregistrer les paramètres"}
      </button>
    </form>
  );
}
