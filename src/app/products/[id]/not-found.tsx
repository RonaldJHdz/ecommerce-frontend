import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Producto no encontrado</h1>
      <Link href="/products">Volver al catálogo</Link>
    </>
  );
}
