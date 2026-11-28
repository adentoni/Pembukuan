import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pemasukan | PEMBUKUAN",
  description: "Lihat dan kelola pemasukan di PEMBUKUAN.",
};

export default function IncomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
