import Link from "next/link";
import { isLoggedIn } from "@/lib/data";
import { logoutAction } from "@/actions/auth";
import CartLink from "./CartLink";

export default async function Header() {
  const logged = await isLoggedIn();
  return (
    <header className="site">
      <div className="container">
        <Link href="/products" className="brand">
          Tienda Kodigo
        </Link>
        <nav>
          <Link href="/products">Catálogo</Link>
          <CartLink />
          {logged ? (
            <>
              <Link href="/orders">Mis compras</Link>
              <form action={logoutAction}>
                <button className="btn secondary" type="submit">
                  Salir
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">Ingresar</Link>
              <Link href="/register">Registrarse</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
