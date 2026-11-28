// Migration unique : base locale PostgreSQL -> Supabase (+ photos -> Cloudinary)
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { PrismaClient } = require("@prisma/client");

const LOCAL_URL = "postgresql://postgres:postgres@localhost:5432/hilabusiness";
const REMOTE_URL = process.env.REMOTE_DATABASE_URL;
if (!REMOTE_URL) {
  console.error("Définissez REMOTE_DATABASE_URL (pooler transaction Supabase).");
  process.exit(1);
}

const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

const local = new PrismaClient({ datasources: { db: { url: LOCAL_URL } } });
const remote = new PrismaClient({ datasources: { db: { url: REMOTE_URL } } });

async function uploadToCloudinary(filePath, mime) {
  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).slice(1);
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_FOLDER || "hilabusiness";
  const toSign = `folder=${folder}&timestamp=${timestamp}${API_SECRET}`;
  const signature = crypto.createHash("sha1").update(toSign).digest("hex");
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mime }), `upload.${ext}`);
  form.append("api_key", API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Cloudinary ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return { url: data.secure_url, publicId: data.public_id };
}

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

async function main() {
  // 1. Véhicules (sans les relations)
  const vehicles = await local.vehicle.findMany({ include: { photos: { orderBy: { position: "asc" } } } });
  for (const v of vehicles) {
    const { photos, testimonials, ...data } = v;
    await remote.vehicle.upsert({ where: { id: v.id }, create: data, update: data });
    console.log(`véhicule: ${v.brand} ${v.model}`);
  }

  // 2. Photos -> Cloudinary
  for (const v of vehicles) {
    for (const ph of v.photos) {
      const fileName = path.basename(new URL(ph.url, "http://x").pathname);
      const filePath = path.join(UPLOAD_DIR, fileName);
      if (!fs.existsSync(filePath)) {
        console.warn(`  photo introuvable: ${fileName} — url conservée`);
        await remote.photo.upsert({
          where: { id: ph.id },
          create: { ...ph, vehicleId: v.id },
          update: ph,
        });
        continue;
      }
      const stored = await uploadToCloudinary(filePath, MIME[path.extname(filePath).toLowerCase()] || "image/jpeg");
      const data = { url: stored.url, publicId: stored.publicId, position: ph.position, vehicleId: v.id };
      await remote.photo.upsert({ where: { id: ph.id }, create: { id: ph.id, ...data }, update: data });
      console.log(`  photo -> Cloudinary: ${fileName}`);
    }
  }

  // 3. Témoignages
  const testimonials = await local.testimonial.findMany();
  for (const t of testimonials) {
    await remote.testimonial.upsert({ where: { id: t.id }, create: t, update: t });
  }
  console.log(`${testimonials.length} témoignage(s) migré(s)`);

  // 4. Paramètres (ligne unique id=1 déjà existante -> update)
  const settings = await local.settings.findFirst();
  if (settings) {
    const { id, ...data } = settings;
    await remote.settings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
    console.log("paramètres migrés");
  }

  console.log("Migration terminée.");
}

main()
  .catch((e) => {
    console.error("ÉCHEC:", e.message);
    process.exitCode = 1;
  })
  .finally(() => Promise.all([local.$disconnect(), remote.$disconnect()]));
