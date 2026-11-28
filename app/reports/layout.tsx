import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Laporan Keuangan | PEMBUKUAN",
  description: "Ringkasan dan laporan keuangan PEMBUKUAN.",
};

export default function ReportsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
