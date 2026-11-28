import type { Metadata } from "next";
import Image from "next/image";
import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Connexion administrateur", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-ink">
      {/* Panneau visuel */}
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <Image
          src="/images/vehicule-4.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
          <Logo className="h-14" />
          <p className="mt-6 font-display text-2xl font-extrabold leading-snug">
            Gestion du site Hilabusiness
          </p>
          <p className="mt-3 max-w-sm text-sm text-white/60">
            Véhicules, témoignages, paramètres et contenus du site depuis un seul espace.
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <div className="flex w-full items-center justify-center px-5 lg:w-[480px] lg:shrink-0">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex justify-center lg:hidden">
            <Logo className="h-14" />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Espace administrateur</h1>
          <p className="mt-2 text-sm text-white/50">Connectez-vous pour gérer le site.</p>
          <div className="mt-8 rounded-3xl bg-white p-8 shadow-2xl">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
