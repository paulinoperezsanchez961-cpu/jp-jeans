'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CartSidebar from '@/components/CartSidebar';

// El menú y el carrito de la tienda no salen en /sorteo: esa ruta va aparte,
// sin enlaces a la tienda mientras no esté terminada.
export default function MarcoTienda() {
  const ruta = usePathname();
  if (ruta?.startsWith('/sorteo')) return null;
  return (
    <>
      <Navbar />
      <CartSidebar />
    </>
  );
}
