import { NextResponse } from 'next/server';
import { registrar, resumen } from '@/lib/sorteo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limpio = (v: unknown, max: number) =>
  String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const usuario = (v: unknown) =>
  limpio(v, 60)
    .replace(/^https?:\/\/(www\.)?(instagram|tiktok)\.com\//i, '')
    .replace(/[/?].*$/, '')
    .replace(/^@+/, '')
    .replace(/[^A-Za-z0-9._]/g, '')
    .slice(0, 30);

// Contador público y ganadores (solo folio, primer nombre y premio).
export async function GET() {
  try {
    return NextResponse.json(await resumen(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ total: 0, ganadores: [] });
  }
}

export async function POST(request: Request) {
  try {
    const cuerpo = await request.json();

    // Campo trampa: las personas no lo ven; los robots lo llenan.
    if (cuerpo.sitio) return NextResponse.json({ error: 'No se pudo registrar.' }, { status: 400 });

    const nombre = limpio(cuerpo.nombre, 60);
    const whatsapp = String(cuerpo.whatsapp ?? '').replace(/\D/g, '').slice(-10);
    const instagram = usuario(cuerpo.instagram);
    const tiktok = usuario(cuerpo.tiktok);

    if (nombre.length < 3) return NextResponse.json({ error: 'Escribe tu nombre completo.' }, { status: 400 });
    if (whatsapp.length !== 10) return NextResponse.json({ error: 'Tu WhatsApp debe tener 10 dígitos.' }, { status: 400 });
    if (!instagram) return NextResponse.json({ error: 'Escribe tu usuario de Instagram.' }, { status: 400 });
    if (!tiktok) return NextResponse.json({ error: 'Escribe tu usuario de TikTok.' }, { status: 400 });
    if (!cuerpo.acepto) return NextResponse.json({ error: 'Acepta las bases para participar.' }, { status: 400 });

    const { registro, repetido } = await registrar({ nombre, whatsapp, instagram, tiktok });
    return NextResponse.json({ folio: registro.folio, nombre: registro.nombre, repetido });
  } catch (e) {
    console.error('sorteo: no se pudo registrar', e);
    return NextResponse.json({ error: 'No se pudo registrar. Intenta de nuevo en un momento.' }, { status: 500 });
  }
}
