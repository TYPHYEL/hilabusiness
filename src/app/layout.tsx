import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_URL } from "@/lib/settings";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hilabusiness — Vente de véhicules à Yaoundé",
    template: "%s | Hilabusiness",
  },
  description:
    "Hilabusiness, vente de véhicules à Ngousso, Yaoundé. Découvrez notre stock, nos véhicules vendus et contactez-nous par WhatsApp ou téléphone.",
  openGraph: {
    type: "website",
    locale: "fr_CM",
    siteName: "Hilabusiness",
    title: "Hilabusiness — Vente de véhicules à Yaoundé",
    description: "Découvrez les véhicules disponibles chez Hilabusiness, à Ngousso, Yaoundé.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
