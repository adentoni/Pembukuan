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

          <div className="mt-5 space-y-4">
            {categories.map((category) => {
              const percentage = total
                ? (category.amount / total) * 100
                : 0;

              return (
                <div key={category.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-slate-600">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="truncate">{category.name}</span>
                    </span>
                    <span className="shrink-0 text-slate-500">
                      {percentage.toLocaleString("id-ID", {
                        maximumFractionDigits: 1,
                      })}
                      %
                    </span>
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                    role="img"
                    aria-label={`${category.name}: ${percentage.toLocaleString(
                      "id-ID",
                      { maximumFractionDigits: 1 },
                    )}%`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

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
