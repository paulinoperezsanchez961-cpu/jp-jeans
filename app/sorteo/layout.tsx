import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sorteo JP Jeans × Kāla',
  description: 'Regístrate, recibe tu folio y gana pantalones, sudaderas y más. Entrega en JP Jeans Central de Autobuses Tlaxcala.',
  openGraph: {
    title: 'Sorteo JP Jeans × Kāla',
    description: 'Regístrate, recibe tu folio y gana pantalones, sudaderas y más.',
    images: ['/fotos-sorteo/portada.jpg'],
  },
};

export default function SorteoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
