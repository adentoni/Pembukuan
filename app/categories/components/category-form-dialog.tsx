"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type {
  CategoryEntry,
  CategoryType,
} from "../data";
import { categoryIconOptions } from "../data";

export type CategoryFormValues = Pick<
  CategoryEntry,
  "name" | "type" | "icon" | "description"
>;

type CategoryFormDialogProps = {
  entry: CategoryEntry | null;
  categories: CategoryEntry[];
  onClose: () => void;
  onSave: (values: CategoryFormValues) => void;
};

export function CategoryFormDialog({
  entry,
  categories,
  onClose,
  onSave,
}: CategoryFormDialogProps) {
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const typeValue = String(formData.get("type") ?? "");
    const iconValue = String(formData.get("icon") ?? "");
    const type: CategoryType | null =
      typeValue === "Pemasukan" || typeValue === "Pengeluaran"
        ? typeValue
        : null;
    const icon = categoryIconOptions.find(
      (option) => option.value === iconValue,
    )?.value;

    if (!name || !type || !icon) {
      setError("Nama, jenis, dan ikon kategori wajib diisi.");
      return;
    }

    const normalizedName = name.toLocaleLowerCase("id");
    const duplicate = categories.some(
      (category) =>
        category.id !== entry?.id &&
        category.type === type &&
        category.name.toLocaleLowerCase("id") === normalizedName,
    );

    if (duplicate) {
      setError(`Kategori "${name}" sudah ada pada jenis ${type}.`);
      return;
    }

    onSave({
      name,
      type,
      icon,
      description: String(formData.get("description") ?? "").trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="category-form-title"
              className="text-lg font-bold text-slate-900"
            >
              {entry ? "Edit kategori" : "Tambah kategori"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Perubahan hanya disimpan sementara di halaman ini.
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup formulir"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-1.5 text-sm font-medium text-slate-600">
            <span>Nama kategori *</span>
            <input
              name="name"
              required
              maxLength={60}
              defaultValue={entry?.name ?? ""}
              placeholder="Contoh: Kebutuhan rumah"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-medium text-slate-600">
              <span>Jenis kategori *</span>
              <select
                name="type"
                required
                defaultValue={entry?.type ?? ""}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-emerald-600"
              >
                <option value="" disabled>
                  Pilih jenis
                </option>
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-600">
              <span>Ikon kategori *</span>
              <select
                name="icon"
                required
                defaultValue={entry?.icon ?? "wallet"}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-emerald-600"
              >
                {categoryIconOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-sm font-medium text-slate-600">
            <span>Deskripsi kategori</span>
            <textarea
              name="description"
              rows={3}
              maxLength={250}
              defaultValue={entry?.description ?? ""}
              placeholder="Jelaskan penggunaan kategori (opsional)"
              className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-11 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Simpan
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
