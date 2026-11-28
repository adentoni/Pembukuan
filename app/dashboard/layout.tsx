import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | PEMBUKUAN",
  description: "Ringkasan kondisi keuangan di PEMBUKUAN.",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
