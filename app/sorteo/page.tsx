'use client';

import { useEffect, useState } from 'react';

// ── Datos de la dinámica (cambiar aquí) ─────────────────────────────────────
const CUENTAS = [
  { marca: 'JP Jeans', instagram: 'jpvipjeans', tiktok: 'jpvipjeans' },
  { marca: 'Kāla', instagram: 'kalastudiotx', tiktok: 'kla44722' },
];
const MAPA = 'https://maps.app.goo.gl/n48XJNJ2Vg8ZFZiR6';
const LOCAL = 'JP Jeans · Central de Autobuses Tlaxcala';
const FECHA = 'viernes 11 de diciembre';
const PREMIOS = [
  { cantidad: '5', nombre: 'Pantalones', nota: 'Tú eliges el tuyo en el local' },
  { cantidad: '3', nombre: 'Sudaderas', nota: 'De la colección nueva' },
  { cantidad: '+', nombre: 'Bolsas, gorras y playeras', nota: 'Más regalos sorpresa' },
];
const FOTOS = ['21', '25', '02', '23', '16', '11', '08', '24', '03', '04', '15', '07', '26', '09', '06', '05', '10', '13', '01', '12', '14', '17'];
const GUARDADO = 'sorteo-jp-kala-folio';
// La portada alterna sola entre estas fotos.
const PORTADAS = [
  { src: '/fotos-sorteo/portada.jpg', alt: 'Local de JP Jeans' },
  { src: '/fotos-sorteo/portada-kala.jpg', alt: 'Sudadera Kāla' },
];

type Folio = { folio: number; nombre: string };
type Ganador = { folio: number; nombre: string; premio: string };

const folioTexto = (n: number) => String(n).padStart(4, '0');

