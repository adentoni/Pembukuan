"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  BadgeDollarSign,
  CalendarDays,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  Menu,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";
import { useFinanceStore } from "@/lib/finance-store";
import { categoryEntries, type CategoryType } from "../categories/data";
import { DashboardSidebar } from "../dashboard/components/dashboard-sidebar";
import { SummaryCard } from "../dashboard/components/summary-card";
import { formatRupiah, formatTransactionDate } from "@/lib/formatters";
import type { IncomeEntry } from "./data";
import {
  IncomeFormDialog,
  type IncomeFormValues,
} from "./components/income-form-dialog";

type PeriodFilter = "all" | "month" | "week" | "year";
type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

const pageSize = 8;
const CATEGORY_STORAGE_KEY = "pembukuan-categories";
const defaultIncomeCategories = categoryEntries
  .filter((category) => category.type === "Pemasukan")
  .map((category) => category.name);

type StoredCategory = {
  name: string;
  type: CategoryType;
};

function isStoredCategoryArray(value: unknown): value is StoredCategory[] {
  return (
    Array.isArray(value) &&
    value.every((category) => {
      if (!category || typeof category !== "object") return false;
      const record = category as Record<string, unknown>;
      return (
        typeof record.name === "string" &&
        record.name.trim().length > 0 &&
        (record.type === "Pemasukan" || record.type === "Pengeluaran")
      );
    })
  );
}

function toLocalISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekStart(date: Date) {
  const weekStart = new Date(date);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  return toLocalISODate(weekStart);
}

