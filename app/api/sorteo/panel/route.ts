import { NextResponse } from 'next/server';
import { cambiar, claveValida, eliminar, sortear, todos } from '@/lib/sorteo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Panel del local: todo va por POST con la clave, nada queda en la dirección.
export async function POST(request: Request) {
  try {
    const { clave, accion, folio, premio } = await request.json();
    if (!claveValida(clave)) return NextResponse.json({ error: 'Clave incorrecta.' }, { status: 401 });

    const n = Number(folio);
    const texto = String(premio ?? '').replace(/[<>]/g, '').trim().slice(0, 60);

    if (accion === 'descartar') await cambiar(n, { descartado: true });
    else if (accion === 'restaurar') await cambiar(n, { descartado: false });
    else if (accion === 'entregar') await cambiar(n, { entregado: true });
    else if (accion === 'no_entregado') await cambiar(n, { entregado: false });
    else if (accion === 'quitar_premio') await cambiar(n, { premio: '', entregado: false });
    else if (accion === 'eliminar') await eliminar(n);
    else if (accion === 'sortear') {
      if (!texto) return NextResponse.json({ error: 'Escribe qué premio se sortea.' }, { status: 400 });
      const ganador = await sortear(texto);
      if (!ganador) return NextResponse.json({ error: 'Ya no quedan folios sin premio.' }, { status: 400 });
      return NextResponse.json({ ganador, registros: await todos() });
    }

    return NextResponse.json({ registros: await todos() });
  } catch (e) {
    console.error('sorteo panel', e);
    return NextResponse.json({ error: 'Algo falló. Intenta de nuevo.' }, { status: 500 });
  }
}
