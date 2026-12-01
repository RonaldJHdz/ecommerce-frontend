"use client";

import ErrorView from "@/components/ErrorView";

export default function CheckoutError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView {...props} title="Error en el checkout" />;
}
