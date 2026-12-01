"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Refresca la ruta unas veces mientras la orden espera el webhook de Stripe. */
export default function AutoRefresh({ active, intervalMs = 2000, maxTries = 6 }: { active: boolean; intervalMs?: number; maxTries?: number }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      router.refresh();
      if (tries >= maxTries) clearInterval(id);
    }, intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs, maxTries, router]);

  return null;
}
