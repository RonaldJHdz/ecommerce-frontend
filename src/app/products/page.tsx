import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explora todos los productos disponibles.",
};

async function ProductList({ page, search }: { page: number; search: string }) {
  const { items, meta } = await getProducts(page, search);
  const q = (p: number) => `/products?page=${p}${search ? `&search=${encodeURIComponent(search)}` : ""}`;

  if (!items.length) return <p>No se encontraron productos.</p>;

  return (
    <>
      <div className="grid">
        {items.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
      <div className="pager">
        {meta.current_page > 1 ? <Link className="btn secondary" href={q(meta.current_page - 1)}>← Anterior</Link> : null}
        <span className="muted">
          Página {meta.current_page} de {meta.last_page}
        </span>
        {meta.current_page < meta.last_page ? <Link className="btn secondary" href={q(meta.current_page + 1)}>Siguiente →</Link> : null}
      </div>
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="grid" aria-busy="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const search = (sp.search ?? "").trim();

  return (
    <>
      <h1>Catálogo</h1>
      <form action="/products" style={{ marginBottom: 16 }}>
        <input type="search" name="search" placeholder="Buscar productos…" defaultValue={search} aria-label="Buscar" />{" "}
        <button className="btn" type="submit">Buscar</button>
      </form>
      <Suspense key={`${page}-${search}`} fallback={<ListSkeleton />}>
        <ProductList page={page} search={search} />
      </Suspense>
    </>
  );
}
