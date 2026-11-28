import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = process.env.ADMIN_NAME ?? "Administrateur";

  if (!email || password.length < 10) {
    throw new Error("Renseignez ADMIN_EMAIL et un ADMIN_PASSWORD d'au moins 10 caractères dans .env");
  }

  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash: await bcrypt.hash(password, 12) },
    create: { email, name, passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`✓ Compte administrateur prêt : ${email}`);

  await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  console.log("✓ Paramètres du site initialisés (téléphone/WhatsApp à renseigner dans l'admin)");

  if (process.env.SEED_DEMO === "true") {
    const demos = [
      { reference: "DEMO-001", brand: "Toyota", model: "Corolla", year: 2015, mileage: 120000, fuel: "ESSENCE", transmission: "AUTOMATIQUE", category: "BERLINE", price: 0 },
      { reference: "DEMO-002", brand: "Toyota", model: "Hilux", year: 2016, mileage: 150000, fuel: "DIESEL", transmission: "MANUELLE", category: "PICKUP", price: 0 },
      { reference: "DEMO-003", brand: "Hyundai", model: "Tucson", year: 2014, mileage: 135000, fuel: "ESSENCE", transmission: "AUTOMATIQUE", category: "SUV", price: 0 },
    ] as const;

    for (const d of demos) {
      await prisma.vehicle.upsert({
        where: { reference: d.reference },
        update: {},
        create: {
          ...d,
          slug: `exemple-${d.reference.toLowerCase()}`,
          description:
            "VÉHICULE D'EXEMPLE — fiche de démonstration, ne correspond à aucun véhicule du stock réel. Prix, année et kilométrage fictifs à remplacer.",
          features: [],
          isDemo: true,
          published: true,
        },
      });
    }
    console.log("✓ 3 véhicules d'EXEMPLE ajoutés (étiquetés « Exemple », prix à 0 : supprimez-les avant la mise en ligne)");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
