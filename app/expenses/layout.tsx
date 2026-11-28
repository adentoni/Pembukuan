import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengeluaran | PEMBUKUAN",
  description: "Lihat dan kelola pengeluaran di PEMBUKUAN.",
};

export default function ExpensesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
