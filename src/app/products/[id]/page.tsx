import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct } from "@/lib/data";
import { ApiError } from "@/lib/api";
import { money } from "@/lib/format";
import { getProductImage } from "@/lib/image";
import AddToCartButton from "@/components/AddToCartButton";
import type { Product } from "@/lib/types";

async function load(id: string): Promise<Product> {
  try {
    return await getProduct(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const p = await getProduct(id);
    const img = p.image_url ?? p.image ?? undefined;
    return {
      title: p.name,
      description: p.description ?? `Compra ${p.name}`,
      openGraph: { title: p.name, description: p.description ?? undefined, images: img ? [img] : undefined },
    };
  } catch {
    return { title: "Producto" };
  }
}

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await load(id);
  const img = getProductImage(product);

  return (
    <>
      <p><Link href="/products">← Volver al catálogo</Link></p>
      <div className="card" style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        <Image
          src={img.src}
          alt={product.name}
          width={600}
          height={480}
          priority
          unoptimized={img.placeholder}
          style={{ width: "100%", height: "auto" }}
        />
        <div>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <p className="price" style={{ fontSize: "1.5rem" }}>{money(product.price)}</p>
          <p className="muted">Disponibles: {product.stock}</p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </>
  );
}
