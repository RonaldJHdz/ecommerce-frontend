import "server-only";
import { cookies } from "next/headers";
import { apiFetch, toPaginated, TOKEN_COOKIE } from "./api";
import type { Order, Paginated, Product, User } from "./types";

export async function getProducts(page = 1, search = ""): Promise<Paginated<Product>> {
  const qs = new URLSearchParams({ page: String(page), per_page: "12" });
  if (search) qs.set("search", search);
  const raw = await apiFetch<unknown>(`/api/products?${qs.toString()}`, { tags: ["products"] });
  return toPaginated<Product>(raw, 12);
}

export async function getProduct(id: string): Promise<Product> {
  return apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`, { tags: ["products", `product-${id}`] });
}

export async function getOrders(): Promise<Order[]> {
  const raw = await apiFetch<unknown>("/api/orders", { auth: true });
  return toPaginated<Order>(raw, 50).items;
}

export async function getOrder(id: string): Promise<Order> {
  return apiFetch<Order>(`/api/orders/${encodeURIComponent(id)}`, { auth: true });
}

export async function isLoggedIn(): Promise<boolean> {
  return Boolean((await cookies()).get(TOKEN_COOKIE)?.value);
}

export async function getCurrentUser(): Promise<User | null> {
  if (!(await isLoggedIn())) return null;
  try {
    return await apiFetch<User>("/api/me", { auth: true });
  } catch {
    return null;
  }
}
