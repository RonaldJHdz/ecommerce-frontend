"use client";

import ErrorView from "@/components/ErrorView";

export default function ProductsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView {...props} title="No pudimos cargar el catálogo" />;
}
