export default function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-20 text-white sm:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(800px 400px at 90% 0%, rgba(211,23,30,.22), transparent 55%), radial-gradient(600px 400px at 0% 100%, rgba(255,255,255,.05), transparent 60%)",
        }}
      />
      <div className="container-x relative">
        <p className="eyebrow !text-white/70">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/65">{description}</p>
        )}
      </div>
    </section>
  );
}
