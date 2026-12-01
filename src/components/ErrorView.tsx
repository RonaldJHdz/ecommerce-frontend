"use client";

import { useEffect } from "react";

export default function ErrorView({
  error,
  reset,
  title = "Algo salió mal",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="alert" role="alert">
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <p>{error.message || "Ocurrió un error inesperado."}</p>
      <button className="btn" onClick={() => reset()}>
        Reintentar
      </button>
    </div>
  );
}
