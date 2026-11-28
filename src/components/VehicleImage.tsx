import Image from "next/image";

export default function VehicleImage({
  src,
  alt,
  priority = false,
  sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw",
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-200 to-zinc-300 text-zinc-500 ${className}`}
        role="img"
        aria-label={`${alt} — photo à venir`}
      >
        <div className="text-center">
          <svg className="mx-auto" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M3 14l2-5a2 2 0 011.9-1.4h10.2A2 2 0 0119 9l2 5v4a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-4z" />
            <circle cx="7.5" cy="14.5" r="1" />
            <circle cx="16.5" cy="14.5" r="1" />
          </svg>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-widest">Photo à venir</p>
        </div>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className}`}
    />
  );
}
