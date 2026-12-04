'use client';

import { useEffect, useMemo, useState } from 'react';

type Registro = {
  folio: number;
  nombre: string;
  whatsapp: string;
  instagram: string;
  tiktok: string;
  fecha: string;
  descartado?: boolean;
  premio?: string;
  entregado?: boolean;
};

const PREMIOS = ['Pantalón', 'Sudadera', 'Bolsa', 'Gorra', 'Playera'];
const folioTexto = (n: number) => String(n).padStart(4, '0');

export default function PanelSorteo() {
  const [clave, setClave] = useState('');
  const [dentro, setDentro] = useState(false);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [error, setError] = useState('');
  const [buscar, setBuscar] = useState('');
  const [premio, setPremio] = useState(PREMIOS[0]);
  const [ultimo, setUltimo] = useState<Registro | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const pedir = async (cuerpo: Record<string, unknown>, claveUsada = clave) => {
    setOcupado(true);
    setError('');
    try {
      const r = await fetch('/api/sorteo/panel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: claveUsada, ...cuerpo }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || 'Algo falló.');
        if (r.status === 401) setDentro(false);
        return null;
      }
      setRegistros(d.registros || []);
      return d;
    } catch {
      setError('Sin conexión. Intenta de nuevo.');
      return null;
    } finally {
      setOcupado(false);
    }
  };

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await pedir({ accion: 'lista' })) setDentro(true);
  };

  // Mientras el panel está abierto, la lista se refresca sola.
  useEffect(() => {
    if (!dentro) return;
    const reloj = setInterval(() => pedir({ accion: 'lista' }), 15000);
    return () => clearInterval(reloj);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dentro, clave]);

  const sortear = async () => {
    const d = await pedir({ accion: 'sortear', premio });
    if (d?.ganador) setUltimo(d.ganador);
  };

  const participan = registros.filter((r) => !r.descartado);
  const ganadores = registros.filter((r) => r.premio && !r.descartado);
  const visibles = useMemo(() => {
    const q = buscar.trim().toLowerCase().replace(/^@/, '');
    const lista = [...registros].sort((a, b) => b.folio - a.folio);
    if (!q) return lista;
    return lista.filter(
      (r) =>
        String(r.folio) === q.replace(/^0+/, '') ||
        r.nombre.toLowerCase().includes(q) ||
        r.whatsapp.includes(q) ||
        r.instagram.toLowerCase().includes(q) ||
        r.tiktok.toLowerCase().includes(q)
    );
  }, [registros, buscar]);

  const descargar = () => {
    const filas = [
      ['Folio', 'Nombre', 'WhatsApp', 'Instagram', 'TikTok', 'Fecha', 'Participa', 'Premio', 'Entregado'],
      ...registros.map((r) => [
        folioTexto(r.folio), r.nombre, r.whatsapp, '@' + r.instagram, '@' + r.tiktok,
        new Date(r.fecha).toLocaleString('es-MX'), r.descartado ? 'No' : 'Sí', r.premio || '', r.entregado ? 'Sí' : '',
      ]),
    ];
    const csv = '﻿' + filas.map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'sorteo-jp-kala.csv';
    a.click();
  };

  const boton = 'px-3 py-2 text-xs font-bold uppercase tracking-wider border border-white/30 hover:bg-white hover:text-black transition-colors disabled:opacity-40';

  if (!dentro) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 pt-20">
        <form onSubmit={entrar} className="w-full max-w-sm space-y-4">
          <h1 className="text-3xl font-black uppercase">Panel del sorteo</h1>
          <label htmlFor="clave" className="block text-sm text-white/70">Clave del panel</label>
          <input id="clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)}
            className="w-full bg-white/5 border border-white/20 px-4 py-3.5 text-base outline-none focus:border-white" />
          {error && <p role="alert" className="text-red-300 text-sm">{error}</p>}
          <button disabled={ocupado || !clave} className="w-full bg-white text-black py-4 text-sm font-bold tracking-[0.2em] uppercase disabled:opacity-40">
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 pt-24 pb-20">
      <h1 className="text-3xl md:text-4xl font-black uppercase mb-6">Sorteo JP Jeans × Kāla</h1>

      {/* CONTADOR */}
      <div className="grid grid-cols-3 gap-px bg-white/15 border border-white/15 mb-6">
        {[
          ['Participan', participan.length],
          ['Descartados', registros.length - participan.length],
          ['Ganadores', ganadores.length],
        ].map(([t, n]) => (
          <div key={t} className="bg-black p-4">
            <p className="text-4xl md:text-6xl font-black tabular-nums leading-none">{n}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-white/60">{t}</p>
          </div>
        ))}
      </div>

      {/* SORTEAR */}
      <div className="border border-white/25 p-4 mb-6">
        <p className="text-xs uppercase tracking-widest text-white/60 mb-3">Sacar un ganador al azar</p>
        <div className="flex flex-wrap gap-2 items-center">
          <input value={premio} onChange={(e) => setPremio(e.target.value)} list="premios" aria-label="Premio"
            className="flex-1 min-w-[160px] bg-white/5 border border-white/20 px-4 py-3 text-base outline-none focus:border-white" />
          <datalist id="premios">{PREMIOS.map((p) => <option key={p} value={p} />)}</datalist>
          <button onClick={sortear} disabled={ocupado || !premio.trim()} className="bg-white text-black px-6 py-3 text-sm font-bold tracking-[0.2em] uppercase disabled:opacity-40">
            Sortear
          </button>
        </div>
        {ultimo && (
          <div className="mt-4 bg-white text-black p-5 text-center">
            <p className="text-xs uppercase tracking-widest text-black/60">Ganó {ultimo.premio}</p>
            <p className="text-7xl md:text-8xl font-black tabular-nums leading-none my-2">{folioTexto(ultimo.folio)}</p>
            <p className="text-xl font-bold">{ultimo.nombre}</p>
            <p className="text-sm text-black/65">IG @{ultimo.instagram} · TikTok @{ultimo.tiktok} · {ultimo.whatsapp}</p>
          </div>
        )}
        <p className="mt-3 text-xs text-white/50">Solo entran los folios que participan y que todavía no tienen premio. Al salir un ganador, abre sus perfiles para comprobar que sigue a las dos marcas; si no, descártalo y sortea de nuevo.</p>
      </div>

      {error && <p role="alert" className="border border-red-400 text-red-300 px-4 py-3 text-sm mb-4">{error}</p>}

      {/* LISTA */}
      <div className="flex flex-wrap gap-2 mb-3">
        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar folio, nombre, usuario o teléfono" aria-label="Buscar"
          className="flex-1 min-w-[220px] bg-white/5 border border-white/20 px-4 py-3 text-base outline-none focus:border-white" />
        <button onClick={() => pedir({ accion: 'lista' })} disabled={ocupado} className={boton}>Actualizar</button>
        <button onClick={descargar} className={boton}>Descargar lista</button>
      </div>

      <ul className="space-y-2">
        {visibles.map((r) => (
          <li key={r.folio} className={`border p-3 ${r.premio ? 'border-white bg-white/10' : 'border-white/15'} ${r.descartado ? 'opacity-45' : ''}`}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-3xl font-black tabular-nums w-[88px]">{folioTexto(r.folio)}</span>
              <div className="flex-1 min-w-[200px]">
                <p className="font-bold">
                  {r.nombre}
                  {r.premio && <span className="ml-2 bg-white text-black px-2 py-0.5 text-xs uppercase">{r.premio}{r.entregado ? ' · entregado' : ''}</span>}
                  {r.descartado && <span className="ml-2 border border-white/40 px-2 py-0.5 text-xs uppercase">descartado</span>}
                </p>
                <p className="text-sm text-white/70">
                  <a className="underline underline-offset-2" target="_blank" rel="noopener noreferrer" href={`https://www.instagram.com/${r.instagram}/`}>IG @{r.instagram}</a>
                  {' · '}
                  <a className="underline underline-offset-2" target="_blank" rel="noopener noreferrer" href={`https://www.tiktok.com/@${r.tiktok}`}>TikTok @{r.tiktok}</a>
                  {' · '}
                  <a className="underline underline-offset-2" target="_blank" rel="noopener noreferrer" href={`https://wa.me/52${r.whatsapp}`}>{r.whatsapp}</a>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {r.premio && (
                  <>
                    <button disabled={ocupado} className={boton} onClick={() => pedir({ accion: r.entregado ? 'no_entregado' : 'entregar', folio: r.folio })}>
                      {r.entregado ? 'No entregado' : 'Entregado'}
                    </button>
                    <button disabled={ocupado} className={boton} onClick={() => confirm(`¿Quitar el premio al folio ${folioTexto(r.folio)}?`) && pedir({ accion: 'quitar_premio', folio: r.folio })}>
                      Quitar premio
                    </button>
                  </>
                )}
                <button disabled={ocupado} className={boton} onClick={() => pedir({ accion: r.descartado ? 'restaurar' : 'descartar', folio: r.folio })}>
                  {r.descartado ? 'Restaurar' : 'Descartar'}
                </button>
                <button disabled={ocupado} className={boton} onClick={() => confirm(`¿Borrar para siempre el folio ${folioTexto(r.folio)} (${r.nombre})?`) && pedir({ accion: 'eliminar', folio: r.folio })}>
                  Borrar
                </button>
              </div>
            </div>
          </li>
        ))}
        {!visibles.length && <li className="text-white/50 py-8 text-center">{registros.length ? 'Nadie coincide con la búsqueda.' : 'Todavía no hay registros.'}</li>}
      </ul>
    </div>
  );
}
