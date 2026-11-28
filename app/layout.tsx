import type { Metadata } from "next";
import "./globals.css";
import { FinanceStoreProvider } from "@/lib/finance-store";

export const metadata: Metadata = {
  title: "Masuk | PEMBUKUAN",
  description: "Masuk ke PEMBUKUAN untuk mengelola catatan keuangan usaha.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <FinanceStoreProvider>{children}</FinanceStoreProvider>
      </body>
    </html>
  );
}
