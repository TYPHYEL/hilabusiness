"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import VehicleCard, { type CardVehicle } from "@/components/VehicleCard";
import {
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  FUEL_LABELS,
  TRANSMISSION_LABELS,
  type CategoryKey,
  type FuelKey,
  type TransmissionKey,
} from "@/lib/labels";

type Options = {
  brands: string[];
  models: { brand: string; model: string }[];
  years: number[];
};

type Filters = {
  q: string;
  brand: string;
  model: string;
  minPrice: string;
  maxPrice: string;
  year: string;
  fuel: string;
  transmission: string;
  category: string;
};

const EMPTY: Filters = {
  q: "",
  brand: "",
  model: "",
  minPrice: "",
  maxPrice: "",
  year: "",
  fuel: "",
  transmission: "",
  category: "",
};

export default function VehicleBrowser({
  mode,
  options,
  initialVehicles,
  initialFilters,
  onRequestOnly = false,
}: {
  mode: "available" | "sold";
  options: Options;
  initialVehicles: CardVehicle[];
  initialFilters: Partial<Filters>;
  /** Mode « sur demande » : la liste des véhicules vendus n'apparaît qu'après action du visiteur. */
  onRequestOnly?: boolean;
}) {
  const [filters, setFilters] = useState<Filters>({ ...EMPTY, ...initialFilters });
  const [vehicles, setVehicles] = useState<CardVehicle[]>(initialVehicles);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [revealed, setRevealed] = useState(!onRequestOnly);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const firstRun = useRef(true);

  const active = useMemo(() => Object.values(filters).some((v) => v !== ""), [filters]);
  const activeCount = useMemo(() => Object.values(filters).filter((v) => v !== "").length, [filters]);
  const showList = revealed || active;

  const set = useCallback((key: keyof Filters, value: string) => {
    setFilters((f) => {
      const next = { ...f, [key]: value };
      if (key === "brand") next.model = "";
      return next;
    });
  }, []);

  const modelsForBrand = useMemo(
    () => options.models.filter((m) => !filters.brand || m.brand.toLowerCase() === filters.brand.toLowerCase()),
    [options.models, filters.brand],
  );

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (!showList) {
      setVehicles([]);
      return;
    }

    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) if (v) params.set(k, v);

    // L'URL reflète les filtres (lien partageable) sans rechargement de la page.
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);

    const api = new URLSearchParams(params);
    api.set("status", mode === "sold" ? "sold" : "available");
    if (mode === "sold" && revealed) api.set("reveal", "1");

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(`/api/vehicles?${api.toString()}`, { signal: controller.signal });
        if (!res.ok) throw new Error("bad response");
        const data = (await res.json()) as { vehicles: CardVehicle[] };
        setVehicles(data.vehicles);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError(true);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, mode, revealed, showList]);

  const reset = () => setFilters(EMPTY);

  const chipClass = (on: boolean) =>
    `inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold transition duration-200 ${
      on
        ? "bg-ink text-white shadow-sm"
        : "bg-mist text-black/60 hover:bg-black/[0.07] hover:text-ink"
    }`;

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-black/5 bg-white shadow-[0_28px_70px_-36px_rgba(15,15,15,0.4)]">
        {/* Recherche + compteur */}
        <div className="border-b border-black/5 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-black/35"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="field !rounded-2xl !border-black/10 !py-3.5 !pl-14 !pr-4 !shadow-sm focus:!border-brand"
                placeholder="Rechercher une marque ou un modèle (ex. Toyota, Corolla)…"
                value={filters.q}
                onChange={(e) => set("q", e.target.value)}
                aria-label="Recherche rapide par marque ou modèle"
              />
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {showList && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3.5 py-1.5 text-xs font-bold text-ink">
                  <span className={`h-1.5 w-1.5 rounded-full ${loading ? "animate-pulse bg-brand" : "bg-emerald-500"}`} />
                  {loading ? "Mise à jour…" : `${vehicles.length} résultat${vehicles.length > 1 ? "s" : ""}`}
                </span>
              )}
              {active && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-black/60 transition hover:border-brand hover:text-brand"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 4v5h5" />
                  </svg>
                  Réinitialiser{activeCount > 0 ? ` (${activeCount})` : ""}
                </button>
              )}
            </div>
          </div>

          {/* Catégories en pilules */}
          <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Catégorie de véhicule">
            <button type="button" className={chipClass(!filters.category)} onClick={() => set("category", "")}>
              Toutes catégories
            </button>
            {CATEGORY_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                className={chipClass(filters.category === k)}
                onClick={() => set("category", filters.category === k ? "" : k)}
                aria-pressed={filters.category === k}
              >
                {CATEGORY_LABELS[k]}
              </button>
            ))}
          </div>
        </div>

        {/* Filtres détaillés */}
        <div className="p-5 sm:p-6">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="mb-4 flex w-full items-center justify-between lg:pointer-events-none lg:mb-5"
            aria-expanded={filtersOpen}
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-black/45">
              Critères de recherche
            </span>
            <svg
              className={`h-4 w-4 text-black/45 transition-transform duration-300 lg:hidden ${filtersOpen ? "rotate-180" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${filtersOpen ? "" : "hidden lg:grid"}`}>
            <SelectField id="f-brand" label="Marque" value={filters.brand} onChange={(v) => set("brand", v)}>
              <option value="">Toutes les marques</option>
              {options.brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </SelectField>
            <SelectField id="f-model" label="Modèle" value={filters.model} onChange={(v) => set("model", v)}>
              <option value="">Tous les modèles</option>
              {modelsForBrand.map((m) => (
                <option key={`${m.brand}-${m.model}`} value={m.model}>
                  {filters.brand ? m.model : `${m.brand} ${m.model}`}
                </option>
              ))}
            </SelectField>
            <SelectField id="f-year" label="Année" value={filters.year} onChange={(v) => set("year", v)}>
              <option value="">Toutes les années</option>
              {options.years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </SelectField>
            <SelectField id="f-fuel" label="Carburant" value={filters.fuel} onChange={(v) => set("fuel", v)}>
              <option value="">Tous</option>
              {(Object.keys(FUEL_LABELS) as FuelKey[]).map((k) => (
                <option key={k} value={k}>{FUEL_LABELS[k]}</option>
              ))}
            </SelectField>
            <SelectField id="f-trans" label="Transmission" value={filters.transmission} onChange={(v) => set("transmission", v)}>
              <option value="">Toutes</option>
              {(Object.keys(TRANSMISSION_LABELS) as TransmissionKey[]).map((k) => (
                <option key={k} value={k}>{TRANSMISSION_LABELS[k]}</option>
              ))}
            </SelectField>

            {/* Budget */}
            <div>
              <span className="label">Budget (FCFA)</span>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="relative">
                  <input
                    id="f-min"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100000}
                    className="field !py-3 !pr-12"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => set("minPrice", e.target.value)}
                    aria-label="Budget minimum"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold uppercase tracking-wide text-black/30">
                    FCFA
                  </span>
                </div>
                <span className="text-xs font-bold text-black/30">→</span>
                <div className="relative">
                  <input
                    id="f-max"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100000}
                    className="field !py-3 !pr-12"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => set("maxPrice", e.target.value)}
                    aria-label="Budget maximum"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold uppercase tracking-wide text-black/30">
                    FCFA
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4 text-sm">
            <p className="text-black/50" aria-live="polite">
              {!showList
                ? "Utilisez la recherche ou les filtres pour afficher des véhicules."
                : loading
                  ? "Mise à jour des résultats…"
                  : `${vehicles.length} véhicule${vehicles.length > 1 ? "s" : ""} trouvé${vehicles.length > 1 ? "s" : ""}`}
            </p>
            {active && (
              <button type="button" onClick={reset} className="text-xs font-semibold text-brand hover:underline">
                Effacer tous les critères
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10">
        {!showList ? (
          <div className="rounded-3xl border border-dashed border-black/15 bg-mist px-6 py-16 text-center">
            <p className="text-lg font-bold text-ink">Notre historique de ventes</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-black/55">
              Les véhicules vendus s'affichent sur demande. Découvrez ce que nous avons déjà
              commercialisé.
            </p>
            <button type="button" className="btn-dark mt-6" onClick={() => setRevealed(true)}>
              Afficher les véhicules vendus
            </button>
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-mist px-6 py-14 text-center text-sm text-black/60">
            Impossible de charger les véhicules pour le moment.{" "}
            <button className="font-semibold text-brand hover:underline" onClick={() => setFilters({ ...filters })}>
              Réessayer
            </button>
          </div>
        ) : vehicles.length === 0 && !loading ? (
          <div className="rounded-3xl bg-mist px-6 py-16 text-center">
            <p className="text-lg font-bold text-ink">
              {mode === "available" && !active
                ? "Aucun véhicule n'est publié pour le moment"
                : "Aucun véhicule ne correspond à votre recherche"}
            </p>
            <p className="mt-2 text-sm text-black/55">
              {active ? "Essayez d'élargir vos critères." : "Revenez bientôt ou contactez-nous directement."}
            </p>
            {active && (
              <button type="button" className="btn-dark mt-6" onClick={reset}>
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-6 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3 ${
              loading ? "opacity-50" : "opacity-100"
            }`}
          >
            {vehicles.map((v, i) => (
              <VehicleCard key={v.id} v={v} priority={i < 3} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="field appearance-none !pr-10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-black/40"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
