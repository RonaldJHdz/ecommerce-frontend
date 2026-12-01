import type { Product } from "./types";

export interface ProductImage {
  src: string;
  /** true cuando es la imagen de respaldo generada localmente */
  placeholder: boolean;
}

/** Usa la imagen de la API si existe; si no, un SVG de respaldo generado en /placeholder. */
export function getProductImage(product: Pick<Product, "id" | "name" | "image_url" | "image">): ProductImage {
  const remote = product.image_url ?? product.image ?? null;
  if (remote) return { src: remote, placeholder: false };
  return { src: `/placeholder/${product.id}?n=${encodeURIComponent(product.name)}`, placeholder: true };
}
