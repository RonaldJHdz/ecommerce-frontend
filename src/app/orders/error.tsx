"use client";

import ErrorView from "@/components/ErrorView";

export default function OrdersError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView {...props} title="No pudimos cargar tus compras" />;
}
