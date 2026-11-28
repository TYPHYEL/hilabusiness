import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { detectImage, MAX_UPLOAD_BYTES, storeImage } from "@/lib/upload";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  // Double vérification : le middleware filtre déjà, mais la route se protège elle-même.
  if (!(await getSession())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Image trop lourde (8 Mo maximum)." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = detectImage(buffer);
  if (!kind) {
    return NextResponse.json({ error: "Format non accepté (JPEG, PNG ou WebP uniquement)." }, { status: 400 });
  }

  try {
    const stored = await storeImage(buffer, kind.mime, kind.ext);
    return NextResponse.json(stored);
  } catch {
    return NextResponse.json({ error: "Échec de l'enregistrement de l'image." }, { status: 500 });
  }
}
