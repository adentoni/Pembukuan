"use client";

import Link from "next/link";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type DashboardSidebarProps = {
  activeItem:
    | "Dashboard"
    | "Pemasukan"
    | "Pengeluaran"
    | "Kategori"
    | "Laporan Keuangan"
    | "Pengaturan";
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
};

const navigationItems: {
  label: string;
  icon: LucideIcon;
  href?: string;
}[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Pemasukan", icon: TrendingUp, href: "/income" },
  { label: "Pengeluaran", icon: TrendingDown, href: "/expenses" },
  { label: "Kategori", icon: Tag, href: "/categories" },
  { label: "Laporan Keuangan", icon: FileText, href: "/reports" },
  { label: "Pengaturan", icon: Settings, href: "/settings" },
];

export function DashboardSidebar({
  activeItem,
  isOpen,
  onClose,
  onLogout,
}: DashboardSidebarProps) {
  return (
    <>
      <button
        type="button"
        aria-label="Tutup menu"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/35 transition-opacity md:hidden ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col overflow-y-auto border-r border-slate-200 bg-white transition-transform duration-200 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Wallet aria-hidden="true" size={21} />
            </span>
            <span className="text-sm font-bold tracking-[0.12em] text-slate-800">
              PEMBUKUAN
            </span>
          </Link>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Menu utama
          </p>
          <ul className="space-y-1">
            {navigationItems.map(({ label, icon: Icon, href }) => (
              <li key={label}>
                {href ? (
                  <Link
                    href={href}
                    aria-current={activeItem === label ? "page" : undefined}
                    onClick={onClose}
                    className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition ${
                      activeItem === label
                        ? "bg-emerald-50 font-semibold text-emerald-800"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon aria-hidden="true" size={18} />
                    {label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={`${label} belum tersedia pada tahap ini`}
                    className="flex h-11 w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 text-left text-sm text-slate-400"
                  >
                    <Icon aria-hidden="true" size={18} />
                    <span className="flex-1">{label}</span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-500">
                      Segera
                    </span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 rounded-xl bg-emerald-50/80 p-3">
            <p className="text-xs font-semibold text-emerald-900">
              Kelola keuangan lebih rapi
            </p>
            <p className="mt-1 text-[11px] leading-4 text-emerald-800/75">
              Data yang ditampilkan masih berupa contoh.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut aria-hidden="true" size={18} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
