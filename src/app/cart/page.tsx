"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartTotal, useCart } from "@/store/cart";
import { money } from "@/lib/format";

export default function CartPage() {
  const { lines, remove, setQuantity, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <h1>Carrito</h1>;
  if (!lines.length) {
    return (
      <>
        <h1>Carrito</h1>
        <p>Tu carrito está vacío.</p>
        <Link className="btn" href="/products">Ir al catálogo</Link>
      </>
    );
  }

  return (
    <>
      <h1>Carrito</h1>
      <table>
        <thead>
          <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th /></tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.product.id}>
              <td>{l.product.name}</td>
              <td>{money(l.product.price)}</td>
              <td>
                <input
                  type="number"
                  min={1}
                  max={Math.max(l.product.stock, 1)}
                  value={l.quantity}
                  aria-label={`Cantidad de ${l.product.name}`}
                  onChange={(e) => setQuantity(l.product.id, Math.min(Number(e.target.value) || 1, Math.max(l.product.stock, 1)))}
                  style={{ width: 70 }}
                />
              </td>
              <td>{money(Number(l.product.price) * l.quantity)}</td>
              <td><button className="btn danger" onClick={() => remove(l.product.id)}>Quitar</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn secondary" onClick={clear}>Vaciar carrito</button>
        <div>
          <strong>Total: {money(cartTotal(lines))}</strong>{" "}
          <Link className="btn" href="/checkout">Ir a pagar</Link>
        </div>
      </div>
    </>
  );
}
