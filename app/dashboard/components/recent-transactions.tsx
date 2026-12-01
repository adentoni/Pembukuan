import {
  ArrowDownRight,
  ArrowUpRight,
  CircleCheck,
  Clock3,
  ReceiptText,
} from "lucide-react";
import { formatRupiah } from "../data";
import type { Transaction } from "../data";

type RecentTransactionsProps = {
  transactions: Transaction[];
};

export function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Transaksi terbaru
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Ringkasan aktivitas keuangan Anda
          </p>
        </div>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden">
        {transactions.length === 0 ? (
          <li className="px-4 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Belum ada transaksi
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Transaksi yang dicatat akan muncul di sini.
            </p>
          </li>
        ) : (
          transactions.map((transaction) => {
            const isIncome = transaction.type === "Pemasukan";
            const TypeIcon = isIncome ? ArrowDownRight : ArrowUpRight;
            const StatusIcon =
              transaction.status === "Berhasil" ? CircleCheck : Clock3;

            return (
              <li
                key={transaction.id}
                className="flex items-start gap-3 px-4 py-4"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
                    isIncome
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <TypeIcon aria-hidden="true" size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {transaction.description}
                    </p>
                    <p
                      className={`shrink-0 text-xs font-semibold ${
                        isIncome ? "text-emerald-700" : "text-slate-700"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatRupiah(transaction.amount)}
                    </p>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {transaction.category} · {transaction.date}
                  </p>
                  <span
                    className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${
                      transaction.status === "Berhasil"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <StatusIcon aria-hidden="true" size={12} />
                    {transaction.status}
                  </span>
                </div>
              </li>
            );
          })
        )}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[790px] text-left">
          <caption className="sr-only">Daftar transaksi terbaru</caption>
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="px-6 py-3 font-semibold">Tanggal</th>
              <th className="px-4 py-3 font-semibold">Nama transaksi</th>
              <th className="px-4 py-3 font-semibold">Kategori</th>
              <th className="px-4 py-3 font-semibold">Jenis</th>
              <th className="px-6 py-3 text-right font-semibold">Nominal</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center">
                  <ReceiptText
                    aria-hidden="true"
                    className="mx-auto text-slate-300"
                    size={28}
                  />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    Belum ada transaksi
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Transaksi yang dicatat akan muncul di sini.
                  </p>
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => {
                const isIncome = transaction.type === "Pemasukan";
                const TypeIcon = isIncome ? ArrowDownRight : ArrowUpRight;
                const StatusIcon =
                  transaction.status === "Berhasil" ? CircleCheck : Clock3;

                return (
                  <tr
                    key={transaction.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                      {transaction.date}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">
                      {transaction.description}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                      {transaction.category}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          isIncome
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <TypeIcon aria-hidden="true" size={13} />
                        {transaction.type}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-6 py-4 text-right text-sm font-semibold ${
                        isIncome ? "text-emerald-700" : "text-slate-700"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatRupiah(transaction.amount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          transaction.status === "Berhasil"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <StatusIcon aria-hidden="true" size={13} />
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
