"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactRupiah, formatRupiah } from "../data";
import type { MonthlyFinance } from "../data";

type FinanceChartProps = {
  data: MonthlyFinance[];
};

type TooltipEntry = {
  color?: string;
  name?: string;
  value?: number;
};

function FinanceTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-lg">
      <p className="mb-2 text-xs font-semibold text-slate-700">{label}</p>
      {payload.map((entry) => (
        <p
          key={entry.name}
          className="py-0.5 text-xs"
          style={{ color: entry.color }}
        >
          {entry.name}: {formatRupiah(Number(entry.value ?? 0))}
        </p>
      ))}
    </div>
  );
}

export function FinanceChart({ data }: FinanceChartProps) {
  const [period, setPeriod] = useState<6 | 12>(6);
  const visibleData = data.slice(-period);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Arus kas bulanan
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Perbandingan pemasukan dan pengeluaran
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-500">
          <span className="sr-only">Periode grafik</span>
          <select
            aria-label="Periode grafik"
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value === "12" ? 12 : 6)
            }
            className="h-9 cursor-pointer bg-transparent font-medium text-slate-600 outline-none"
          >
            <option value={6}>6 bulan terakhir</option>
            <option value={12}>12 bulan terakhir</option>
          </select>
        </label>
      </div>

      <div
        role="img"
        aria-label="Grafik pemasukan dan pengeluaran selama enam bulan terakhir"
        className="h-[270px] w-full sm:h-[300px]"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={visibleData}
            margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
            barGap={5}
          >
            <CartesianGrid
              stroke="#294a64"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#a7bfd1", fontSize: 11 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#a7bfd1", fontSize: 10 }}
              tickFormatter={(value: number) => formatCompactRupiah(value)}
            />
            <Tooltip
              content={<FinanceTooltip />}
              cursor={{ fill: "#173a54" }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                fontSize: "11px",
                paddingBottom: "14px",
                color: "#b7ccdc",
              }}
            />
            <Bar
              dataKey="income"
              name="Pemasukan"
              fill="#4bb7e5"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="expense"
              name="Pengeluaran"
              fill="#f0b65c"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
