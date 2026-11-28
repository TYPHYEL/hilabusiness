import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-white">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Page introuvable</h1>
      <p className="mt-4 max-w-md text-white/65">
        La page que vous cherchez n'existe pas ou a été déplacée. Ce véhicule a peut-être été retiré du site.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary">Retour à l'accueil</Link>
        <Link href="/catalogue" className="btn-outline">Voir les véhicules</Link>
      </div>
    </main>
  );
}
