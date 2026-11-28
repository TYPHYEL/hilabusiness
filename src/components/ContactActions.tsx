import Link from "next/link";
import { isConfigured, soldInfoMessage, telLink, vehicleInterestMessage, whatsappLink } from "@/lib/contact";
import type { SiteSettings } from "@/lib/settings";

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 00-8.5 14.9L2 22l5.25-1.4A9.93 9.93 0 1012.04 2zm5.8 14.1c-.25.7-1.4 1.3-1.95 1.35-.5.05-1.1.07-1.8-.12a14 14 0 01-5.2-3.1 9.5 9.5 0 01-2-2.85c-.45-1.15.1-1.85.35-2.15.25-.3.55-.37.75-.37h.55c.18 0 .42-.07.65.5l.85 2.05c.07.15.1.32 0 .5l-.3.45-.4.45c-.15.15-.3.3-.12.62.18.3.8 1.3 1.7 2.1 1.15 1 2.1 1.35 2.4 1.5.3.15.48.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15l1.9.9c.3.15.5.22.57.35.07.12.07.7-.18 1.4z" />
</svg>
);

const PhoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
  </svg>
);

/**
 * Boutons de contact d'un véhicule.
 * - Disponible : WhatsApp (message pré-rempli avec la référence) + appel.
 * - Vendu : demande d'informations + retour au catalogue (le bouton d'achat disparaît).
 * - Coordonnées non encore renseignées : aucun faux lien, message d'attente uniquement.
 */
export default function ContactActions({
  settings,
  vehicle,
}: {
  settings: SiteSettings;
  vehicle: { brand: string; model: string; year: number; reference: string; status: "AVAILABLE" | "SOLD" };
}) {
  const label = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;
  const sold = vehicle.status === "SOLD";
  const hasWhatsapp = isConfigured(settings.whatsapp);
  const hasPhone = isConfigured(settings.phone);
  const message = sold
    ? soldInfoMessage(label, vehicle.reference)
    : vehicleInterestMessage(label, vehicle.reference);

  return (
    <div className="flex flex-col gap-3">
      {hasWhatsapp && (
        <a
          href={whatsappLink(settings.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full"
        >
          <WhatsAppIcon />
          {sold ? "Demander des informations" : "Contacter sur WhatsApp"}
        </a>
      )}

      {!hasWhatsapp && hasPhone && (
        <a href={telLink(settings.phone)} className="btn-primary w-full">
          <PhoneIcon />
          {sold ? "Nous appeler" : "Appeler Hilabusiness"}
        </a>
      )}

      {!sold && hasWhatsapp && hasPhone && (
        <a href={telLink(settings.phone)} className="btn-outline-dark w-full">
          <PhoneIcon />
          Appeler Hilabusiness
        </a>
      )}

      {sold && (
        <Link href="/catalogue" className="btn-outline-dark w-full">
          Découvrir nos véhicules disponibles
        </Link>
      )}

      {!hasWhatsapp && !hasPhone && (
        <p className="text-xs text-black/50">
          Les numéros de téléphone et WhatsApp seront affichés dès leur configuration.
        </p>
      )}
    </div>
  );
}
