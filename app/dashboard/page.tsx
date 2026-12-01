"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";
import { useFinanceStore } from "@/lib/finance-store";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Menu,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { DashboardSidebar } from "./components/dashboard-sidebar";
import { ExpenseCategorySummary } from "./components/expense-category-summary";
import { RecentTransactions } from "./components/recent-transactions";
import { SummaryCard } from "./components/summary-card";
import {
  formatRupiah,
  getDashboardData,
} from "./data";

function getGreeting(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function DashboardPage() {
  const router = useRouter();
  const { transactions, isHydrated } = useFinanceStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [today, setToday] = useState("");
  const [greeting, setGreeting] = useState("Selamat datang");
  const dashboardData = useMemo(
    () => getDashboardData(transactions),
    [transactions],
  );

  useEffect(() => {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) !== "true") {
      router.replace("/");
      return;
    }

    const now = new Date();
    setGreeting(getGreeting(now.getHours()));
    setToday(
      now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
    if (isHydrated) setIsReady(true);
  }, [isHydrated, router]);

  function handleLogout() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    router.replace("/");
  }

  if (!isReady || !isHydrated) {
    return (
      <main className="finance-theme flex min-h-screen items-center justify-center">
        <p role="status" className="text-sm font-medium text-slate-500">
          Memeriksa sesi demo...
        </p>
      </main>
    );
  }

  return (
    <div className="finance-theme min-h-screen">
      <DashboardSidebar
        activeItem="Dashboard"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-h-screen md:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="flex min-h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Buka menu navigasi"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden"
              >
                <Menu size={19} />
              </button>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Dashboard
                </h1>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                  {greeting}, Pengguna Demo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <div className="hidden items-center gap-2 text-xs font-medium capitalize text-slate-500 sm:flex">
                <CalendarDays aria-hidden="true" size={16} />
                {today}
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                  D
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-slate-700">
                    Pengguna Demo
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Akun simulasi
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 px-4 py-2 text-[11px] capitalize text-slate-500 sm:hidden">
            {today}
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-emerald-700">
                {greeting}, Pengguna Demo 👋
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Ringkasan keuangan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pantau kondisi keuangan Anda dalam satu tampilan.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Data lokal
            </span>
          </div>

          <section
            aria-label="Ringkasan keuangan"
            className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
          >
            <SummaryCard
              title="Total saldo"
              value={formatRupiah(
                dashboardData.dashboardTotals.income -
                  dashboardData.dashboardTotals.expense,
              )}
              caption="Saldo bersih keseluruhan"
              icon={Wallet}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Total pemasukan"
              value={formatRupiah(dashboardData.dashboardTotals.income)}
              caption="Dari seluruh transaksi contoh"
              icon={ArrowDownRight}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Total pengeluaran"
              value={formatRupiah(dashboardData.dashboardTotals.expense)}
              caption="Dari seluruh transaksi contoh"
              icon={ArrowUpRight}
              iconColor="bg-amber-50 text-amber-700"
            />
            <SummaryCard
              title="Jumlah transaksi"
              value={String(dashboardData.dashboardTotals.transactionCount)}
              caption="Transaksi tercatat"
              icon={ReceiptText}
              iconColor="bg-sky-50 text-sky-700"
            />
          </section>

          <section
            aria-label="Ringkasan bulan ini dan kategori"
            className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,1fr)]"
          >
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Ringkasan bulan ini
                </h2>
                <p className="mt-1 text-xs capitalize text-slate-500">
                  {dashboardData.currentDemoMonthTotals.month}
                </p>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-medium text-emerald-800">
                    Pemasukan
                  </p>
                  <p className="mt-2 text-lg font-bold text-emerald-800">
                    {formatRupiah(dashboardData.currentDemoMonthTotals.income)}
                  </p>
                  <p className="mt-1 text-[11px] text-emerald-700/80">
                    Dana yang diterima bulan ini
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-xs font-medium text-amber-800">
                    Pengeluaran
                  </p>
                  <p className="mt-2 text-lg font-bold text-amber-800">
                    {formatRupiah(dashboardData.currentDemoMonthTotals.expense)}
                  </p>
                  <p className="mt-1 text-[11px] text-amber-700/80">
                    Dana yang digunakan bulan ini
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-4 py-3">
                <p className="text-xs font-medium text-slate-500">
                  Sisa pemasukan bulan ini
                </p>
                <p className="text-sm font-bold text-slate-800">
                  {formatRupiah(
                    dashboardData.currentDemoMonthTotals.income -
                      dashboardData.currentDemoMonthTotals.expense,
                  )}
                </p>
              </div>
            </article>

            <div>
              <ExpenseCategorySummary
                categories={dashboardData.expenseCategories}
              />
            </div>
          </section>

          <div className="mt-6">
            <RecentTransactions
              transactions={dashboardData.recentTransactions}
            />
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Ringkasan mengikuti transaksi yang tersimpan di browser ini.
            Saldo awal diasumsikan Rp 0.
          </p>
        </main>
      </div>
    </div>
  );
}
