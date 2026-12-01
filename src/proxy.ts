import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16: `proxy.ts` reemplaza a `middleware.ts`.
 * Protege rutas que requieren sesión leyendo la cookie httpOnly.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const isProtected = pathname.startsWith("/orders") || pathname.startsWith("/checkout");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isProtected && !token) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL("/products", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/orders/:path*", "/checkout/:path*", "/login", "/register"],
};
