"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  Car,
  ChevronRight,
  CircleDollarSign,
  Droplets,
  Eye,
  Filter,
  Gift,
  HeartPulse,
  Menu,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";
import { formatTransactionDate } from "@/lib/formatters";
import { DashboardSidebar } from "../dashboard/components/dashboard-sidebar";
import { SummaryCard } from "../dashboard/components/summary-card";
import {
  categoryIconOptions,
  categoryEntries,
  type CategoryEntry,
  type CategoryIconKey,
  type CategoryType,
} from "./data";
import {
  CategoryFormDialog,
  type CategoryFormValues,
} from "./components/category-form-dialog";

const pageSize = 8;
const CATEGORY_STORAGE_KEY = "pembukuan-categories";
type TypeFilter = "Semua" | CategoryType;
type SortOption = "name-asc" | "name-desc";

function isStoredCategoryArray(value: unknown): value is CategoryEntry[] {
  return (
    Array.isArray(value) &&
    value.every((category) => {
      if (!category || typeof category !== "object") return false;
      const record = category as Record<string, unknown>;
      return (
        typeof record.id === "string" &&
        typeof record.name === "string" &&
        (record.type === "Pemasukan" || record.type === "Pengeluaran") &&
        categoryIconOptions.some((option) => option.value === record.icon) &&
        typeof record.description === "string" &&
        typeof record.createdAt === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(record.createdAt)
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

const categoryIconMap: Record<CategoryIconKey, LucideIcon> = {
  briefcase: Briefcase,
  cart: ShoppingCart,
  gift: Gift,
  sparkles: Sparkles,
  trend: ArrowUpRight,
  wallet: Wallet,
  utensils: Utensils,
  car: Car,
  bag: ShoppingBag,
  zap: Zap,
  droplets: Droplets,
  wifi: Wifi,
  heart: HeartPulse,
  store: Store,
  book: BookOpen,
  circle: CircleDollarSign,
};

function CategorySymbol({
  icon,
  size = 18,
}: {
  icon: CategoryIconKey;
  size?: number;
}) {
  const Icon = categoryIconMap[icon];
  return <Icon aria-hidden="true" size={size} />;
}

function TypeBadge({ type }: { type: CategoryType }) {
  const isIncome = type === "Pemasukan";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
        isIncome
          ? "bg-emerald-50 text-emerald-700"
          : "bg-orange-50 text-orange-700"
      }`}
    >
      {type}
    </span>
  );
}

function CategoryActions({
  category,
  onDetail,
  onEdit,
  onDelete,
}: {
  category: CategoryEntry;
  onDetail: (category: CategoryEntry) => void;
  onEdit: (category: CategoryEntry) => void;
  onDelete: (category: CategoryEntry) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Detail ${category.name}`}
        title="Detail"
        onClick={() => onDetail(category)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
      >
        <Eye aria-hidden="true" size={16} />
      </button>
      <button
        type="button"
        aria-label={`Edit ${category.name}`}
        title="Edit"
        onClick={() => onEdit(category)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-amber-50 hover:text-amber-700"
      >
        <Pencil aria-hidden="true" size={16} />
      </button>
      <button
        type="button"
        aria-label={`Hapus ${category.name}`}
        title="Hapus"
        onClick={() => onDelete(category)}
        className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

export default function CategoriesPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [categories, setCategories] = useState(categoryEntries);
  const [categoriesHydrated, setCategoriesHydrated] = useState(false);
  const [categoryStorageError, setCategoryStorageError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("Semua");
  const [sort, setSort] = useState<SortOption>("name-asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formEntry, setFormEntry] = useState<CategoryEntry | null>(null);
  const [detailEntry, setDetailEntry] = useState<CategoryEntry | null>(null);
  const [deleteEntry, setDeleteEntry] = useState<CategoryEntry | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CATEGORY_STORAGE_KEY);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!isStoredCategoryArray(parsed)) {
          throw new Error("Format kategori tersimpan tidak valid.");
        }
        setCategories(parsed);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      setCategoryStorageError(
        `Kategori lokal tidak dapat dibaca atau disimpan: ${message}`,
      );
    } finally {
      setCategoriesHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!categoriesHydrated || categoryStorageError) return;

    try {
      window.localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(categories),
      );
      setCategoryStorageError("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      setCategoryStorageError(`Kategori belum tersimpan di browser: ${message}`);
    }
  }, [categories, categoriesHydrated, categoryStorageError]);

  useEffect(() => {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) !== "true") {
      router.replace("/");
      return;
    }

    setIsReady(true);
  }, [router]);

  function handleLogout() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    router.replace("/");
  }

  const incomeCount = categories.filter(
    (category) => category.type === "Pemasukan",
  ).length;
  const expenseCount = categories.filter(
    (category) => category.type === "Pengeluaran",
  ).length;

  const filteredCategories = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id");
    const result = categories.filter((category) => {
      const matchesSearch = category.name
        .toLocaleLowerCase("id")
        .includes(normalizedSearch);
      const matchesType =
        typeFilter === "Semua" || category.type === typeFilter;
      return matchesSearch && matchesType;
    });

    result.sort((left, right) => {
      const comparison = left.name.localeCompare(right.name, "id");
      return sort === "name-asc" ? comparison : -comparison;
    });

    return result;
  }, [categories, search, typeFilter, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageCategories = filteredCategories.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const hasFilters = Boolean(search || typeFilter !== "Semua");
  const showingFrom = filteredCategories.length
    ? (safePage - 1) * pageSize + 1
    : 0;
  const showingTo = Math.min(
    safePage * pageSize,
    filteredCategories.length,
  );

  function openAddForm() {
    setNotice("");
    setFormEntry(null);
    setFormOpen(true);
  }

  function openEditForm(category: CategoryEntry) {
    setNotice("");
    setDetailEntry(null);
    setFormEntry(category);
    setFormOpen(true);
  }

  function handleSave(values: CategoryFormValues) {
    if (formEntry) {
      setCategories((current) =>
        current.map((category) =>
          category.id === formEntry.id
            ? { ...values, id: category.id, createdAt: category.createdAt }
            : category,
        ),
      );
      setNotice(`Kategori "${values.name}" berhasil diperbarui.`);
    } else {
      setCategories((current) => [
        {
          ...values,
          id: `category-${Date.now()}`,
          createdAt: toLocalISODate(new Date()),
        },
        ...current,
      ]);
      setNotice(`Kategori "${values.name}" berhasil ditambahkan.`);
      setCurrentPage(1);
    }
    setFormOpen(false);
    setFormEntry(null);
  }

  function confirmDelete() {
    if (!deleteEntry) return;
    setCategories((current) =>
      current.filter((category) => category.id !== deleteEntry.id),
    );
    setNotice(`Kategori "${deleteEntry.name}" berhasil dihapus.`);
    setDeleteEntry(null);
  }

  function clearFilters() {
    setSearch("");
    setTypeFilter("Semua");
    setSort("name-asc");
    setCurrentPage(1);
    setNotice("");
  }

  if (!isReady || !categoriesHydrated) {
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
        activeItem="Kategori"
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
                  Manajemen Kategori
                </h1>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                  Atur kategori untuk pencatatan keuangan.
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
                  Manajemen Kategori
                </span>
              </nav>
              <p className="text-sm font-medium text-emerald-700">
                Pengelompokan transaksi
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Manajemen Kategori
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Atur kategori pemasukan dan pengeluaran agar transaksi lebih rapi.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:w-auto"
            >
              <Plus aria-hidden="true" size={17} />
              Tambah Kategori
            </button>
          </div>

          <section
            aria-label="Ringkasan kategori"
            className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 [&>article:last-child]:col-span-2 xl:[&>article:last-child]:col-span-1"
          >
            <SummaryCard
              title="Total seluruh kategori"
              value={String(categories.length)}
              caption="Kategori aktif"
              icon={Tag}
              iconColor="bg-emerald-50 text-emerald-700"
            />
            <SummaryCard
              title="Kategori pemasukan"
              value={String(incomeCount)}
              caption="Jenis pemasukan"
              icon={TrendingUp}
              iconColor="bg-teal-50 text-teal-700"
            />
            <SummaryCard
              title="Kategori pengeluaran"
              value={String(expenseCount)}
              caption="Jenis pengeluaran"
              icon={ArrowDownWideNarrow}
              iconColor="bg-orange-50 text-orange-700"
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
                  <span className="sr-only">Cari nama kategori</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Cari nama kategori..."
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
                className={`mt-4 grid gap-3 sm:grid-cols-2 ${
                  filtersOpen ? "grid" : "hidden sm:grid"
                }`}
              >
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Jenis kategori</span>
                  <select
                    value={typeFilter}
                    onChange={(event) => {
                      const value = event.target.value;
                      setTypeFilter(
                        value === "Pemasukan" || value === "Pengeluaran"
                          ? value
                          : "Semua",
                      );
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="Semua">Semua jenis</option>
                    <option value="Pemasukan">Pemasukan</option>
                    <option value="Pengeluaran">Pengeluaran</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-500">
                  <span>Urutkan nama</span>
                  <select
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value as SortOption);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="name-asc">Nama A–Z</option>
                    <option value="name-desc">Nama Z–A</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <p className="text-xs text-slate-500">
                Menampilkan{" "}
                <span className="font-semibold text-slate-700">
                  {showingFrom}–{showingTo}
                </span>{" "}
                dari {filteredCategories.length} kategori
              </p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <CalendarDays aria-hidden="true" size={14} />
                Data sementara untuk demo
              </p>
            </div>

            {filteredCategories.length === 0 ? (
              <div className="border-t border-slate-100 px-5 py-12 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <ArrowDownWideNarrow aria-hidden="true" size={22} />
                </span>
                <p className="mt-4 text-sm font-semibold text-slate-700">
                  {hasFilters ? "Kategori tidak ditemukan" : "Belum ada kategori"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {hasFilters
                    ? "Coba ubah pencarian atau filter yang digunakan."
                    : "Tambahkan kategori untuk mengelompokkan transaksi."}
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
                    <caption className="sr-only">Daftar kategori</caption>
                    <thead>
                      <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-5 py-3.5">Ikon</th>
                        <th className="px-4 py-3.5">Nama kategori</th>
                        <th className="px-4 py-3.5">Jenis</th>
                        <th className="px-4 py-3.5">Deskripsi</th>
                        <th className="px-4 py-3.5">Tanggal dibuat</th>
                        <th className="px-5 py-3.5 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pageCategories.map((category) => {
                        const isIncome = category.type === "Pemasukan";
                        return (
                          <tr
                            key={category.id}
                            className="transition-colors hover:bg-slate-50/60"
                          >
                            <td className="px-5 py-3.5">
                              <span
                                className={`flex size-9 items-center justify-center rounded-xl ${
                                  isIncome
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-orange-50 text-orange-700"
                                }`}
                              >
                                <CategorySymbol icon={category.icon} />
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">
                              {category.name}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4">
                              <TypeBadge type={category.type} />
                            </td>
                            <td className="max-w-[280px] truncate px-4 py-4 text-xs text-slate-500">
                              {category.description || "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                              {formatTransactionDate(category.createdAt)}
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex justify-center">
                                <CategoryActions
                                  category={category}
                                  onDetail={setDetailEntry}
                                  onEdit={openEditForm}
                                  onDelete={setDeleteEntry}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-slate-100 md:hidden">
                  {pageCategories.map((category, index) => {
                    const isIncome = category.type === "Pemasukan";
                    return (
                      <article
                        key={category.id}
                        className="flex items-start gap-3 p-4"
                      >
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                            isIncome
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          <CategorySymbol icon={category.icon} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-800">
                              {category.name}
                            </p>
                            <TypeBadge type={category.type} />
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {category.description || "Tidak ada deskripsi"}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Dibuat {formatTransactionDate(category.createdAt)} ·{" "}
                            No. {(safePage - 1) * pageSize + index + 1}
                          </p>
                          <div className="mt-2">
                            <CategoryActions
                              category={category}
                              onDetail={setDetailEntry}
                              onEdit={openEditForm}
                              onDelete={setDeleteEntry}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:px-5">
                  <p className="text-xs text-slate-500">
                    Halaman {safePage} dari {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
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

          {categoryStorageError ? (
            <p role="alert" className="mt-5 text-center text-xs text-red-600">
              {categoryStorageError}
            </p>
          ) : (
            <p className="mt-5 text-center text-[11px] text-slate-400">
              Perubahan kategori tersimpan di browser ini dan tidak disinkronkan
              ke perangkat lain.
            </p>
          )}
        </main>
      </div>

      {formOpen && (
        <CategoryFormDialog
          key={formEntry?.id ?? "new-category"}
          entry={formEntry}
          categories={categories}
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
            aria-labelledby="category-detail-title"
            className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ${
                    detailEntry.type === "Pemasukan"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-orange-50 text-orange-700"
                  }`}
                >
                  <CategorySymbol icon={detailEntry.icon} />
                </span>
                <div>
                  <p className="text-xs font-medium text-emerald-700">
                    Detail kategori
                  </p>
                  <h2
                    id="category-detail-title"
                    className="mt-0.5 text-lg font-bold text-slate-900"
                  >
                    {detailEntry.name}
                  </h2>
                </div>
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
            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Jenis</dt>
                <dd>
                  <TypeBadge type={detailEntry.type} />
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Ikon</dt>
                <dd className="font-medium text-slate-700">
                  {detailEntry.icon}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Tanggal dibuat</dt>
                <dd className="font-medium text-slate-700">
                  {formatTransactionDate(detailEntry.createdAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Deskripsi</dt>
                <dd className="max-w-[65%] text-right font-medium text-slate-700">
                  {detailEntry.description || "Tidak ada deskripsi"}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => openEditForm(detailEntry)}
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Pencil size={15} />
              Edit kategori
            </button>
          </section>
        </div>
      )}

      {deleteEntry && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-sm sm:rounded-2xl sm:p-6"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </span>
            <h2
              id="delete-category-title"
              className="mt-4 text-lg font-bold text-slate-900"
            >
              Hapus kategori?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              “{deleteEntry.name}” akan dihapus dari daftar kategori browser ini.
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
