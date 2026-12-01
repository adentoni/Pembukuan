"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Menu,
  Search,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardSidebar } from "../dashboard/components/dashboard-sidebar";
import { SummaryCard } from "../dashboard/components/summary-card";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";
import { useFinanceStore } from "@/lib/finance-store";
import { formatRupiah } from "@/lib/formatters";
import {
  formatRangeLabel,
  formatReportDate,
  getDateRange,
  getExpenseCategoryTotals,
  getRangeSummary,
  getRunningBalanceRows,
  toISODate,
  type ReportPeriod,
} from "./data";

const pageSize = 10;

const periodLabels: Record<ReportPeriod, string> = {
  today: "Hari ini",
  week: "Minggu ini",
  month: "Bulan ini",
  "previous-month": "Bulan sebelumnya",
  year: "Tahun ini",
  custom: "Rentang tanggal khusus",
};

function localDateInput(date: Date) {
  return toISODate(date);
}

export default function ReportsPage() {
  const router = useRouter();
  const { transactions, isHydrated } = useFinanceStore();
  const [isReady, setIsReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [period, setPeriod] = useState<ReportPeriod>("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Semua");
  const [sort, setSort] = useState("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) !== "true") {
      router.replace("/");
      return;
    }

    if (isHydrated) setIsReady(true);
  }, [isHydrated, router]);

  const today = new Date();
  const range = useMemo(
    () => getDateRange(period, customStart, customEnd),
    [period, customStart, customEnd],
  );
  const summary = useMemo(
    () => getRangeSummary(range, transactions),
    [range, transactions],
  );
  const categoryData = useMemo(
    () => getExpenseCategoryTotals(summary.transactions),
    [summary.transactions],
  );
  const invalidDateRange = Boolean(
    period === "custom" && range.start && range.end && range.start > range.end,
  );
  const filteredRows = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id");
    const rows = invalidDateRange
      ? []
      : getRunningBalanceRows(range, transactions).filter((row) => {
      const matchesSearch = [
        row.name,
        row.description,
        row.category,
      ].some((value) => value.toLocaleLowerCase("id").includes(normalizedSearch));
      const matchesType = typeFilter === "Semua" || row.type === typeFilter;
      return matchesSearch && matchesType;
    });

    rows.sort((left, right) => {
      switch (sort) {
        case "date-asc":
          return left.date.localeCompare(right.date);
        case "amount-desc":
          return right.amount - left.amount;
        case "amount-asc":
          return left.amount - right.amount;
        case "date-desc":
        default:
          return right.date.localeCompare(left.date);
      }
    });
    return rows;
  }, [range, search, typeFilter, sort, invalidDateRange, transactions]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const displayStart =
    filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const displayEnd = Math.min(safePage * pageSize, filteredRows.length);
  const rangeLabel = formatRangeLabel(range);

  function logout() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    router.replace("/");
  }

  function changePeriod(value: ReportPeriod) {
    setPeriod(value);
    setCurrentPage(1);
    setNotice("");
    if (value === "custom" && (!customStart || !customEnd)) {
      setCustomStart(localDateInput(new Date(today.getFullYear(), today.getMonth(), 1)));
      setCustomEnd(localDateInput(today));
    }
  }

  async function exportExcel() {
    try {
      const XLSX = await import("xlsx");
      const heading = [
        ["PEMBUKUAN"],
        ["Laporan Keuangan", periodLabels[period]],
        ["Periode", rangeLabel],
        ["Total Pemasukan", formatRupiah(summary.income)],
        ["Total Pengeluaran", formatRupiah(summary.expense)],
        ["Selisih", formatRupiah(summary.difference)],
        ["Saldo Akhir", formatRupiah(summary.endingBalance)],
        [],
        [
          "Tanggal",
          "Keterangan",
          "Kategori",
          "Jenis Transaksi",
          "Pemasukan",
          "Pengeluaran",
          "Saldo",
        ],
      ];
      const rows = filteredRows.map((row) => [
        formatReportDate(row.date),
        row.name,
        row.category,
        row.type,
        row.type === "Pemasukan" ? row.amount : 0,
        row.type === "Pengeluaran" ? row.amount : 0,
        row.balance,
      ]);
      const worksheet = XLSX.utils.aoa_to_sheet([...heading, ...rows]);
      for (let row = 9; row < 9 + rows.length; row += 1) {
        for (let column = 4; column <= 6; column += 1) {
          const cell = worksheet[XLSX.utils.encode_cell({ r: row, c: column })];
          if (cell) cell.z = '"Rp" #,##0';
        }
      }
      worksheet["!cols"] = [
        { wch: 18 },
        { wch: 30 },
        { wch: 24 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");
      XLSX.writeFile(workbook, `laporan-keuangan-${range.start}-${range.end}.xlsx`);
      setNotice("File Excel berhasil diunduh.");
    } catch (error) {
      console.error("Gagal mengekspor laporan Excel:", error);
      setNotice("Ekspor Excel gagal. Silakan coba kembali.");
    }
  }

  async function exportPdf() {
    try {
      const { jsPDF } = await import("jspdf");
      const document = new jsPDF({ orientation: "landscape", format: "a4" });
      const pageWidth = document.internal.pageSize.getWidth();
      const pageHeight = document.internal.pageSize.getHeight();
      const startX = 12;
      const columns = [
        { label: "Tanggal", width: 31 },
        { label: "Keterangan", width: 56 },
        { label: "Kategori", width: 39 },
        { label: "Jenis", width: 28 },
        { label: "Pemasukan", width: 37 },
        { label: "Pengeluaran", width: 39 },
        { label: "Saldo", width: 34 },
      ];
      const formatPdfMoney = (value: number) =>
        formatRupiah(value).replace(/\u00a0/g, " ");
      const drawHeader = (continued = false) => {
        document.setFontSize(18);
        document.setFont("helvetica", "bold");
        document.text("PEMBUKUAN", startX, 15);
        document.setFontSize(11);
        document.setFont("helvetica", "normal");
        document.text(
          `Laporan Keuangan${continued ? " (lanjutan)" : ""} - ${rangeLabel}`,
          startX,
          22,
        );
        if (!continued) {
          document.setFontSize(9);
          document.text(
            `Pemasukan: ${formatPdfMoney(summary.income)}   Pengeluaran: ${formatPdfMoney(summary.expense)}   Selisih: ${formatPdfMoney(summary.difference)}   Saldo akhir: ${formatPdfMoney(summary.endingBalance)}`,
            startX,
            29,
          );
        }
        let x = startX;
        const headerY = continued ? 30 : 38;
        document.setFillColor(236, 247, 241);
        document.rect(startX, headerY - 5, pageWidth - startX * 2, 8, "F");
        document.setFontSize(8);
        document.setFont("helvetica", "bold");
        columns.forEach((column) => {
          document.text(column.label, x + 1, headerY);
          x += column.width;
        });
        document.setFont("helvetica", "normal");
        return headerY + 7;
      };

      let y = drawHeader();
      for (const row of filteredRows) {
        if (y > pageHeight - 12) {
          document.addPage();
          y = drawHeader(true);
        }
        const values = [
          formatReportDate(row.date),
          row.name,
          row.category,
          row.type,
          formatPdfMoney(row.type === "Pemasukan" ? row.amount : 0),
          formatPdfMoney(row.type === "Pengeluaran" ? row.amount : 0),
          formatPdfMoney(row.balance),
        ];
        let x = startX;
        document.setFontSize(7.5);
        values.forEach((value, index) => {
          const text = document.splitTextToSize(
            value,
            columns[index].width - 2,
          )[0] as string;
          document.text(text, x + 1, y);
          x += columns[index].width;
        });
        document.setDrawColor(230, 235, 232);
        document.line(startX, y + 2.5, pageWidth - startX, y + 2.5);
        y += 7;
      }

      if (!filteredRows.length) {
        document.setFontSize(9);
        document.text("Tidak ada transaksi pada filter laporan ini.", startX, y + 2);
      }

      document.save(`laporan-keuangan-${range.start}-${range.end}.pdf`);
      setNotice("File PDF berhasil diunduh.");
    } catch (error) {
      console.error("Gagal mengekspor laporan PDF:", error);
      setNotice("Ekspor PDF gagal. Silakan coba kembali.");
    }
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
        activeItem="Laporan Keuangan"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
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
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 md:hidden"
              >
                <Menu size={19} />
              </button>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Laporan Keuangan
                </h1>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                  Pantau arus kas dan perkembangan saldo Anda.
                </p>
              </div>
            </div>
            <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:flex">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Data lokal
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex items-center gap-2 text-xs text-slate-400"
              >
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 hover:text-emerald-700"
                >
                  <ArrowLeft size={13} />
                  Dashboard
                </Link>
                <ChevronRight size={13} />
                <span className="font-medium text-slate-600">
                  Laporan Keuangan
                </span>
              </nav>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Ringkasan laporan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Analisis pemasukan, pengeluaran, dan saldo dalam satu periode.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportPdf}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <FileText size={16} />
                <span>Export PDF</span>
              </button>
              <button
                type="button"
                onClick={exportExcel}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                <FileSpreadsheet size={16} />
                <span>Export Excel</span>
              </button>
            </div>
          </div>

          <section
            aria-label="Filter periode laporan"
            className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarDays size={17} className="text-emerald-700" />
                Periode laporan
              </span>
              <select
                aria-label="Pilih periode laporan"
                value={period}
                onChange={(event) =>
                  changePeriod(event.target.value as ReportPeriod)
                }
                className="h-10 min-w-44 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              >
                {Object.entries(periodLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {period === "custom" && (
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs text-slate-500">
                    Dari
                    <input
                      type="date"
                      value={customStart || range.start}
                      onChange={(event) => {
                        setCustomStart(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="ml-2 h-10 rounded-xl border border-slate-200 px-2 text-sm text-slate-700 outline-none focus:border-emerald-600"
                    />
                  </label>
                  <label className="text-xs text-slate-500">
                    Sampai
                    <input
                      type="date"
                      value={customEnd || range.end}
                      onChange={(event) => {
                        setCustomEnd(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="ml-2 h-10 rounded-xl border border-slate-200 px-2 text-sm text-slate-700 outline-none focus:border-emerald-600"
                    />
                  </label>
                </div>
              )}
              <div className="ml-auto flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                <Filter size={14} />
                {rangeLabel}
              </div>
            </div>
            {invalidDateRange && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-600">
                Tanggal awal tidak boleh melewati tanggal akhir.
              </p>
            )}
          </section>

          <section
            aria-label="Ringkasan keuangan"
            className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
          >
            <SummaryCard
              title="Total pemasukan"
              value={formatRupiah(summary.income)}
              caption={rangeLabel}
              icon={ArrowDownRight}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Total pengeluaran"
              value={formatRupiah(summary.expense)}
              caption={rangeLabel}
              icon={ArrowUpRight}
              iconColor="bg-amber-50 text-amber-700"
            />
            <SummaryCard
              title="Selisih keuangan"
              value={formatRupiah(summary.difference)}
              caption="Pemasukan dikurangi pengeluaran"
              icon={ArrowRightLeft}
              iconColor="bg-sky-50 text-sky-700"
            />
            <SummaryCard
              title="Saldo akhir"
              value={formatRupiah(summary.endingBalance)}
              caption="Saldo awal diasumsikan Rp 0"
              icon={Wallet}
              iconColor="bg-violet-50 text-violet-700"
            />
          </section>

          <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Pengeluaran berdasarkan kategori
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Rincian kategori untuk periode {rangeLabel}
                </p>
              </div>
              {categoryData.length > 0 && (
                <p className="text-xs text-slate-500">
                  Total{" "}
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(summary.expense)}
                  </span>
                </p>
              )}
            </div>
            {categoryData.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {categoryData.map((category, index) => (
                  <li
                    key={category.name}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {category.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {summary.expense
                            ? ((category.value / summary.expense) * 100).toLocaleString(
                                "id-ID",
                                { maximumFractionDigits: 1 },
                              )
                            : "0"}
                          % dari pengeluaran
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-slate-800">
                      {formatRupiah(category.value)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Belum ada pengeluaran pada periode ini.
              </p>
            )}
          </section>

          <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Detail transaksi
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {rangeLabel} · {filteredRows.length} transaksi
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("Semua");
                  setSort("date-desc");
                  setCurrentPage(1);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Download size={14} />
                Reset filter
              </button>
            </div>

            <div className="grid gap-3 border-y border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_190px]">
              <label className="relative block">
                <span className="sr-only">Cari transaksi</span>
                <Search
                  aria-hidden="true"
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari transaksi atau kategori"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                />
              </label>
              <label>
                <span className="sr-only">Filter jenis transaksi</span>
                <select
                  value={typeFilter}
                  onChange={(event) => {
                    setTypeFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                >
                  <option>Semua</option>
                  <option>Pemasukan</option>
                  <option>Pengeluaran</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Urutkan transaksi</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                >
                  <option value="date-desc">Tanggal terbaru</option>
                  <option value="date-asc">Tanggal terlama</option>
                  <option value="amount-desc">Nominal terbesar</option>
                  <option value="amount-asc">Nominal terkecil</option>
                </select>
              </label>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {pageRows.length ? (
                pageRows.map((row) => (
                  <article key={row.id} className="space-y-3 px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {row.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatReportDate(row.date)} · {row.category}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                          row.type === "Pemasukan"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {row.type}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-[10px] text-slate-400">Pemasukan</p>
                        <p className="mt-1 text-xs font-semibold text-emerald-700">
                          {row.type === "Pemasukan"
                            ? formatRupiah(row.amount)
                            : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Pengeluaran</p>
                        <p className="mt-1 text-xs font-semibold text-amber-700">
                          {row.type === "Pengeluaran"
                            ? formatRupiah(row.amount)
                            : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Saldo</p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          {formatRupiah(row.balance)}
                        </p>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="px-5 py-12 text-center">
                  <FileText className="mx-auto text-slate-300" size={25} />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    Tidak ada transaksi ditemukan
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Coba ubah periode atau filter pencarian.
                  </p>
                </div>
              )}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <caption className="sr-only">
                  Rincian transaksi dalam periode laporan
                </caption>
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3.5 font-semibold">Tanggal</th>
                    <th className="px-4 py-3.5 font-semibold">Keterangan</th>
                    <th className="px-4 py-3.5 font-semibold">Kategori</th>
                    <th className="px-4 py-3.5 font-semibold">Jenis</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Pemasukan</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Pengeluaran</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.length ? (
                    pageRows.map((row) => (
                      <tr key={row.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {formatReportDate(row.date)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">
                          {row.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                          {row.category}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                              row.type === "Pemasukan"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-xs font-semibold text-emerald-700">
                          {row.type === "Pemasukan" ? formatRupiah(row.amount) : "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-xs font-semibold text-amber-700">
                          {row.type === "Pengeluaran" ? formatRupiah(row.amount) : "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-semibold text-slate-700">
                          {formatRupiah(row.balance)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-5 py-14 text-center">
                        <FileText className="mx-auto text-slate-300" size={26} />
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          Tidak ada transaksi ditemukan
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Coba ubah periode atau filter pencarian.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
              <p className="text-xs text-slate-500">
                Menampilkan {displayStart}–{displayEnd} dari {filteredRows.length} transaksi
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                </button>
                <span className="px-2 text-xs font-medium text-slate-600">
                  Halaman {safePage} dari {totalPages}
                </span>
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>

          <p className="mt-4 text-center text-[11px] text-slate-400">
            Laporan mengikuti transaksi tersimpan di browser ini. Saldo awal
            diasumsikan Rp 0 dan data tidak disinkronkan ke perangkat lain.
          </p>
          {notice && (
            <p
              role="status"
              className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg"
            >
              {notice}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
