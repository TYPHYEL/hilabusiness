import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Connexion administrateur", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo className="h-14" />
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-8 shadow-[0_28px_70px_-36px_rgba(15,15,15,0.4)]">
          <h1 className="text-center font-display text-2xl font-extrabold tracking-tight text-ink">
            Espace administrateur
          </h1>
          <p className="mt-2 text-center text-sm text-black/50">
            Connectez-vous pour gérer le site.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
