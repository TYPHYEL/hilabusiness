import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";

export type TestimonialData = {
  id: string;
  authorName: string;
  authorPhotoUrl: string | null;
  content: string;
  rating: number | null;
  purchaseDate: Date | null;
  showDate: boolean;
  vehicle: { brand: string; model: string; year: number; slug: string } | null;
};

export default function TestimonialCard({ t }: { t: TestimonialData }) {
  return (
    <figure className="flex h-full flex-col rounded-3xl border border-black/5 bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.05)] transition-shadow duration-500 hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)]">
      <svg width="30" height="24" viewBox="0 0 30 24" className="text-brand" fill="currentColor" aria-hidden="true">
        <path d="M0 24V13.2C0 5.6 4.3 1 11.5 0l1 3.6C8.6 4.6 6.8 6.8 6.5 10H12v14H0zm17 0V13.2C17 5.6 21.3 1 28.5 0l1 3.6C25.6 4.6 23.8 6.8 23.5 10H29v14H17z" />
      </svg>

      {t.rating ? (
        <div className="mt-4 flex gap-0.5 text-brand" role="img" aria-label={`Note : ${t.rating} sur 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={i < t.rating! ? "" : "text-black/15"}>★</span>
          ))}
        </div>
      ) : null}

      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-graphite">{t.content}</blockquote>

      <figcaption className="mt-6 flex items-center gap-4 border-t border-black/5 pt-5">
        {t.authorPhotoUrl ? (
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-zinc-200">
            <Image src={t.authorPhotoUrl} alt={t.authorName} fill sizes="48px" className="object-cover" />
          </span>
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
            {t.authorName.trim().charAt(0).toUpperCase()}
          </span>
        )}
        <div className="text-sm">
          <p className="font-display font-bold text-ink">{t.authorName}</p>
          {t.vehicle && (
            <p className="text-black/55">
              A acheté :{" "}
              <Link href={`/vehicules/${t.vehicle.slug}`} className="font-semibold text-brand hover:underline">
                {t.vehicle.brand} {t.vehicle.model} {t.vehicle.year}
              </Link>
            </p>
          )}
          {t.showDate && t.purchaseDate && <p className="text-black/45">{formatDate(t.purchaseDate)}</p>}
        </div>
      </figcaption>
    </figure>
  );
}
