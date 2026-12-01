import { formatRupiah } from "../data";
import type { ExpenseCategory } from "../data";

type ExpenseCategorySummaryProps = {
  categories: ExpenseCategory[];
};

export function ExpenseCategorySummary({
  categories,
}: ExpenseCategorySummaryProps) {
  const total = categories.reduce((sum, category) => sum + category.amount, 0);
  const largestCategory = categories.reduce<ExpenseCategory | undefined>(
    (largest, category) =>
      !largest || category.amount > largest.amount ? category : largest,
    undefined,
  );

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-sm font-bold text-slate-800">
          Ringkasan kategori
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Pengeluaran berdasarkan kategori
        </p>
      </div>

      {largestCategory ? (
        <>
          <div className="mt-4 rounded-xl bg-amber-50/80 p-3.5">
            <p className="text-[11px] font-medium text-amber-800">
              Pengeluaran terbesar
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-slate-800">
                {largestCategory.name}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {formatRupiah(largestCategory.amount)}
              </p>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-slate-100">
            {categories.map((category, index) => {
              const percentage = total
                ? (category.amount / total) * 100
                : 0;

              return (
                <li
                  key={category.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-500">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-700">
                        {category.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {percentage.toLocaleString("id-ID", {
                          maximumFractionDigits: 1,
                        })}
                        % dari pengeluaran
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-slate-800">
                    {formatRupiah(category.amount)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-500">
              Total penggunaan
            </p>
            <p className="text-sm font-bold text-slate-800">
              {formatRupiah(total)}
            </p>
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-xl bg-slate-50 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Belum ada data kategori
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Ringkasan akan muncul setelah transaksi tersedia.
          </p>
        </div>
      )}
    </section>
  );
}
