"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { createOrderAction, refreshAfterPaymentAction } from "@/actions/orders";
import { cartTotal, useCart } from "@/store/cart";
import { money } from "@/lib/format";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function PaymentForm() {
  const router = useRouter();
  const stripe = useStripe();
  const elements = useElements();
  const { lines, clear } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const items = lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity }));

  function finish(orderId: number) {
    clear();
    router.push(`/checkout/success?order=${orderId}`);
  }

  function payWithCard() {
    setError(null);
    startTransition(async () => {
      if (!stripe || !elements) return setError("Stripe aún no está listo.");
      const card = elements.getElement(CardElement);
      if (!card) return setError("Ingresa los datos de tu tarjeta.");

      // 1) Server Action: crea la orden + PaymentIntent en la API
      const res = await createOrderAction(items);
      if (!res.ok) return setError(res.message);
      if (!res.clientSecret) return setError("La API no devolvió client_secret.");

      // 2) Confirma el pago en Stripe con el client_secret
      const result = await stripe.confirmCardPayment(res.clientSecret, { payment_method: { card } });
      if (result.error) return setError(result.error.message ?? "El pago fue rechazado.");

      await refreshAfterPaymentAction();
      finish(res.orderId);
    });
  }

  function payWithTestMethod(method: "pm_card_visa" | "pm_card_chargeDeclined") {
    setError(null);
    startTransition(async () => {
      const res = await createOrderAction(items, method);
      if (!res.ok) {
        return setError(res.status === 402 ? `Pago rechazado: ${res.message}` : res.message);
      }
      await refreshAfterPaymentAction();
      finish(res.orderId);
    });
  }

  return (
    <div style={{ maxWidth: 440 }}>
      {error ? <div className="alert" role="alert">{error}</div> : null}

      {stripePromise ? (
        <>
          <h2>Pagar con tarjeta</h2>
          <p className="muted">Tarjeta de prueba: 4242 4242 4242 4242, cualquier fecha futura y CVC.</p>
          <CardElement options={{ hidePostalCode: true }} />
          <p>
            <button className="btn" disabled={pending || !stripe} onClick={payWithCard}>
              {pending ? "Procesando…" : "Pagar ahora"}
            </button>
          </p>
        </>
      ) : (
        <p className="muted">Define NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY para habilitar el formulario de tarjeta.</p>
      )}

      <h2>Modo de prueba (método de pago de Stripe vía API)</h2>
      <div className="row" style={{ justifyContent: "flex-start" }}>
        <button className="btn secondary" disabled={pending} onClick={() => payWithTestMethod("pm_card_visa")}>
          Pago exitoso (pm_card_visa)
        </button>
        <button className="btn danger" disabled={pending} onClick={() => payWithTestMethod("pm_card_chargeDeclined")}>
          Pago rechazado
        </button>
      </div>
    </div>
  );
}

export default function CheckoutClient() {
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  if (!lines.length) {
    return (
      <>
        <p>Tu carrito está vacío.</p>
        <Link className="btn" href="/products">Ir al catálogo</Link>
      </>
    );
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        {lines.map((l) => (
          <div key={l.product.id} className="row">
            <span>{l.product.name} × {l.quantity}</span>
            <span>{money(Number(l.product.price) * l.quantity)}</span>
          </div>
        ))}
        <hr />
        <div className="row"><strong>Total estimado</strong><strong>{money(cartTotal(lines))}</strong></div>
        <p className="muted">El total final lo calcula el servidor con los precios actuales.</p>
      </div>
      <Elements stripe={stripePromise}>
        <PaymentForm />
      </Elements>
    </>
  );
}
