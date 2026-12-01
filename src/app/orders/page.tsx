import { Suspense } from "react";
import type { Metadata } from "next";
import { getOrders } from "@/lib/data";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Mis compras" };

async function OrdersTable() {
  const orders = await getOrders();
  if (!orders.length) return <p>Aún no tienes compras.</p>;

  return (
    <table>
      <thead>
        <tr><th>Orden</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th></tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>#{o.id}</td>
            <td>{o.created_at ? new Date(o.created_at).toLocaleString("es-SV") : "—"}</td>
            <td>
              {(o.items ?? [])
                .map((i) => `${i.product_name ?? i.name ?? `Producto ${i.product_id}`} × ${i.quantity}`)
                .join(", ") || "—"}
            </td>
            <td>{money(o.total)}</td>
            <td><span className={`badge ${o.status}`}>{o.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function OrdersPage() {
  return (
    <>
      <h1>Mis compras</h1>
      <Suspense fallback={<div className="skeleton" aria-busy="true" />}>
        <OrdersTable />
      </Suspense>
    </>
  );
}
