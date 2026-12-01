"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartCount, useCart } from "@/store/cart";

export default function CartLink() {
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <Link href="/cart">Carrito ({mounted ? cartCount(lines) : 0})</Link>;
}
