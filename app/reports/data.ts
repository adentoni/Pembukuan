import type { FinanceTransaction } from "@/lib/demo-finance-data";

export type ReportPeriod =
  | "today"
  | "week"
  | "month"
  | "previous-month"
  | "year"
  | "custom";

export type DateRange = {
  start: string;
  end: string;
};

export function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseISODate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function getDateRange(
  period: ReportPeriod,
  customStart: string,
  customEnd: string,
  today = new Date(),
): DateRange {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);

  switch (period) {
    case "today":
      break;
    case "week":
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
      break;
    case "month":
      start.setDate(1);
      break;
    case "previous-month":
      start.setDate(1);
      start.setMonth(start.getMonth() - 1);
      end.setDate(0);
      break;
    case "year":
      start.setMonth(0, 1);
      break;
    case "custom":
      return {
        start: customStart || toISODate(new Date(today.getFullYear(), today.getMonth(), 1)),
        end: customEnd || toISODate(today),
      };
  }

  return { start: toISODate(start), end: toISODate(end) };
}

export function formatReportDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parseISODate(value));
}

export function formatRangeLabel(range: DateRange) {
  return `${formatReportDate(range.start)} – ${formatReportDate(range.end)}`;
}

export function filterTransactionsByRange(
  transactions: FinanceTransaction[],
  range: DateRange,
) {
  return transactions.filter(
    (transaction) =>
      transaction.date >= range.start && transaction.date <= range.end,
  );
}

export function getRangeSummary(
  range: DateRange,
  sourceTransactions: FinanceTransaction[],
) {
  const transactions = filterTransactionsByRange(sourceTransactions, range);
  const income = transactions.reduce(
    (total, transaction) =>
      transaction.type === "Pemasukan" ? total + transaction.amount : total,
    0,
  );
  const expense = transactions.reduce(
    (total, transaction) =>
      transaction.type === "Pengeluaran" ? total + transaction.amount : total,
    0,
  );
  const endingBalance = sourceTransactions.reduce(
    (balance, transaction) =>
      transaction.date <= range.end
        ? balance +
          (transaction.type === "Pemasukan"
            ? transaction.amount
            : -transaction.amount)
        : balance,
    0,
  );

  return {
    income,
    expense,
    difference: income - expense,
    endingBalance,
    transactions,
  };
}

export function getRunningBalanceRows(
  range: DateRange,
  sourceTransactions: FinanceTransaction[],
) {
  let balance = sourceTransactions
    .filter((transaction) => transaction.date < range.start)
    .reduce(
      (total, transaction) =>
        total +
        (transaction.type === "Pemasukan"
          ? transaction.amount
          : -transaction.amount),
      0,
    );

  return filterTransactionsByRange(sourceTransactions, range)
    .slice()
    .sort(
      (left, right) =>
        left.date.localeCompare(right.date) || left.id.localeCompare(right.id),
    )
    .map((transaction) => {
      balance +=
        transaction.type === "Pemasukan"
          ? transaction.amount
          : -transaction.amount;
      return { ...transaction, balance };
    })
    .reverse();
}

export function getExpenseCategoryTotals(transactions: FinanceTransaction[]) {
  const totals = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type === "Pengeluaran") {
      totals.set(
        transaction.category,
        (totals.get(transaction.category) ?? 0) + transaction.amount,
      );
    }
  }

  return Array.from(totals, ([name, value]) => ({ name, value })).sort(
    (left, right) => right.value - left.value,
  );
}
