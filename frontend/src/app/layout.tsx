import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Tijari — Inventory, Sales & Invoicing for African Businesses",
    template: "%s | Tijari",
  },
  description:
    "Tijari helps African businesses manage inventory, record sales, track profit, and generate invoices from one simple dashboard.",
  applicationName: "Tijari",
  keywords: [
    "Tijari",
    "inventory software",
    "business management",
    "sales tracking",
    "invoicing",
    "African SMEs",
    "Nigerian business software",
  ],
  authors: [{ name: "Tijari" }],
  creator: "Tijari",
  openGraph: {
    title: "Tijari",
    description:
      "Modern inventory, sales, and invoicing software for African businesses.",
    type: "website",
    siteName: "Tijari",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
