"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api";
import type { Order } from "@/lib/types";

export interface CheckoutItemInput {
  product_id: number;
  quantity: number;
}

export type CreateOrderResult =
  | { ok: true; orderId: number; clientSecret: string | null; status: string }
  | { ok: false; message: string; status?: number };

function extractSecret(order: Order & { payment?: { client_secret?: string } }): string | null {
  return order.client_secret ?? order.payment?.client_secret ?? null;
}

/**
 * Crea la orden en la API (POST /api/orders). La API calcula totales y devuelve
 * el client_secret del PaymentIntent de Stripe.
 * Si se envía `testPaymentMethod` (p. ej. pm_card_visa) la API intenta cobrar directamente.
 */
export async function createOrderAction(
  items: CheckoutItemInput[],
  testPaymentMethod?: string,
): Promise<CreateOrderResult> {
  if (!items.length) return { ok: false, message: "El carrito está vacío." };

  const body: Record<string, unknown> = { items };
  if (testPaymentMethod) body.payment_method = testPaymentMethod;

  try {
    const order = await apiFetch<Order>("/api/orders", { method: "POST", body, auth: true });
    revalidatePath("/orders");
    revalidateTag("products", "max");
    revalidatePath("/products");
    return { ok: true, orderId: order.id, clientSecret: extractSecret(order), status: order.status };
  } catch (e) {
    if (e instanceof ApiError) {
      const first = e.errors ? Object.values(e.errors)[0]?.[0] : undefined;
      return { ok: false, message: first ?? e.message, status: e.status };
    }
    return { ok: false, message: "No se pudo crear la orden." };
  }
}

/** Se llama tras confirmar el pago para refrescar historial y stock. */
export async function refreshAfterPaymentAction(): Promise<void> {
  revalidatePath("/orders");
  revalidatePath("/products");
  revalidateTag("products", "max");
}
