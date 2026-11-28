import type { LucideIcon } from "lucide-react";

type SummaryCardProps = {
  title: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconColor: string;
  trend?: string;
};

export function SummaryCard({
  title,
  value,
  caption,
  icon: Icon,
  iconColor,
  trend,
}: SummaryCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-[22px] font-bold tracking-tight text-slate-900 sm:text-2xl">
            {value}
          </p>
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
        >
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
      <div className="mt-4 flex min-h-5 items-center gap-2 text-xs">
        {trend && (
          <span className="rounded-md bg-emerald-50 px-1.5 py-1 font-semibold text-emerald-700">
            {trend}
          </span>
        )}
        <span className="text-slate-400">{caption}</span>
      </div>
    </article>
  );
}
