"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/actions/auth";
import type { ActionState } from "@/lib/types";

const initial: ActionState = { ok: false };

function FieldError({ errors, name }: { errors?: Record<string, string[]>; name: string }) {
  const msg = errors?.[name]?.[0];
  return msg ? <span className="error">{msg}</span> : null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="next" value={next} />
      {state.message ? <div className="alert" role="alert">{state.message}</div> : null}
      <label>
        Correo
        <input type="email" name="email" required autoComplete="email" />
        <FieldError errors={state.errors} name="email" />
      </label>
      <label>
        Contraseña
        <input type="password" name="password" required autoComplete="current-password" />
        <FieldError errors={state.errors} name="password" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
      <p className="muted">
        ¿No tienes cuenta? <Link href="/register">Regístrate</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initial);
  return (
    <form action={action} className="stack">
      {state.message ? <div className="alert" role="alert">{state.message}</div> : null}
      <label>
        Nombre
        <input type="text" name="name" required autoComplete="name" />
        <FieldError errors={state.errors} name="name" />
      </label>
      <label>
        Correo
        <input type="email" name="email" required autoComplete="email" />
        <FieldError errors={state.errors} name="email" />
      </label>
      <label>
        Contraseña
        <input type="password" name="password" required minLength={8} autoComplete="new-password" />
        <FieldError errors={state.errors} name="password" />
      </label>
      <label>
        Confirmar contraseña
        <input type="password" name="password_confirmation" required minLength={8} autoComplete="new-password" />
        <FieldError errors={state.errors} name="password_confirmation" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p className="muted">
        ¿Ya tienes cuenta? <Link href="/login">Ingresa</Link>
      </p>
    </form>
  );
}
