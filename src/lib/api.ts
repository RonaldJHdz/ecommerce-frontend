import "server-only";
import { cookies } from "next/headers";
import type { ApiEnvelope, Paginated, PageMeta } from "./types";

export const TOKEN_COOKIE = "token";

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
  /** Tags para revalidateTag */
  tags?: string[];
  /** Segundos de caché; 0 = sin caché */
  revalidate?: number;
}

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false, tags, revalidate } = opts;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = (await cookies()).get(TOKEN_COOKIE)?.value;
    if (!token) throw new ApiError("No autenticado", 401);
    headers.Authorization = `Bearer ${token}`;
  }

  const init: RequestInit & { next?: { tags?: string[]; revalidate?: number } } = {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  };

  if (method === "GET" && !auth) {
    init.next = { tags, revalidate: revalidate ?? 60 };
  } else {
    init.cache = "no-store";
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, init);
  } catch {
    throw new ApiError("No se pudo conectar con la API. Verifica BASE_URL.", 503);
  }

  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    json = null;
  }

  if (!res.ok || (json && json.success === false)) {
    throw new ApiError(json?.message ?? `Error ${res.status}`, res.status, json?.errors);
  }
  return (json as ApiEnvelope<T>).data;
}

/** Normaliza respuestas paginadas de Laravel (data.data + meta, o data + meta). */
export function toPaginated<T>(raw: unknown, perPageFallback = 12): Paginated<T> {
  const r = raw as Record<string, unknown> | T[];
  if (Array.isArray(r)) {
    return {
      items: r,
      meta: { current_page: 1, last_page: 1, per_page: perPageFallback, total: r.length },
    };
  }
  const items = ((r.data as T[] | undefined) ?? []) as T[];
  const m = ((r.meta as Partial<PageMeta> | undefined) ?? r) as Partial<PageMeta>;
  return {
    items,
    meta: {
      current_page: Number(m.current_page ?? 1),
      last_page: Number(m.last_page ?? 1),
      per_page: Number(m.per_page ?? perPageFallback),
      total: Number(m.total ?? items.length),
    },
  };
}
