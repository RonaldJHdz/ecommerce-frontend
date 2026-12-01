import type { Metadata } from "next";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Tienda Kodigo", template: "%s | Tienda Kodigo" },
  description: "E-commerce con Next.js, Laravel y Stripe",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Header />
        <main>
          <div className="container">{children}</div>
        </main>
      </body>
    </html>
  );
}
