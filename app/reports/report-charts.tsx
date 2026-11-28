"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/formatters";
import type { ReportChartPoint } from "./data";

type ExpenseCategoryPoint = {
  name: string;
  value: number;
};

type ReportChartsProps = {
  data: ReportChartPoint[];
  categories: ExpenseCategoryPoint[];
};

const categoryColors = [
  "#4bb7e5",
  "#78d3d5",
  "#598bc5",
  "#9a91df",
  "#e99e7d",
  "#55c1a9",
  "#f0b65c",
];

const chartTooltipStyle = {
  backgroundColor: "#102b45",
  border: "1px solid #31536e",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#eaf4fb",
  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.28)",
};

const currencyTooltipFormatter = (
  value: number | string | readonly (number | string)[] | undefined,
) =>
  formatRupiah(
    Number(Array.isArray(value) ? (value[0] ?? 0) : (value ?? 0)),
  );

export function ReportCharts({ data, categories }: ReportChartsProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-bold text-slate-800">
          Pemasukan dan pengeluaran
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Perbandingan arus kas pada periode terpilih
        </p>
        <div className="mt-5 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#294a64" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a7bfd1", fontSize: 10 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a7bfd1", fontSize: 10 }}
                tickFormatter={(value: number) =>
                  new Intl.NumberFormat("id-ID", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(value)
                }
              />
              <Tooltip
                formatter={currencyTooltipFormatter}
                contentStyle={chartTooltipStyle}
              />
              <Bar dataKey="income" name="Pemasukan" fill="#4bb7e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Pengeluaran" fill="#f0b65c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex items-center justify-center gap-5 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-700" /> Pemasukan
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-amber-400" /> Pengeluaran
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-bold text-slate-800">Perkembangan saldo</h2>
        <p className="mt-1 text-xs text-slate-500">
          Saldo berjalan dari transaksi sebelum periode hingga akhir periode
        </p>
        <div className="mt-5 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#294a64" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a7bfd1", fontSize: 10 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a7bfd1", fontSize: 10 }}
                tickFormatter={(value: number) =>
                  new Intl.NumberFormat("id-ID", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(value)
                }
              />
              <Tooltip
                formatter={currencyTooltipFormatter}
                contentStyle={chartTooltipStyle}
              />
              <Line
                type="monotone"
                dataKey="balance"
                name="Saldo"
                stroke="#4bb7e5"
                strokeWidth={3}
                dot={{ r: 3, fill: "#4bb7e5", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
        <h2 className="text-sm font-bold text-slate-800">
          Pengeluaran berdasarkan kategori
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Proporsi kategori pengeluaran pada periode terpilih
        </p>
        {categories.length ? (
          <div className="mt-4 grid items-center gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={66}
                    outerRadius={104}
                    paddingAngle={3}
                  >
                    {categories.map((category, index) => (
                      <Cell
                        key={category.name}
                        fill={categoryColors[index % categoryColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={currencyTooltipFormatter}
                    contentStyle={chartTooltipStyle}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {categories.map((category, index) => (
                <li
                  key={category.name}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-3"
                >
                  <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          categoryColors[index % categoryColors.length],
                      }}
                    />
                    <span className="truncate">{category.name}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-slate-800">
                    {formatRupiah(category.value)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
            Tidak ada data pengeluaran pada periode ini.
          </div>
        )}
      </section>
    </div>
  );
}
