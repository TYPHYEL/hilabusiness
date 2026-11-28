/** Garde uniquement les chiffres (format international sans « + »), requis par wa.me */
export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function isConfigured(value: string | null | undefined) {
  return digitsOnly(value ?? "").length >= 8;
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(message)}`;
}

export function telLink(number: string) {
  const d = digitsOnly(number);
  return `tel:+${d}`;
}

export function vehicleInterestMessage(label: string, reference: string) {
  return `Bonjour Hilabusiness, je suis intéressé(e) par le véhicule ${label}, référence ${reference}. Est-il toujours disponible ?`;
}

export function soldInfoMessage(label: string, reference: string) {
  return `Bonjour Hilabusiness, je voudrais des informations sur le véhicule ${label} (référence ${reference}), affiché comme vendu. Avez-vous des véhicules similaires disponibles ?`;
}
