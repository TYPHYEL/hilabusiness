# Hilabusinness — site web de vente de véhicules

Site complet pour **Hilabusinness** (Ngousso, Yaoundé, Cameroun) : vitrine premium noir/rouge, catalogue filtrable, fiches véhicules, section « véhicules vendus », témoignages, contact WhatsApp/téléphone et tableau de bord administrateur sécurisé.

**Stack** : Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · PostgreSQL · Prisma · authentification par session JWT (cookie httpOnly) · Cloudinary (photos) · déploiement Vercel.

## Ce que fait le site

| Page | URL |
|---|---|
| Accueil (hero, stock, valeurs, vendus, témoignages, contact) | `/` |
| Catalogue + filtres instantanés (marque, modèle, budget min/max, année, carburant, transmission, catégorie, recherche rapide) | `/catalogue` |
| Fiche véhicule (galerie, caractéristiques, WhatsApp avec référence, appel) | `/vehicules/[slug]` |
| Véhicules vendus (filtres, étiquette « Vendu », témoignage associé) | `/vendus` |
| Témoignages | `/temoignages` |
| À propos / Contact / Mentions légales | `/a-propos` · `/contact` · `/mentions-legales` |
| Administration | `/admin` |

**Règle essentielle respectée** : un véhicule au statut « Vendu » n'apparaît jamais dans le catalogue ni comme disponible. Son bouton d'achat est remplacé par « Demander des informations » + « Découvrir nos véhicules disponibles ». Le changement de statut (formulaire ou bouton « Marquer vendu » dans la liste) met le site à jour immédiatement.

**Aucune donnée inventée** : aucun numéro, véhicule ou témoignage n'est préinstallé. Tant que les numéros ne sont pas saisis, les boutons de contact renvoient vers la page Contact. Un témoignage n'est affiché que si l'administrateur coche l'accord du client.

## Installation

Prérequis : Node.js 20+ et une base PostgreSQL (locale, Neon, Supabase, Railway…).

```bash
npm install
cp .env.example .env        # puis renseignez les valeurs (voir ci-dessous)
npm run db:push             # crée les tables dans PostgreSQL
npm run db:seed             # crée le compte administrateur + paramètres
npm run dev                 # http://localhost:3000
```

### Variables d'environnement (`.env`)

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | URL PostgreSQL |
| `AUTH_SECRET` | Secret de session, long et aléatoire : `openssl rand -base64 48` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Compte créé par `npm run db:seed` (mot de passe ≥ 10 caractères) |
| `NEXT_PUBLIC_SITE_URL` | URL publique (sitemap, Open Graph) |
| `CLOUDINARY_*` | Stockage des photos (**obligatoire sur Vercel**) |
| `UPLOAD_DIR` | Stockage local des photos si Cloudinary est vide (dev ou serveur à disque persistant) |
| `SEED_DEMO` | `true` = ajoute 3 véhicules « Exemple » à prix 0 pour tester. **Laisser `false` en production.** |

### Premiers pas après installation

1. Placez le **logo officiel** dans `public/logo.png` (voir `public/README-LOGO.txt`). Il n'est jamais modifié ni redessiné.
2. Ajustez au besoin le rouge exact du logo : `--brand-rgb` et `--brand-dark-rgb` dans `src/app/globals.css`.
3. Connectez-vous sur `/admin`, puis **Paramètres** : saisissez téléphone, WhatsApp (format international, ex. `+237 6XX XX XX XX`), adresse, horaires, réseaux sociaux, photo d'accueil, texte « À propos » et mentions légales.
4. Ajoutez vos véhicules réels avec leurs photos.

## Tableau de bord

- Véhicules : ajouter, modifier, supprimer, photos multiples (ordre réglable), prix, description, équipements, statut Disponible/Vendu, publier/masquer, afficher ou non le prix de vente.
- Témoignages : ajout/modification, association à un véhicule, accord client obligatoire pour l'affichage, photo et note facultatives.
- Messages reçus via le formulaire de contact.
- Paramètres : coordonnées, réseaux, mode d'affichage des vendus (**Public** ou **Sur demande**), contenus.

## Déploiement sur Vercel

1. Poussez le projet sur GitHub et importez-le dans Vercel.
2. Créez une base PostgreSQL (Neon ou Supabase) et un compte Cloudinary.
3. Renseignez toutes les variables du tableau ci-dessus dans Vercel (Settings → Environment Variables).
4. Depuis votre machine, avec `DATABASE_URL` pointant vers la base de production : `npm run db:push` puis `npm run db:seed`.
5. Déployez. Le script `build` exécute `prisma generate` puis `next build`.
6. Ajoutez votre domaine, puis mettez `NEXT_PUBLIC_SITE_URL` à jour.

> Sur Vercel le disque est éphémère : sans Cloudinary, les photos téléversées seraient perdues.

## Sécurité

- Mots de passe hachés (bcrypt, coût 12) ; session JWT signée, cookie `httpOnly`, `sameSite=lax`, `secure` en production.
- `/admin` et `/api/admin` protégés par middleware **et** revérifiés dans chaque action serveur.
- Limitation des tentatives de connexion et des messages de contact (en mémoire ; utilisez un store partagé type Redis si vous montez en charge).
- Validation Zod de tous les formulaires ; requêtes via Prisma (paramétrées, pas d'injection SQL).
- Téléversements : taille limitée (8 Mo), type vérifié sur le **contenu réel** (JPEG/PNG/WebP), noms générés aléatoirement, URLs de photo restreintes à `/uploads/` ou Cloudinary.
- En-têtes de sécurité (HSTS, X-Frame-Options, nosniff…), champ anti-robot sur le formulaire de contact.

## SEO

Métadonnées par page, Open Graph, données structurées `Car` sur les fiches disponibles, `sitemap.xml` dynamique, `robots.txt` (admin exclu), URLs propres, pages 404/erreur personnalisées.

## Structure

```
prisma/            schema.prisma, seed.ts
src/app/(site)/    pages publiques
src/app/admin/     connexion + tableau de bord (panel)
src/app/api/       /api/vehicles (filtres), /api/admin/upload
src/components/    Header, Footer, VehicleCard, VehicleBrowser, Gallery…
src/lib/           prisma, auth, vehicules (requêtes), upload, contact (liens WhatsApp/tel)
```

## Exclusions respectées

Aucune fonctionnalité de dédouanement, d'importation, de transit ou de calcul de droits : le site se limite à l'achat et à la vente de véhicules.

## Avant la mise en ligne

- Vérifier prix, années, kilométrages et caractéristiques de chaque véhicule publié.
- Supprimer tout véhicule « Exemple » éventuel.
- Renseigner les mentions légales réelles de l'entreprise.
