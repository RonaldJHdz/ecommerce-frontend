"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, ApiError, TOKEN_COOKIE } from "@/lib/api";
import type { ActionState, User } from "@/lib/types";

interface AuthData {
  token?: string;
  access_token?: string;
  user?: User;
}

async function saveToken(data: AuthData): Promise<boolean> {
  const token = data.token ?? data.access_token;
  if (!token) return false;
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return true;
}

function safeNext(value: FormDataEntryValue | null): string {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/products";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { ok: false, message: "Ingresa tu correo y contraseña." };
  }

  try {
    const data = await apiFetch<AuthData>("/api/login", { method: "POST", body: { email, password } });
    if (!(await saveToken(data))) return { ok: false, message: "La API no devolvió un token." };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, message: e.message, errors: e.errors };
    return { ok: false, message: "Error inesperado al iniciar sesión." };
  }

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const password_confirmation = String(formData.get("password_confirmation") ?? "");

  if (password !== password_confirmation) {
    return { ok: false, message: "Las contraseñas no coinciden.", errors: { password_confirmation: ["No coincide"] } };
  }

  try {
    const data = await apiFetch<AuthData>("/api/register", {
      method: "POST",
      body: { name, email, password, password_confirmation },
    });
    if (!(await saveToken(data))) {
      // Si la API no devuelve token al registrar, intentamos iniciar sesión.
      const login = await apiFetch<AuthData>("/api/login", { method: "POST", body: { email, password } });
      if (!(await saveToken(login))) return { ok: false, message: "No se pudo iniciar sesión tras el registro." };
    }
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, message: e.message, errors: e.errors };
    return { ok: false, message: "Error inesperado al registrarte." };
  }

  revalidatePath("/", "layout");
  redirect("/products");
}

export async function logoutAction(): Promise<void> {
  try {
    await apiFetch("/api/logout", { method: "POST", auth: true });
  } catch {
    // Aunque la API falle, limpiamos la sesión local.
  }
  (await cookies()).delete(TOKEN_COOKIE);
  revalidatePath("/", "layout");
  redirect("/login");
}
