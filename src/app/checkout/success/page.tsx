import Link from "next/link";
import type { Metadata } from "next";
import { getOrder } from "@/lib/data";
import { money } from "@/lib/format";
import AutoRefresh from "@/components/AutoRefresh";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Compra confirmada" };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: orderId } = await searchParams;

  let order: Order | null = null;
  if (orderId) {
    try {
      order = await getOrder(orderId);
    } catch {
      order = null;
    }
  }

  return (
    <>
      <AutoRefresh active={order?.status === "pending"} />
      <h1 className="success">¡Gracias por tu compra!</h1>
      {order ? (
        <div className="card" style={{ maxWidth: 480 }}>
          <p>Orden <strong>#{order.id}</strong></p>
          <p>Total: <strong>{money(order.total)}</strong></p>
          <p>Estado: <span className={`badge ${order.status}`}>{order.status}</span></p>
          {order.status === "pending" ? (
            <p className="muted">El pago está siendo confirmado por Stripe; el estado se actualizará en tu historial.</p>
          ) : null}
        </div>
      ) : (
        <p>Tu pago fue procesado. Revisa el estado en tu historial.</p>
      )}
      <p style={{ marginTop: 16 }}>
        <Link className="btn" href="/orders">Ver mis compras</Link>{" "}
        <Link className="btn secondary" href="/products">Seguir comprando</Link>
      </p>
    </>
  );
}
