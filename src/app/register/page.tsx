import type { Metadata } from "next";
import { RegisterForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Registro" };

export default function RegisterPage() {
  return (
    <>
      <h1>Crear cuenta</h1>
      <RegisterForm />
    </>
  );
}
