import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengaturan | PEMBUKUAN",
  description: "Kelola profil, keamanan, dan preferensi PEMBUKUAN.",
};

export default function SettingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
