export const FUEL_LABELS = {
  ESSENCE: "Essence",
  DIESEL: "Diesel",
  HYBRIDE: "Hybride",
  ELECTRIQUE: "Électrique",
  GPL: "GPL",
} as const;

export const TRANSMISSION_LABELS = {
  MANUELLE: "Manuelle",
  AUTOMATIQUE: "Automatique",
} as const;

export const CATEGORY_LABELS = {
  BERLINE: "Berline",
  SUV: "SUV / 4x4",
  PICKUP: "Pick-up",
  CITADINE: "Citadine",
  MONOSPACE: "Monospace",
  COUPE: "Coupé",
  UTILITAIRE: "Utilitaire",
} as const;

export type FuelKey = keyof typeof FUEL_LABELS;
export type TransmissionKey = keyof typeof TRANSMISSION_LABELS;
export type CategoryKey = keyof typeof CATEGORY_LABELS;

export const FUEL_KEYS = Object.keys(FUEL_LABELS) as [FuelKey, ...FuelKey[]];
export const TRANSMISSION_KEYS = Object.keys(TRANSMISSION_LABELS) as [TransmissionKey, ...TransmissionKey[]];
export const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as [CategoryKey, ...CategoryKey[]];