function IncomeActions({
  entry,
  onDetail,
  onEdit,
  onDelete,
}: {
  entry: IncomeEntry;
  onDetail: (entry: IncomeEntry) => void;
  onEdit: (entry: IncomeEntry) => void;
  onDelete: (entry: IncomeEntry) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Detail ${entry.name}`}
        title="Detail"
        onClick={() => onDetail(entry)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
      >
        <Eye aria-hidden="true" size={16} />
      </button>
      <button
        type="button"
        aria-label={`Edit ${entry.name}`}
        title="Edit"
        onClick={() => onEdit(entry)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-amber-50 hover:text-amber-700"
      >
        <Pencil aria-hidden="true" size={16} />
      </button>
      <button
        type="button"
        aria-label={`Hapus ${entry.name}`}
        title="Hapus"
        onClick={() => onDelete(entry)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

export default function IncomePage() {
  const router = useRouter();
  const {
    transactions: financeTransactions,
    isHydrated,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinanceStore();
  const [isReady, setIsReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [incomeCategoryNames, setIncomeCategoryNames] = useState(
    defaultIncomeCategories,
  );
  const [categoriesHydrated, setCategoriesHydrated] = useState(false);
  const [categoryStorageError, setCategoryStorageError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState<SortOption>("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formEntry, setFormEntry] = useState<IncomeEntry | null>(null);
  const [detailEntry, setDetailEntry] = useState<IncomeEntry | null>(null);
  const [deleteEntry, setDeleteEntry] = useState<IncomeEntry | null>(null);
  const [notice, setNotice] = useState("");

  const entries = useMemo(
    () =>
      financeTransactions
        .filter((transaction) => transaction.type === "Pemasukan")
        .map(({ id, date, name, category, amount, description }) => ({
          id,
          date,
          name,
          category,
          amount,
          description,
        })),
    [financeTransactions],
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CATEGORY_STORAGE_KEY);
      if (saved === null) {
        setIncomeCategoryNames(defaultIncomeCategories);
        return;
      }

      const parsed: unknown = JSON.parse(saved);
      if (!isStoredCategoryArray(parsed)) {
        throw new Error("Format kategori tersimpan tidak valid.");
      }

      setIncomeCategoryNames(
        Array.from(
          new Set(
            parsed
              .filter((category) => category.type === "Pemasukan")
              .map((category) => category.name),
          ),
        ).sort((left, right) => left.localeCompare(right, "id")),
      );
      setCategoryStorageError("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      setIncomeCategoryNames([]);
      setCategoryStorageError(`Kategori pemasukan tidak dapat dimuat: ${message}`);
    } finally {
      setCategoriesHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) !== "true") {
      router.replace("/");
      return;
    }

    if (isHydrated) setIsReady(true);
  }, [isHydrated, router]);

  function handleLogout() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    router.replace("/");
  }

  const today = new Date();
  const todayISO = toLocalISODate(today);
  const currentMonth = todayISO.slice(0, 7);
  const currentYear = todayISO.slice(0, 4);
  const weekStart = getWeekStart(today);

  const totalIncome = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const monthIncome = entries.reduce(
    (sum, entry) =>
      entry.date.slice(0, 7) === currentMonth ? sum + entry.amount : sum,
    0,
  );
  const weekIncome = entries.reduce(
    (sum, entry) =>
      entry.date >= weekStart && entry.date <= todayISO
        ? sum + entry.amount
        : sum,
    0,
  );

  const categorySummary = useMemo(() => {
    const totals = entries.reduce<Record<string, number>>((result, entry) => {
      result[entry.category] = (result[entry.category] ?? 0) + entry.amount;
      return result;
    }, {});

    return Object.entries(totals).sort((left, right) => right[1] - left[1]);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id");
    const result = entries.filter((entry) => {
      const matchesSearch = entry.name
        .toLocaleLowerCase("id")
        .includes(normalizedSearch);
      const matchesCategory =
        categoryFilter === "Semua" || entry.category === categoryFilter;
      const matchesStart = !startDate || entry.date >= startDate;
      const matchesEnd = !endDate || entry.date <= endDate;
      const matchesPeriod =
        periodFilter === "all" ||
        (periodFilter === "month" && entry.date.slice(0, 7) === currentMonth) ||
        (periodFilter === "week" &&
          entry.date >= weekStart &&
          entry.date <= todayISO) ||
        (periodFilter === "year" && entry.date.slice(0, 4) === currentYear);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStart &&
        matchesEnd &&
        matchesPeriod
      );
    });

    result.sort((left, right) => {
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

    return result;
  }, [
    entries,
    search,
    categoryFilter,
    startDate,
    endDate,
    periodFilter,
    currentMonth,
    currentYear,
    weekStart,
    todayISO,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageEntries = filteredEntries.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const invalidDateRange = Boolean(startDate && endDate && startDate > endDate);
  const hasFilters = Boolean(
    search ||
      categoryFilter !== "Semua" ||
      periodFilter !== "all" ||
      startDate ||
      endDate,
  );
  const showingFrom = filteredEntries.length
    ? (safePage - 1) * pageSize + 1
    : 0;
  const showingTo = Math.min(safePage * pageSize, filteredEntries.length);

  function openAddForm() {
    setNotice("");
    setFormEntry(null);
    setFormOpen(true);
  }

  function openEditForm(entry: IncomeEntry) {
    setNotice("");
    setDetailEntry(null);
    setFormEntry(entry);
    setFormOpen(true);
  }

  function handleSave(values: IncomeFormValues) {
    const transaction = {
      ...values,
      type: "Pemasukan" as const,
    };

    if (formEntry) {
      updateTransaction(formEntry.id, transaction);
      setNotice(`Pemasukan "${values.name}" berhasil diperbarui.`);
    } else {
      addTransaction(transaction);
      setNotice(`Pemasukan "${values.name}" berhasil ditambahkan.`);
      setCurrentPage(1);
    }
    setFormOpen(false);
    setFormEntry(null);
  }

  function confirmDelete() {
    if (!deleteEntry) return;
    deleteTransaction(deleteEntry.id);
    setNotice(`Pemasukan "${deleteEntry.name}" berhasil dihapus.`);
    setDeleteEntry(null);
  }

  function clearFilters() {
    setSearch("");
    setCategoryFilter("Semua");
    setPeriodFilter("all");
    setStartDate("");
    setEndDate("");
    setSort("date-desc");
    setCurrentPage(1);
    setNotice("");
  }

  if (!isReady || !isHydrated || !categoriesHydrated) {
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
        activeItem="Pemasukan"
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
                <Menu size={18} />
              </button>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Pemasukan
                </h1>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                  Catat dan pantau seluruh pemasukan Anda.
                </p>
              </div>
            </div>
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
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {categoryStorageError && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {categoryStorageError}
            </p>
          )}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex items-center gap-1.5 text-xs text-slate-400"
              >
                <Link
                  href="/dashboard"
                  className="transition hover:text-emerald-700"
                >
                  Dashboard
                </Link>
                <ChevronRight aria-hidden="true" size={14} />
                <span aria-current="page" className="font-medium text-slate-600">
                  Pemasukan
                </span>
              </nav>
              <p className="text-sm font-medium text-emerald-700">
                Arus dana masuk
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Pemasukan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Kelola sumber pemasukan dan lihat ringkasannya.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:w-auto"
            >
              <Plus aria-hidden="true" size={17} />
              Tambah Pemasukan
            </button>
          </div>

          <section
            aria-label="Ringkasan pemasukan"
            className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <SummaryCard
              title="Total seluruh pemasukan"
              value={formatRupiah(totalIncome)}
              caption={`${entries.length} transaksi`}
              icon={Wallet}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Pemasukan bulan ini"
              value={formatRupiah(monthIncome)}
              caption="Bulan berjalan"
              icon={TrendingUp}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Pemasukan minggu ini"
              value={formatRupiah(weekIncome)}
              caption="Senin hingga hari ini"
              icon={Clock3}
              iconColor="bg-teal-50 text-teal-700"
            />
            <SummaryCard
              title="Jumlah transaksi"
              value={String(entries.length)}
              caption="Pemasukan tercatat"
              icon={BadgeDollarSign}
              iconColor="bg-lime-50 text-lime-700"
            />
          </section>

          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <span>{notice}</span>
              <button
                type="button"
                aria-label="Tutup pemberitahuan"
                onClick={() => setNotice("")}
                className="flex size-7 shrink-0 items-center justify-center rounded-lg hover:bg-emerald-100"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block w-full sm:max-w-sm">
                  <Search
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                  />
                  <span className="sr-only">Cari nama pemasukan</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Cari nama pemasukan..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                  />
                </label>
                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((open) => !open)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 sm:hidden"
                >
                  <Filter aria-hidden="true" size={16} />
                  Filter & urutkan
                  {filtersOpen ? (
                    <X aria-hidden="true" size={15} />
                  ) : (
                    <ChevronRight
                      aria-hidden="true"
                      className="rotate-90"
                      size={15}
                    />
                  )}
                </button>
              </div>

              <div
                className={`mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5 ${
                  filtersOpen ? "grid" : "hidden sm:grid"
                }`}
              >
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Kategori</span>
                  <select
                    value={categoryFilter}
                    onChange={(event) => {
                      setCategoryFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="Semua">Semua kategori</option>
                    {incomeCategoryNames.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Periode</span>
                  <select
                    value={periodFilter}
                    onChange={(event) => {
                      setPeriodFilter(event.target.value as PeriodFilter);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="all">Semua periode</option>
                    <option value="week">Minggu ini</option>
                    <option value="month">Bulan ini</option>
                    <option value="year">Tahun ini</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Urutkan nominal/tanggal</span>
                  <select
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value as SortOption);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="date-desc">Tanggal terbaru</option>
                    <option value="date-asc">Tanggal terlama</option>
                    <option value="amount-desc">Nominal terbesar</option>
                    <option value="amount-asc">Nominal terkecil</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Dari tanggal</span>
                  <input
                    type="date"
                    aria-label="Dari tanggal"
                    value={startDate}
                    max={endDate || undefined}
                    onChange={(event) => {
                      setStartDate(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Sampai tanggal</span>
                  <input
                    type="date"
                    aria-label="Sampai tanggal"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(event) => {
                      setEndDate(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <p className="text-xs text-slate-500">
                Menampilkan{" "}
                <span className="font-semibold text-slate-700">
                  {showingFrom}–{showingTo}
                </span>{" "}
                dari {filteredEntries.length} pemasukan
              </p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <CalendarDays aria-hidden="true" size={14} />
                Total hasil: {formatRupiah(
                  filteredEntries.reduce((sum, entry) => sum + entry.amount, 0),
                )}
              </p>
            </div>

            {invalidDateRange ? (
              <div className="border-t border-slate-100 px-5 py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Rentang tanggal tidak valid
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Tanggal awal harus sebelum tanggal akhir.
                </p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="border-t border-slate-100 px-5 py-12 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <ArrowDownWideNarrow aria-hidden="true" size={22} />
                </span>
                <p className="mt-4 text-sm font-semibold text-slate-700">
                  {hasFilters ? "Pemasukan tidak ditemukan" : "Belum ada pemasukan"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {hasFilters
                    ? "Coba ubah pencarian atau filter yang digunakan."
                    : "Tambahkan pemasukan untuk mulai mencatat arus dana masuk."}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    Hapus semua filter
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[980px] text-left">
                    <caption className="sr-only">Daftar pemasukan</caption>
                    <thead>
                      <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-5 py-3.5">Nomor</th>
                        <th className="px-4 py-3.5">Tanggal</th>
                        <th className="px-4 py-3.5">Nama pemasukan</th>
                        <th className="px-4 py-3.5">Kategori</th>
                        <th className="px-4 py-3.5">Keterangan</th>
                        <th className="px-4 py-3.5 text-right">Nominal</th>
                        <th className="px-5 py-3.5 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pageEntries.map((entry, index) => (
                        <tr
                          key={entry.id}
                          className="transition-colors hover:bg-slate-50/60"
                        >
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">
                            {String((safePage - 1) * pageSize + index + 1).padStart(
                              2,
                              "0",
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                            {formatTransactionDate(entry.date)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">
                            {entry.name}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                            {entry.category}
                          </td>
                          <td className="max-w-[240px] truncate px-4 py-4 text-xs text-slate-500">
                            {entry.description || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-semibold text-emerald-700">
                            +{formatRupiah(entry.amount)}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex justify-center">
                              <IncomeActions
                                entry={entry}
                                onDetail={setDetailEntry}
                                onEdit={openEditForm}
                                onDelete={setDeleteEntry}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-slate-100 md:hidden">
                  {pageEntries.map((entry, index) => (
                    <article key={entry.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {entry.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatTransactionDate(entry.date)} · {entry.category}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-emerald-700">
                          +{formatRupiah(entry.amount)}
                        </p>
                      </div>
                      {entry.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                          {entry.description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-400">
                          No. {(safePage - 1) * pageSize + index + 1}
                        </span>
                        <IncomeActions
                          entry={entry}
                          onDetail={setDetailEntry}
                          onEdit={openEditForm}
                          onDelete={setDeleteEntry}
                        />
                      </div>
                    </article>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:px-5">
                  <p className="text-xs text-slate-500">
                    Halaman {safePage} dari {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft aria-hidden="true" size={14} />
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((page) => Math.min(totalPages, page + 1))
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Berikutnya
                      <ArrowRight aria-hidden="true" size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Ringkasan kategori
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Distribusi dari seluruh pemasukan yang tercatat.
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <TrendingUp aria-hidden="true" size={18} />
              </span>
            </div>
            <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {categorySummary.map(([category, amount]) => {
                const percentage = totalIncome
                  ? Math.round((amount / totalIncome) * 100)
                  : 0;
                return (
                  <div key={category}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-600">{category}</span>
                      <span className="text-slate-500">
                        {formatRupiah(amount)} · {percentage}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${category}: ${percentage}%`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <p className="mt-5 text-center text-[11px] text-slate-400">
            Perubahan tersimpan di browser ini dan digunakan bersama Dashboard
            dan Laporan. Data tidak disinkronkan ke perangkat lain.
          </p>
        </main>
      </div>

      {formOpen && (
        <IncomeFormDialog
          key={formEntry?.id ?? "new-income"}
          entry={formEntry}
          categories={incomeCategoryNames}
          initialDate={todayISO}
          onClose={() => {
            setFormOpen(false);
            setFormEntry(null);
          }}
          onSave={handleSave}
        />
      )}

      {detailEntry && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="income-detail-title"
            className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  Detail pemasukan
                </p>
                <h2
                  id="income-detail-title"
                  className="mt-1 text-lg font-bold text-slate-900"
                >
                  {detailEntry.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() => setDetailEntry(null)}
                className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-5 text-2xl font-bold text-emerald-700">
              {formatRupiah(detailEntry.amount)}
            </p>
            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Tanggal</dt>
                <dd className="font-medium text-slate-700">
                  {formatTransactionDate(detailEntry.date)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Kategori</dt>
                <dd className="font-medium text-slate-700">
                  {detailEntry.category}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Keterangan</dt>
                <dd className="max-w-[65%] text-right font-medium text-slate-700">
                  {detailEntry.description || "Tidak ada keterangan"}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => openEditForm(detailEntry)}
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Pencil size={15} />
              Edit pemasukan
            </button>
          </section>
        </div>
      )}

      {deleteEntry && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-income-title"
            className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-sm sm:rounded-2xl sm:p-6"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </span>
            <h2
              id="delete-income-title"
              className="mt-4 text-lg font-bold text-slate-900"
            >
              Hapus pemasukan?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              “{deleteEntry.name}” akan dihapus dari data lokal halaman ini.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteEntry(null)}
                className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
