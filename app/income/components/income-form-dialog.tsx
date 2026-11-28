"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { IncomeEntry } from "../data";

export type IncomeFormValues = Omit<IncomeEntry, "id">;

type IncomeFormDialogProps = {
  entry: IncomeEntry | null;
  categories: string[];
  initialDate: string;
  onClose: () => void;
  onSave: (values: IncomeFormValues) => void;
};

export function IncomeFormDialog({
  entry,
  categories,
  initialDate,
  onClose,
  onSave,
}: IncomeFormDialogProps) {
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const amount = Number(formData.get("amount"));
    const name = String(formData.get("name") ?? "").trim();
    const category = String(formData.get("category") ?? "");
    const date = String(formData.get("date") ?? "");

    if (!name || !category || !date || !Number.isFinite(amount) || amount <= 0) {
      setError("Lengkapi semua kolom wajib dan masukkan nominal lebih dari nol.");
      return;
    }

    onSave({
      name,
      category,
      amount,
      date,
      description: String(formData.get("description") ?? "").trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="income-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="income-form-title" className="text-lg font-bold text-slate-900">
              {entry ? "Edit pemasukan" : "Tambah pemasukan"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Data hanya disimpan sementara di halaman ini.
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
            <span>Nama pemasukan *</span>
            <input
              name="name"
              required
              maxLength={100}
              defaultValue={entry?.name ?? ""}
              placeholder="Contoh: Gaji bulanan"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-medium text-slate-600">
              <span>Kategori pemasukan *</span>
              <select
                name="category"
                required
                defaultValue={entry?.category ?? ""}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-emerald-600"
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-600">
              <span>Nominal (Rp) *</span>
              <input
                name="amount"
                type="number"
                required
                min="1"
                step="1"
                defaultValue={entry?.amount ?? ""}
                placeholder="0"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-sm font-medium text-slate-600">
            <span>Tanggal *</span>
            <input
              name="date"
              type="date"
              required
              defaultValue={entry?.date ?? initialDate}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-600"
            />
          </label>

          <label className="block space-y-1.5 text-sm font-medium text-slate-600">
            <span>Keterangan tambahan</span>
            <textarea
              name="description"
              rows={3}
              maxLength={300}
              defaultValue={entry?.description ?? ""}
              placeholder="Tambahkan keterangan (opsional)"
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
