"use client";

import { useActionState, useState } from "react";
import type { TestimonialFormState } from "./actions";

export type TestimonialValues = {
  authorName: string;
  content: string;
  authorPhotoUrl: string;
  rating: string;
  purchaseDate: string;
  vehicleId: string;
  showDate: boolean;
  consent: boolean;
  published: boolean;
};

export const EMPTY_TESTIMONIAL: TestimonialValues = {
  authorName: "",
  content: "",
  authorPhotoUrl: "",
  rating: "",
  purchaseDate: "",
  vehicleId: "",
  showDate: false,
  consent: false,
  published: true,
};

export default function TestimonialForm({
  action,
  initial,
  vehicles,
  submitLabel,
}: {
  action: (p: TestimonialFormState, fd: FormData) => Promise<TestimonialFormState>;
  initial: TestimonialValues;
  vehicles: { id: string; label: string }[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as TestimonialFormState);
  const [photo, setPhoto] = useState(initial.authorPhotoUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fe = (k: string) =>
    state.fieldErrors?.[k] ? <p className="mt-1 text-xs text-brand">{state.fieldErrors[k]}</p> : null;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Échec de l'envoi");
      setPhoto(data.url);
    } catch (e) {
      setUploadError((e as Error).message);
    }
    setUploading(false);
  }

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
      <input type="hidden" name="authorPhotoUrl" value={photo} />
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-brand" role="alert">{state.error}</p>}

      <div>
        <label className="label" htmlFor="authorName">Nom affiché (avec l'accord du client)</label>
        <input id="authorName" name="authorName" className="field" defaultValue={initial.authorName} required />
        {fe("authorName")}
      </div>

      <div>
        <label className="label" htmlFor="content">Témoignage (authentique, fourni par le client)</label>
        <textarea id="content" name="content" rows={5} className="field" defaultValue={initial.content} required />
        {fe("content")}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="vehicleId">Véhicule acheté</label>
          <select id="vehicleId" name="vehicleId" className="field" defaultValue={initial.vehicleId}>
            <option value="">— Aucun —</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="purchaseDate">Date d'achat</label>
          <input id="purchaseDate" name="purchaseDate" type="date" className="field" defaultValue={initial.purchaseDate} />
        </div>
        <div>
          <label className="label" htmlFor="rating">Note (uniquement si fournie)</label>
          <select id="rating" name="rating" className="field" defaultValue={initial.rating}>
            <option value="">Aucune note</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} / 5</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="label">Photo du client (uniquement avec son accord)</span>
        {photo && (
          <div className="mb-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="h-16 w-16 rounded-full object-cover" />
            <button type="button" onClick={() => setPhoto("")} className="text-sm font-semibold text-brand">Retirer</button>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => onFile(e.target.files?.[0])}
          className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-5 file:py-2.5 file:text-sm file:font-semibold file:text-white"
        />
        {uploading && <p className="mt-2 text-sm text-black/55">Envoi…</p>}
        {uploadError && <p className="mt-2 text-sm font-semibold text-brand">{uploadError}</p>}
      </div>

      <div className="space-y-3 text-sm">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" defaultChecked={initial.consent} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
          <span>
            <strong>Le client a donné son accord</strong> pour la publication de ce témoignage (obligatoire pour qu'il apparaisse sur le site).
          </span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="published" defaultChecked={initial.published} className="h-4 w-4 accent-[var(--brand)]" />
          Publié
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="showDate" defaultChecked={initial.showDate} className="h-4 w-4 accent-[var(--brand)]" />
          Afficher la date d'achat
        </label>
      </div>

      <button type="submit" className="btn-primary" disabled={pending || uploading}>
        {pending ? "Enregistrement…" : submitLabel}
      </button>
    </form>
  );
}
