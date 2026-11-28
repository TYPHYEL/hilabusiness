import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../login/actions";
import Logo from "@/components/Logo";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f6f7] md:flex-row">
      <aside className="bg-ink text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between gap-3 p-5 md:block">
          <Link href="/" className="flex items-center gap-3" aria-label="Hilabusiness">
            <Logo className="h-10" />
            <span className="font-display hidden text-base font-extrabold tracking-tight sm:block">
              Hila<span className="text-brand">business</span>
            </span>
          </Link>
          <p className="hidden text-xs text-white/40 md:mt-4 md:block">{session.name}</p>
        </div>

        <div className="flex-1 md:mt-6">
          <AdminNav />
        </div>

        <div className="hidden gap-1 p-4 md:flex md:flex-col">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white/50 transition hover:bg-white/5 hover:text-white"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
            </svg>
            Voir le site
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white/50 transition hover:bg-white/5 hover:text-white">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
