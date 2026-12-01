import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { money } from "@/lib/format";
import { getProductImage } from "@/lib/image";
import AddToCartButton from "./AddToCartButton";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const img = getProductImage(product);
  return (
    <article className="card">
      <Link href={`/products/${product.id}`}>
        <Image
          src={img.src}
          alt={product.name}
          width={400}
          height={320}
          sizes="(max-width: 600px) 100vw, 220px"
          priority={priority}
          unoptimized={img.placeholder}
        />
        <h3 style={{ margin: "8px 0 4px" }}>{product.name}</h3>
      </Link>
      <div className="row">
        <span className="price">{money(product.price)}</span>
        <span className="muted">Stock: {product.stock}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
