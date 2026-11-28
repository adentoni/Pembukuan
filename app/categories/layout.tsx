import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manajemen Kategori | PEMBUKUAN",
  description: "Kelola kategori pemasukan dan pengeluaran di PEMBUKUAN.",
};

export default function CategoriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