export default function SorteoPage() {
  const [total, setTotal] = useState<number | null>(null);
  const [ganadores, setGanadores] = useState<Ganador[]>([]);
  const [mio, setMio] = useState<Folio | null>(null);
  const [datos, setDatos] = useState({ nombre: '', whatsapp: '', instagram: '', tiktok: '', sitio: '' });
  const [acepto, setAcepto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [portada, setPortada] = useState(0);

  useEffect(() => {
    const reloj = setInterval(() => setPortada((n) => (n + 1) % PORTADAS.length), 4000);
    return () => clearInterval(reloj);
  }, []);

  const cargar = () =>
    fetch('/api/sorteo', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setTotal(d.total ?? 0);
        setGanadores(d.ganadores ?? []);
      })
      .catch(() => {});

  useEffect(() => {
    try {
      const previo = localStorage.getItem(GUARDADO);
      if (previo) setMio(JSON.parse(previo));
    } catch {}
    cargar();
    const reloj = setInterval(cargar, 20000);
    return () => clearInterval(reloj);
  }, []);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const r = await fetch('/api/sorteo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...datos, acepto }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'No se pudo registrar.');
      const nuevo = { folio: d.folio, nombre: d.nombre };
      setMio(nuevo);
      try {
        localStorage.setItem(GUARDADO, JSON.stringify(nuevo));
      } catch {}
      cargar();
      document.getElementById('folio')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar.');
    } finally {
      setEnviando(false);
    }
  };

  const campo =
    'w-full bg-white/5 border border-white/20 px-4 py-3.5 text-base text-white placeholder-white/35 outline-none focus:border-white transition-colors';
  const yoGane = mio ? ganadores.find((g) => g.folio === mio.folio) : undefined;

  return (
    <div className="bg-black text-white">
      {/* PORTADA: la foto del local en grande; en PC, texto a la izquierda y foto a la derecha */}
      <section className="relative md:grid md:grid-cols-2 md:min-h-screen">
        <div className="relative md:order-2">
          <div className="relative w-full h-[78svh] md:h-screen overflow-hidden bg-black">
            {PORTADAS.map((f, i) => (
              <img
                key={f.src}
                src={f.src}
                alt={f.alt}
                aria-hidden={i !== portada}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-1000 ${i === portada ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent md:hidden" />
        </div>

        <div className="relative w-full px-5 pb-12 -mt-16 md:mt-0 md:order-1 md:flex md:flex-col md:justify-center md:px-12 lg:px-20 md:py-16">
          <div className="flex items-center gap-4 mb-6">
            <img src="/fotos-sorteo/logo-jp.png" alt="JP Jeans V.I.P." className="h-16 md:h-20 w-auto" />
            <span className="text-2xl font-light text-white/70">×</span>
            <span className="flex flex-col items-center" role="img" aria-label="Kāla">
              <img src="/fotos-sorteo/logo-kala.png" alt="" className="h-10 md:h-12 w-auto" />
              <span aria-hidden="true" className="mt-1 pl-[0.45em] text-[13px] md:text-[15px] font-semibold tracking-[0.45em] leading-none">
                K<span className="text-red-600">Ā</span>LA
              </span>
            </span>
          </div>
          <p className="text-[12px] tracking-[0.35em] uppercase text-white/75 mb-3">Dinámica del desfile</p>
          <h1 className="text-[15vw] leading-[0.9] md:text-7xl lg:text-8xl font-black uppercase tracking-tight">
            Gana tu
            <br />
            outfit
          </h1>
          <p className="mt-5 max-w-md text-base md:text-lg text-white/85">
            Sorteamos 5 pantalones, 3 sudaderas y más regalos. Síguenos, regístrate y recibe tu folio. El sorteo es el {FECHA}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            {mio ? (
              <a
                href="#folio"
                className="bg-white text-black px-8 py-4 text-sm font-bold tracking-[0.2em] uppercase hover:bg-white/85 transition-colors"
              >
                Ver mi folio
              </a>
            ) : (
              <p className="text-xs tracking-[0.3em] uppercase text-white/70">Desliza y mira lo que puedes ganar ↓</p>
            )}
            {total !== null && total > 0 && (
              <p className="text-sm text-white/80">
                <span className="text-2xl font-black tabular-nums text-white">{total}</span> personas ya participan
              </p>
            )}
          </div>
        </div>
      </section>

      {/* GANADORES (aparece cuando ya se sorteó) */}
      {ganadores.length > 0 && (
        <section className="border-y border-white/15 bg-white text-black">
          <div className="max-w-[1100px] mx-auto px-5 py-12">
            <p className="text-[12px] tracking-[0.35em] uppercase text-black/60 mb-2">Ya hay ganadores</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Folios ganadores</h2>
            {yoGane && (
              <p className="mb-6 bg-black text-white px-5 py-4 text-lg font-bold">
                ¡Ganaste! Tu folio {folioTexto(yoGane.folio)} se llevó: {yoGane.premio}. Recógelo en el local.
              </p>
            )}
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {ganadores.map((g) => (
                <li key={g.folio} className="border border-black/20 px-4 py-3 flex items-center gap-4">
                  <span className="text-3xl font-black tabular-nums">{folioTexto(g.folio)}</span>
                  <span className="text-sm leading-tight">
                    <span className="block font-bold">{g.nombre}</span>
                    <span className="text-black/65">{g.premio}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-black/65">
              Recoge tu premio en {LOCAL} con tu folio y una identificación.
            </p>
          </div>
        </section>
      )}

      {/* PREMIOS */}
      <section className="max-w-[1100px] mx-auto px-5 py-16 md:py-24">
        <p className="text-[12px] tracking-[0.35em] uppercase text-white/60 mb-2">Lo que regalamos</p>
        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-8">Premios</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/15 border border-white/15">
          {PREMIOS.map((p) => (
            <div key={p.nombre} className="bg-black p-7">
              <p className="text-7xl font-black leading-none">{p.cantidad}</p>
              <p className="mt-3 text-xl font-bold uppercase tracking-wide">{p.nombre}</p>
              <p className="mt-1 text-sm text-white/60">{p.nota}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOTOS */}
      <section className="pb-16 md:pb-24">
        <div className="flex gap-3 overflow-x-auto hide-scrollbar px-5 snap-x snap-mandatory">
          {FOTOS.map((f) => (
            <img
              key={f}
              src={`/fotos-sorteo/${f}.jpg`}
              alt="JP Jeans"
              loading="lazy"
              className="h-[62vh] max-h-[560px] w-auto shrink-0 object-cover snap-center"
            />
          ))}
        </div>
        <p className="px-5 mt-3 text-xs tracking-[0.25em] uppercase text-white/45">Desliza para ver más →</p>
      </section>

      {/* PASOS */}
      <section className="bg-white text-black">
        <div className="max-w-[1100px] mx-auto px-5 py-16 md:py-24">
          <p className="text-[12px] tracking-[0.35em] uppercase text-black/60 mb-2">Cómo participar</p>
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-10">2 pasos</h2>

          <ol className="space-y-10">
            <li className="grid md:grid-cols-[80px_1fr] gap-3">
              <span className="text-6xl font-black leading-none">1</span>
              <div>
                <h3 className="text-xl font-bold uppercase">Síguenos en Instagram y TikTok</h3>
                <p className="text-black/65 mt-1 mb-4">A JP Jeans y a Kāla. Toca cada botón y dale seguir.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CUENTAS.map((c) => (
                    <div key={c.marca} className="border border-black/20 p-4">
                      <p className="font-bold">{c.marca}</p>
                      <p className="text-sm text-black/60 mb-3">
                        {c.instagram === c.tiktok ? `@${c.instagram}` : `Instagram @${c.instagram} · TikTok @${c.tiktok}`}
                      </p>
                      <div className="flex gap-2">
                        <a
                          href={`https://www.instagram.com/${c.instagram}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center bg-black text-white py-3 text-xs font-bold tracking-widest uppercase"
                        >
                          Instagram
                        </a>
                        <a
                          href={`https://www.tiktok.com/@${c.tiktok}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center border border-black py-3 text-xs font-bold tracking-widest uppercase"
                        >
                          TikTok
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </li>
            <li className="grid md:grid-cols-[80px_1fr] gap-3">
              <span className="text-6xl font-black leading-none">2</span>
              <div>
                <h3 className="text-xl font-bold uppercase">Regístrate y recibe tu folio</h3>
                <p className="text-black/65 mt-1">Al final de esta página. Con ese número entras al sorteo.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* ENTREGA */}
      <section className="border-t border-white/15">
        <div className="max-w-[1100px] mx-auto px-5 py-16 md:py-20 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-[12px] tracking-[0.35em] uppercase text-white/60 mb-2">Entrega de premios</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">En nuestro local</h2>
            <p className="mt-4 text-white/80 text-lg">{LOCAL}</p>
            <p className="mt-2 text-white/60">
              El sorteo es el {FECHA}. Anunciamos los folios ganadores en TikTok e Instagram y en esta página. Si ganas, ven al local con tu folio y una identificación.
            </p>
            <a href={MAPA} target="_blank" rel="noopener noreferrer"
              className="inline-block mt-6 border border-white px-8 py-4 text-sm font-bold tracking-[0.2em] uppercase hover:bg-white hover:text-black transition-colors">
              Cómo llegar
            </a>
          </div>
          <img src="/fotos-sorteo/04.jpg" alt="Bolsa JP Jeans V.I.P." loading="lazy" className="w-full max-h-[520px] object-cover" />
        </div>
      </section>

      {/* REGISTRO / FOLIO */}
      <section id="registro" className="border-t border-white/15 scroll-mt-20">
        <div className="max-w-[640px] mx-auto px-5 py-16 md:py-24">
        {mio ? (
          <div id="folio" className="border border-white text-center px-6 py-10 scroll-mt-24">
            <p className="text-[12px] tracking-[0.35em] uppercase text-white/60">Tu folio</p>
            <p className="text-[26vw] sm:text-9xl font-black leading-none tabular-nums my-3">{folioTexto(mio.folio)}</p>
            <p className="text-lg font-bold">{mio.nombre}</p>
            <p className="mt-4 text-white/75">
              Toma captura de esta pantalla. Si tu folio sale ganador, lo enseñas en el local para recoger tu premio.
            </p>
            <p className="mt-2 text-sm text-white/55">
              El sorteo es el {FECHA}. Sigue a las dos marcas hasta ese día para que tu folio participe.
            </p>
            <button
              onClick={() => {
                setMio(null);
                try {
                  localStorage.removeItem(GUARDADO);
                } catch {}
              }}
              className="mt-6 text-xs tracking-widest uppercase text-white/50 underline underline-offset-4"
            >
              No soy yo, registrar a otra persona
            </button>
          </div>
        ) : (
          <>
            <p className="text-[12px] tracking-[0.35em] uppercase text-white/60 mb-2">Paso 2</p>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-8">Quiero mi folio</h2>
            <form onSubmit={enviar} className="space-y-4">
              <div>
                <label htmlFor="nombre" className="block text-sm mb-1.5 text-white/75">Nombre completo</label>
                <input id="nombre" required minLength={3} maxLength={60} autoComplete="name" className={campo}
                  value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} />
              </div>
              <div>
                <label htmlFor="whatsapp" className="block text-sm mb-1.5 text-white/75">WhatsApp (10 dígitos)</label>
                <input id="whatsapp" required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} className={campo}
                  placeholder="246 000 0000"
                  value={datos.whatsapp} onChange={(e) => setDatos({ ...datos, whatsapp: e.target.value })} />
              </div>
              <div>
                <label htmlFor="instagram" className="block text-sm mb-1.5 text-white/75">Tu usuario de Instagram</label>
                <input id="instagram" required maxLength={60} autoCapitalize="none" autoCorrect="off" spellCheck={false} className={campo}
                  placeholder="@tuusuario"
                  value={datos.instagram} onChange={(e) => setDatos({ ...datos, instagram: e.target.value })} />
              </div>
              <div>
                <label htmlFor="tiktok" className="block text-sm mb-1.5 text-white/75">Tu usuario de TikTok</label>
                <input id="tiktok" required maxLength={60} autoCapitalize="none" autoCorrect="off" spellCheck={false} className={campo}
                  placeholder="@tuusuario"
                  value={datos.tiktok} onChange={(e) => setDatos({ ...datos, tiktok: e.target.value })} />
              </div>
              {/* Campo trampa para robots: oculto a las personas */}
              <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"
                value={datos.sitio} onChange={(e) => setDatos({ ...datos, sitio: e.target.value })} />

              <label className="flex items-start gap-3 text-sm text-white/75 pt-1">
                <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-white" />
                <span>Ya sigo a JP Jeans y a Kāla, y acepto las bases y el aviso de privacidad de abajo.</span>
              </label>

              {error && <p role="alert" className="border border-red-400 text-red-300 px-4 py-3 text-sm">{error}</p>}

              <button type="submit" disabled={enviando || !acepto}
                className="w-full bg-white text-black py-4 text-sm font-bold tracking-[0.2em] uppercase disabled:opacity-40 transition-opacity">
                {enviando ? 'Registrando…' : 'Obtener mi folio'}
              </button>
            </form>
          </>
        )}
        </div>
      </section>

      {/* BASES */}
      <section className="border-t border-white/15">
        <div className="max-w-[760px] mx-auto px-5 py-12 text-sm text-white/60 space-y-3">
          <h2 className="text-white font-bold uppercase tracking-widest text-xs">Bases</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Participa quien siga a JP Jeans y a Kāla en Instagram y TikTok y obtenga su folio. Un folio y un premio por persona.</li>
            <li>El sorteo se hace el {FECHA} de 2026.</li>
            <li>Al sortear revisamos que el ganador siga a las dos marcas; si no, se sortea de nuevo.</li>
            <li>Los premios se entregan únicamente en {LOCAL}, presentando el folio y una identificación. No hay envíos ni cambio por dinero.</li>
            <li>Los pantalones se eligen en el local según las tallas y modelos disponibles.</li>
            <li>Esta dinámica no está patrocinada, avalada ni administrada por Instagram ni por TikTok.</li>
          </ul>
          <h2 className="text-white font-bold uppercase tracking-widest text-xs pt-4">Aviso de privacidad</h2>
          <p>
            JP Jeans usa tu nombre, WhatsApp y usuarios de redes solo para verificar tu participación en esta dinámica y avisarte si ganas. No se comparten con terceros. Si ganas, publicamos tu folio y tu primer nombre.
          </p>
        </div>
      </section>
    </div>
  );
}
