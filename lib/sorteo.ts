// Guardado del sorteo JP Jeans × Kāla (desfile del 4 de diciembre de 2026).
// Sin base de datos: un archivo por folio en una carpeta FUERA del sitio, para que
// no se borre al desplegar. El folio se aparta creando el archivo con la bandera
// "wx" (falla si ya existe), así dos procesos de Node nunca entregan el mismo.
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

const DIR = process.env.SORTEO_DIR || path.join(os.homedir(), 'sorteo-jp-kala-2026-12');
const CLAVE_SHA256 = 'fc82280d783de2faa67940a089d8938421f4909855569ae97074b5bf961dff01';
const TOPE = 20000;

export type Registro = {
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

export function claveValida(clave: unknown): boolean {
  if (typeof clave !== 'string' || !clave) return false;
  const a = crypto.createHash('sha256').update(clave.trim()).digest();
  const b = Buffer.from(CLAVE_SHA256, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const archivoFolio = (n: number) => path.join(DIR, `f-${String(n).padStart(5, '0')}.json`);
const archivoTel = (tel: string) => path.join(DIR, `tel-${tel}.txt`);

async function preparar() {
  await fs.mkdir(DIR, { recursive: true });
}

async function folios(): Promise<number[]> {
  await preparar();
  const nombres = await fs.readdir(DIR);
  return nombres
    .filter((n) => /^f-\d+\.json$/.test(n))
    .map((n) => parseInt(n.slice(2), 10))
    .sort((a, b) => a - b);
}

export async function leer(folio: number): Promise<Registro | null> {
  try {
    return JSON.parse(await fs.readFile(archivoFolio(folio), 'utf8'));
  } catch {
    return null;
  }
}

export async function todos(): Promise<Registro[]> {
  const lista = await Promise.all((await folios()).map(leer));
  return lista.filter((r): r is Registro => !!r);
}

export async function resumen() {
  const lista = await todos();
  return {
    total: lista.filter((r) => !r.descartado).length,
    ganadores: lista
      .filter((r) => r.premio && !r.descartado)
      .map((r) => ({ folio: r.folio, nombre: r.nombre.split(' ')[0], premio: r.premio as string })),
  };
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Folio que ya tiene ese WhatsApp (espera un momento si otro registro del mismo
// número va a medias y todavía no escribe su folio).
async function folioDeTel(tel: string): Promise<Registro | null> {
  for (let i = 0; i < 40; i++) {
    let texto: string;
    try {
      texto = await fs.readFile(archivoTel(tel), 'utf8');
    } catch {
      return null; // no existe (o se soltó porque el otro registro falló)
    }
    const n = parseInt(texto, 10);
    if (n) return leer(n);
    await esperar(50);
  }
  return null;
}

export async function registrar(datos: Omit<Registro, 'folio' | 'fecha'>): Promise<{ registro: Registro; repetido: boolean }> {
  await preparar();

  // Un folio por número de WhatsApp. El número se aparta PRIMERO (archivo creado
  // con "wx"): si la persona toca dos veces el botón, o dos procesos reciben el
  // mismo número a la vez, solo uno saca folio y el otro recibe ese mismo.
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    try {
      await fs.writeFile(archivoTel(datos.whatsapp), '', { flag: 'wx' });
      break; // apartado: este registro saca el folio
    } catch (e: unknown) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      const previo = await folioDeTel(datos.whatsapp);
      if (previo) return { registro: previo, repetido: true };
      // Quedó apartado sin folio (un registro anterior falló a medias): se suelta y se reintenta.
      await fs.rm(archivoTel(datos.whatsapp), { force: true });
      if (vuelta === 2) throw new Error('ocupado');
    }
  }

  try {
    let n = ((await folios()).pop() || 0) + 1;
    for (let intento = 0; intento < 5000; intento++) {
      if (n > TOPE) throw new Error('lleno');
      const registro: Registro = { ...datos, folio: n, fecha: new Date().toISOString() };
      try {
        await fs.writeFile(archivoFolio(n), JSON.stringify(registro), { flag: 'wx' });
      } catch (e: unknown) {
        if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
        // Otro registro ganó ese número. Con mucha gente a la vez, cada 10 choques
        // se vuelve a mirar cuál es el folio más alto para no ir de uno en uno.
        n = intento % 10 === 9 ? Math.max(n + 1, ((await folios()).pop() || 0) + 1) : n + 1;
        continue;
      }
      await fs.writeFile(archivoTel(datos.whatsapp), String(n));
      return { registro, repetido: false };
    }
    throw new Error('ocupado');
  } catch (e) {
    await fs.rm(archivoTel(datos.whatsapp), { force: true }); // no dejar el número apartado sin folio
    throw e;
  }
}

export async function cambiar(folio: number, cambios: Partial<Pick<Registro, 'descartado' | 'premio' | 'entregado'>>) {
  const registro = await leer(folio);
  if (!registro) return null;
  const nuevo: Registro = { ...registro, ...cambios };
  if (cambios.premio === '') delete nuevo.premio;
  const tmp = archivoFolio(folio) + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(nuevo));
  await fs.rename(tmp, archivoFolio(folio));
  return nuevo;
}

// Borra un registro de prueba. El número de folio no se vuelve a usar si ya hay
// folios más altos (el siguiente siempre es el más alto + 1).
export async function eliminar(folio: number) {
  const registro = await leer(folio);
  if (!registro) return false;
  await fs.rm(archivoFolio(folio), { force: true });
  await fs.rm(archivoTel(registro.whatsapp), { force: true });
  return true;
}

// Saca al azar un folio que participe y todavía no tenga premio.
export async function sortear(premio: string) {
  const candidatos = (await todos()).filter((r) => !r.descartado && !r.premio);
  if (!candidatos.length) return null;
  const elegido = candidatos[crypto.randomInt(candidatos.length)];
  return cambiar(elegido.folio, { premio });
}
