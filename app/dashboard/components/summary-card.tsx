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
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-xs font-medium text-slate-500 sm:text-sm">
          {title}
        </p>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-10 sm:rounded-xl ${iconColor}`}
        >
          <Icon aria-hidden="true" size={18} />
        </span>
      </div>
      <p className="mt-3 break-words text-[clamp(0.875rem,4vw,1rem)] font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
        {value}
      </p>
      <div className="mt-2 flex min-h-5 flex-wrap items-center gap-2 text-[11px] sm:mt-4 sm:text-xs">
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
