"use client";

import { useState } from "react";
import { useCart } from "@/store/cart";
import type { Product } from "@/lib/types";

export default function AddToCartButton({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const out = product.stock <= 0;

  return (
    <button
      className="btn"
      disabled={out}
      onClick={() => {
        add({
          id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image_url: product.image_url ?? product.image ?? null,
        });
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
    >
      {out ? "Sin stock" : added ? "Agregado ✓" : "Agregar al carrito"}
    </button>
  );
}
