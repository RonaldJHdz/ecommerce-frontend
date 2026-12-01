# Tienda Kodigo – Frontend E-commerce (Next.js 16)

Frontend en **Next.js 16 (App Router) + TypeScript estricto** que consume la API REST
[`RonaldJHdz/ecommerce-api`](https://github.com/RonaldJHdz/ecommerce-api) (Laravel 12 + Sanctum + Swagger + Stripe).

## Características

- **Server Components** para lecturas (catálogo, detalle, historial) con `fetch` en servidor.
- **Server Actions** para mutaciones: registro, login, logout, crear orden/pago.
- Token Sanctum guardado en **cookie `httpOnly`** (nunca llega al JS del navegador). `proxy.ts` (middleware de Next 16) protege `/orders` y `/checkout`.
- Carrito en estado local con persistencia (**Zustand + localStorage**).
- Pago con **Stripe**: la Server Action crea la orden (`POST /api/orders`), la API devuelve el `client_secret` y Stripe.js confirma el pago. Incluye modo de prueba con `pm_card_visa` / `pm_card_chargeDeclined`.
- **Rendimiento y resiliencia**: `loading.tsx` y `error.tsx` (con botón Reintentar) en catálogo, detalle, checkout e historial; `Suspense` granular en el listado y el historial; `next/image`; metadata SEO por producto; `revalidatePath` / `revalidateTag` tras las mutaciones.

## Configuración

1. Copia el archivo de entorno:

   ```bash
   cp .env.example .env.local
   ```

2. Edita `.env.local`:

   ```env
   BASE_URL=http://localhost:8000
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
   ```

   - `BASE_URL`: URL de la API Laravel (sin slash final).
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: clave pública de Stripe en modo test (opcional si usas solo los botones de modo de prueba).

## Ejecutar el proyecto

Primero levanta la API (ver su README: `php artisan migrate --seed && php artisan serve`). Luego:

```bash
npm install
npm run dev          # http://localhost:3000
```

Producción (necesario para medir Lighthouse):

```bash
npm run build
npm run start
```

Usuarios de prueba de la API: `cliente@example.com / Cliente12345`.

## Rutas implementadas

| Ruta | Tipo | Descripción |
| --- | --- | --- |
| `/products` | Server Component + Suspense | Catálogo público con búsqueda y paginación |
| `/products/[id]` | Server Component | Detalle con `generateMetadata` (SEO) |
| `/login`, `/register` | Server Actions | Autenticación, cookie httpOnly y redirección |
| `/cart` | Client (Zustand) | Agregar/quitar productos, cantidades |
| `/checkout` | Protegida | Crea la orden y paga con Stripe |
| `/checkout/success` | Protegida | Confirmación de compra |
| `/orders` | Protegida + Suspense | Historial de compras del usuario |

## Endpoints de la API consumidos

`POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me`,
`GET /api/products`, `GET /api/products/{id}`, `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`.

## Evidencias

Coloca las capturas en `docs/`:

- `docs/swagger.png` – endpoints en Swagger UI (`http://localhost:8000/api/documentation`)
- `docs/flujo-compra-*.png` – catálogo → carrito → checkout → confirmación → historial
- `docs/lighthouse.png` o `docs/lighthouse.pdf` – reporte de Lighthouse (Performance ≥ 90)

## Estructura

```
src/
  actions/    # Server Actions (auth, orders)
  app/        # Rutas, loading.tsx, error.tsx
  components/ # UI reutilizable
  lib/        # api.ts (fetch + errores), data.ts (lecturas), tipos
  store/      # Zustand (carrito)
  proxy.ts    # Protección de rutas
```
