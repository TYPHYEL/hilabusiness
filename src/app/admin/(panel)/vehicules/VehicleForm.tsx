"use client";

import { useActionState, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  FUEL_LABELS,
  TRANSMISSION_LABELS,
  type CategoryKey,
  type FuelKey,
  type TransmissionKey,
} from "@/lib/labels";
import type { VehicleFormState } from "./actions";

type Photo = { url: string; publicId: string | null };

export type VehicleFormValues = {
  reference: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel: FuelKey;
  transmission: TransmissionKey;
  category: CategoryKey;
  engine: string;
  price: number;
  location: string;
  description: string;
  features: string;
  status: "AVAILABLE" | "SOLD";
  published: boolean;
  showSoldPrice: boolean;
  isDemo: boolean;
  photos: Photo[];
};

export const EMPTY_VEHICLE: VehicleFormValues = {
  reference: "",
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  mileage: 0,
  fuel: "ESSENCE",
  transmission: "AUTOMATIQUE",
  category: "BERLINE",
  engine: "",
  price: 0,
  location: "Ngousso, Yaoundé",
  description: "",
  features: "",
  status: "AVAILABLE",
  published: true,
  showSoldPrice: false,
  isDemo: false,
  photos: [],
};

export default function VehicleForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prev: VehicleFormState, fd: FormData) => Promise<VehicleFormState>;
  initial: VehicleFormValues;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as VehicleFormState);
  const [photos, setPhotos] = useState<Photo[]>(initial.photos);
  const [status, setStatus] = useState(initial.status);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fe = (k: string) =>
    state.fieldErrors?.[k] ? <p className="mt-1 text-xs text-brand">{state.fieldErrors[k]}</p> : null;

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setUploadError(null);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Échec de l'envoi");
        setPhotos((p) => [...p, { url: data.url, publicId: data.publicId ?? null }]);
      } catch (e) {
        setUploadError(`${file.name} : ${(e as Error).message}`);
      }
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const move = (i: number, d: number) =>
    setPhotos((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const next = [...p];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />

      {state.error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-brand" role="alert">{state.error}</p>
      )}

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Informations</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label" htmlFor="brand">Marque</label>
            <input id="brand" name="brand" className="field" defaultValue={initial.brand} required />
            {fe("brand")}
          </div>
          <div>
            <label className="label" htmlFor="model">Modèle</label>
            <input id="model" name="model" className="field" defaultValue={initial.model} required />
            {fe("model")}
          </div>
          <div>
            <label className="label" htmlFor="reference">Référence (auto si vide)</label>
            <input id="reference" name="reference" className="field" defaultValue={initial.reference} />
            {fe("reference")}
          </div>
          <div>
            <label className="label" htmlFor="year">Année</label>
            <input id="year" name="year" type="number" className="field" defaultValue={initial.year} required />
            {fe("year")}
          </div>
          <div>
            <label className="label" htmlFor="mileage">Kilométrage (km)</label>
            <input id="mileage" name="mileage" type="number" min={0} className="field" defaultValue={initial.mileage} required />
            {fe("mileage")}
          </div>
          <div>
            <label className="label" htmlFor="price">Prix (FCFA)</label>
            <input id="price" name="price" type="number" min={0} step={50000} className="field" defaultValue={initial.price} required />
            {fe("price")}
          </div>
          <div>
            <label className="label" htmlFor="fuel">Carburant</label>
            <select id="fuel" name="fuel" className="field" defaultValue={initial.fuel}>
              {(Object.keys(FUEL_LABELS) as FuelKey[]).map((k) => (
                <option key={k} value={k}>{FUEL_LABELS[k]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="transmission">Transmission</label>
            <select id="transmission" name="transmission" className="field" defaultValue={initial.transmission}>
              {(Object.keys(TRANSMISSION_LABELS) as TransmissionKey[]).map((k) => (
                <option key={k} value={k}>{TRANSMISSION_LABELS[k]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="category">Catégorie</label>
            <select id="category" name="category" className="field" defaultValue={initial.category}>
              {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((k) => (
                <option key={k} value={k}>{CATEGORY_LABELS[k]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="engine">Motorisation (si connue)</label>
            <input id="engine" name="engine" className="field" placeholder="ex. 1.8 L" defaultValue={initial.engine} />
          </div>
          <div className="sm:col-span-1 lg:col-span-2">
            <label className="label" htmlFor="location">Localisation</label>
            <input id="location" name="location" className="field" defaultValue={initial.location} />
          </div>
        </div>

        <div className="mt-5">
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={6} className="field" defaultValue={initial.description} required />
          {fe("description")}
        </div>
        <div className="mt-5">
          <label className="label" htmlFor="features">Équipements / caractéristiques (un par ligne)</label>
          <textarea id="features" name="features" rows={5} className="field" defaultValue={initial.features} />
        </div>
      </section>

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Photographies</h2>
        <p className="mt-1 text-sm text-black/55">JPEG, PNG ou WebP · 8 Mo max. La première photo est l'image principale.</p>

        {photos.length > 0 && (
          <ul className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((p, i) => (
              <li key={p.url} className="overflow-hidden rounded-lg border border-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                <div className="flex items-center justify-between bg-mist px-2 py-1.5 text-xs">
                  <span className="font-semibold">{i === 0 ? "Principale" : `#${i + 1}`}</span>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => move(i, -1)} className="rounded px-1.5 hover:bg-black/10" aria-label="Déplacer à gauche">←</button>
                    <button type="button" onClick={() => move(i, 1)} className="rounded px-1.5 hover:bg-black/10" aria-label="Déplacer à droite">→</button>
                    <button type="button" onClick={() => setPhotos((x) => x.filter((_, k) => k !== i))} className="rounded px-1.5 text-brand hover:bg-black/10" aria-label="Retirer">✕</button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => onFiles(e.target.files)}
            className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-5 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-graphite"
          />
          {uploading && <p className="mt-2 text-sm text-black/55">Envoi en cours…</p>}
          {uploadError && <p className="mt-2 text-sm font-semibold text-brand">{uploadError}</p>}
          {fe("photos")}
        </div>
      </section>

      <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-ink">Statut et visibilité</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="status">Statut commercial</label>
            <select
              id="status"
              name="status"
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as "AVAILABLE" | "SOLD")}
            >
              <option value="AVAILABLE">Disponible</option>
              <option value="SOLD">Vendu</option>
            </select>
            {status === "SOLD" && (
              <p className="mt-2 text-xs text-black/55">
                Le véhicule quittera le catalogue et apparaîtra dans « Véhicules vendus » selon vos paramètres.
              </p>
            )}
          </div>
          <div className="space-y-3 pt-1 text-sm">
            <label className="flex items-center gap-3">
              <input type="checkbox" name="published" defaultChecked={initial.published} className="h-4 w-4 accent-[var(--brand)]" />
              Publié (visible sur le site)
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" name="showSoldPrice" defaultChecked={initial.showSoldPrice} className="h-4 w-4 accent-[var(--brand)]" />
              Afficher le prix de vente une fois vendu
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" name="isDemo" defaultChecked={initial.isDemo} className="h-4 w-4 accent-[var(--brand)]" />
              Véhicule d'exemple (affiche l'étiquette « Exemple »)
            </label>
          </div>
        </div>
      </section>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={pending || uploading}>
          {pending ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
