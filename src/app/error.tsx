"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-white">
      <p className="eyebrow">Erreur</p>
      <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Une erreur est survenue</h1>
      <p className="mt-4 max-w-md text-white/65">Nous nous en excusons. Veuillez réessayer dans un instant.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button onClick={reset} className="btn-primary">Réessayer</button>
        <a href="/" className="btn-outline">Retour à l'accueil</a>
      </div>
    </main>
  );
}
