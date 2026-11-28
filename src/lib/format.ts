export function formatPrice(value: number) {
  return (
    new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
      .format(value)
      .replace(/ | /g, " ") + " FCFA"
  );
}

export function formatKm(value: number) {
  return (
    new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
      .format(value)
      .replace(/ | /g, " ") + " km"
  );
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(date));
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateReference() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `HB-${yy}${mm}-${rand}`;
}
