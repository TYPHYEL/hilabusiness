import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import VehicleCard from "@/components/VehicleCard";
import TestimonialCard from "@/components/TestimonialCard";
import { getPublicTestimonials, listVehicles } from "@/lib/vehicles";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/cards";
import { isConfigured, telLink, whatsappLink } from "@/lib/contact";

export const dynamic = "force-dynamic";

const VALUES = [
  { title: "Qualité", text: "Des véhicules sélectionnés avec soin et présentés avec des photographies fidèles." },
  { title: "Transparence", text: "Prix affichés en FCFA, informations claires sur l'année, le kilométrage et l'état." },
  { title: "Accompagnement", text: "Une équipe disponible par téléphone et WhatsApp pour répondre à vos questions." },
  { title: "Professionnalisme", text: "Une relation sérieuse, de la première prise de contact jusqu'à la remise du véhicule." },
  { title: "Satisfaction client", text: "Votre confiance est notre meilleure référence : découvrez les véhicules déjà vendus." },
];

export default async function HomePage() {
  const [settings, available, sold, testimonials] = await Promise.all([
    getSettings(),
    listVehicles("AVAILABLE", {}, 6),
    listVehicles("SOLD", {}, 3),
    getPublicTestimonials(3),
  ]);
  const showSold = settings.soldDisplay === "PUBLIC" && sold.length > 0;
  const hasWhatsapp = isConfigured(settings.whatsapp);
  const generalWa = hasWhatsapp
    ? whatsappLink(settings.whatsapp, "Bonjour Hilabusiness, je souhaite avoir des informations.")
    : null;

  return (
    <>
      {/* HERO — photo plein écran */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image
          src={settings.heroImageUrl || "/images/vehicule-4.jpg"}
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-kenburns -z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/70 to-ink/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40" />

        <div className="container-x flex min-h-[88vh] flex-col justify-end pb-24 pt-36">
          <div className="max-w-2xl">
            <p className="eyebrow animate-fade-up !text-white/70">Ngousso · Yaoundé · Cameroun</p>
            <h1
              className="animate-fade-up mt-6 font-display text-[2.75rem] font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.5rem]"
              style={{ animationDelay: "80ms" }}
            >
              Votre prochain véhicule vous attend chez{" "}
              <span className="text-brand">Hilabusiness</span>.
            </h1>
            <p
              className="animate-fade-up mt-7 max-w-lg text-lg leading-relaxed text-white/75"
              style={{ animationDelay: "160ms" }}
            >
              Des véhicules sélectionnés avec soin, présentés en toute transparence et accompagnés
              par une équipe sérieuse à Yaoundé.
            </p>
            <div
              className="animate-fade-up mt-10 flex flex-col gap-3 sm:flex-row"
              style={{ animationDelay: "240ms" }}
            >
              <Link href="/catalogue" className="btn-primary">Découvrir nos véhicules</Link>
              {generalWa && (
                <a href={generalWa} target="_blank" rel="noopener noreferrer" className="btn-outline">
                  Discuter sur WhatsApp
                </a>
              )}
            </div>
            <div
              className="animate-fade-up mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/55"
              style={{ animationDelay: "320ms" }}
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Véhicules vérifiés
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Prix en FCFA affichés
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Réponse rapide WhatsApp
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* DISPONIBLES */}
      <section className="py-24 sm:py-28">
        <div className="container-x">
          <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">En stock</p>
              <h2 className="h-section">Véhicules disponibles</h2>
              <p className="mt-4 max-w-lg text-black/55">
                Le stock évolue régulièrement : chaque véhicule est présenté avec ses photos, son
                kilométrage et son prix en FCFA.
              </p>
            </div>
            <Link href="/catalogue" className="btn-outline-dark self-start">Voir tout le catalogue</Link>
          </Reveal>

          {available.length > 0 ? (
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {available.map((v, i) => (
                <Reveal key={v.id} delay={i * 80}>
                  <VehicleCard v={toCard(v)} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="mt-14">
              <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-20 text-center text-white">
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(600px 300px at 50% 0%, rgba(211,23,30,.25), transparent 65%)",
                  }}
                />
                <p className="relative text-2xl font-extrabold">Notre stock est en cours de mise à jour</p>
                <p className="relative mx-auto mt-3 max-w-md text-sm text-white/65">
                  Contactez-nous directement pour connaître les véhicules actuellement disponibles.
                </p>
                {generalWa && (
                  <a href={generalWa} target="_blank" rel="noopener noreferrer" className="btn-primary relative mt-8">
                    Nous contacter sur WhatsApp
                  </a>
                )}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* VALEURS — section sombre */}
      <section className="relative isolate overflow-hidden bg-ink py-24 text-white sm:py-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(800px 400px at 100% 0%, rgba(211,23,30,.18), transparent 55%), radial-gradient(600px 400px at 0% 100%, rgba(255,255,255,.04), transparent 60%)",
          }}
        />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-white/70">Notre engagement</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Pourquoi choisir Hilabusiness ?
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES.map((val, i) => (
              <Reveal key={val.title} delay={i * 70} className="h-full">
                <div className="group h-full bg-ink p-7 transition duration-500 hover:bg-graphite">
                  <span className="font-display text-sm font-extrabold text-brand">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{val.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/55">{val.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SHOWROOM */}
      <section className="relative isolate overflow-hidden py-32 text-white sm:py-40">
        <Image
          src="/images/in.jpg"
          alt=""
          fill
          sizes="100vw"
          className="animate-kenburns -z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-ink/75" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40" />
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-white/80">Notre showroom</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Venez découvrir nos véhicules sur place
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">
              À Ngousso, Yaoundé — une équipe disponible pour vous conseiller et vous faire essayer le
              véhicule de votre choix.
            </p>
            {generalWa && (
              <a href={generalWa} target="_blank" rel="noopener noreferrer" className="btn-primary mt-9">
                Prendre rendez-vous sur WhatsApp
              </a>
            )}
          </Reveal>
        </div>
      </section>

      {/* VENDUS */}
      {showSold && (
        <section className="py-24 sm:py-28">
          <div className="container-x">
            <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Ils sont partis</p>
                <h2 className="h-section">Nos véhicules vendus</h2>
                <p className="mt-4 max-w-lg text-black/55">
                  Chaque vente conclue est la meilleure preuve de la confiance de nos clients.
                </p>
              </div>
              <Link href="/vendus" className="btn-outline-dark self-start">Voir tous les véhicules vendus</Link>
            </Reveal>
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {sold.map((v, i) => (
                <Reveal key={v.id} delay={i * 80}>
                  <VehicleCard v={toCard(v)} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TÉMOIGNAGES */}
      <section className="relative isolate overflow-hidden bg-ink py-24 text-white sm:py-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(700px 380px at 0% 0%, rgba(211,23,30,.16), transparent 55%)",
          }}
        />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-white/70">Témoignages</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ils nous ont fait confiance
            </h2>
          </Reveal>

          {testimonials.length > 0 ? (
            <>
              <div className="mt-14 grid gap-6 lg:grid-cols-3">
                {testimonials.map((t, i) => (
                  <Reveal key={t.id} delay={i * 80}>
                    <TestimonialCard t={t} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-12">
                <Link href="/temoignages" className="btn-outline">Lire tous les témoignages</Link>
              </div>
            </>
          ) : (
            <Reveal className="mt-10 max-w-xl">
              <p className="text-white/70">
                Découvrez les véhicules que nous avons déjà commercialisés et jugez notre travail par les
                résultats.
              </p>
              <Link href="/vendus" className="btn-primary mt-7">Voir les véhicules vendus</Link>
            </Reveal>
          )}
        </div>
      </section>

      {/* CONTACT */}
      <section className="py-24 sm:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Contact</p>
            <h2 className="h-section">Parlons de votre projet</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-black/60">
              Un véhicule vous intéresse ? Écrivez-nous ou appelez-nous : nous vous répondons avec plaisir.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {isConfigured(settings.whatsapp) && (
                <a
                  className="btn-primary"
                  href={whatsappLink(settings.whatsapp, "Bonjour Hilabusiness, je souhaite avoir des informations.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              )}
              {isConfigured(settings.phone) && (
                <a className="btn-dark" href={telLink(settings.phone)}>Appeler</a>
              )}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/15">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/images/showroom.jpg"
                  alt="Véhicules Hilabusiness"
                  fill
                  sizes="(min-width:1024px) 50vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                  <p className="font-display text-xl font-bold">{settings.address}</p>
                  <p className="mt-1 text-sm text-white/70">
                    {settings.hours ? settings.hours.split("\n")[0] : "Horaires sur demande"}
                  </p>
                </div>
              </div>
              <dl className="grid gap-px bg-black/5 sm:grid-cols-2">
                {isConfigured(settings.phone) && (
                  <div className="bg-white p-5">
                    <dt className="label !mb-1">Téléphone</dt>
                    <dd className="font-bold text-ink">{settings.phone}</dd>
                  </div>
                )}
                {isConfigured(settings.whatsapp) && (
                  <div className="bg-white p-5">
                    <dt className="label !mb-1">WhatsApp</dt>
                    <dd className="font-bold text-ink">{settings.whatsapp}</dd>
                  </div>
                )}
                {settings.hours && (
                  <div className="bg-white p-5 sm:col-span-2">
                    <dt className="label !mb-1">Horaires</dt>
                    <dd className="whitespace-pre-line font-semibold text-ink">{settings.hours}</dd>
                  </div>
                )}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
