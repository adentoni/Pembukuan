import type { FinanceTransaction } from "@/lib/demo-finance-data";

export type TransactionType = "Pemasukan" | "Pengeluaran";
export type TransactionStatus = "Berhasil" | "Menunggu";

export type Transaction = {
  id: string;
  date: string;
  description: string;
  category: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
};

export type MonthlyFinance = {
  month: string;
  income: number;
  expense: number;
};

export type ExpenseCategory = {
  id: string;
  name: string;
  amount: number;
  color: string;
};

export type DashboardData = {
  monthlyFinance: MonthlyFinance[];
  expenseCategories: ExpenseCategory[];
  recentTransactions: Transaction[];
  dashboardTotals: {
    income: number;
    expense: number;
    transactionCount: number;
  };
  currentDemoMonthTotals: MonthlyFinance;
};

const categoryColors = ["#4bb7e5", "#70d0d5", "#598bc5", "#9a91df", "#55c1a9"];

export function getDashboardData(
  transactions: FinanceTransaction[],
): DashboardData {
  const transactionsByDate = [...transactions].sort((left, right) =>
    right.date.localeCompare(left.date),
  );
  const currentDate = new Date();

  const monthlyFinance = Array.from({ length: 12 }, (_, index) => {
    const monthDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - (11 - index),
      1,
    );
    const monthTransactions = transactions.filter((transaction) => {
      const date = new Date(`${transaction.date}T12:00:00`);
      return (
        date.getFullYear() === monthDate.getFullYear() &&
        date.getMonth() === monthDate.getMonth()
      );
    });

    return {
      month: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(
        monthDate,
      ),
      income: monthTransactions.reduce(
        (sum, transaction) =>
          transaction.type === "Pemasukan" ? sum + transaction.amount : sum,
        0,
      ),
      expense: monthTransactions.reduce(
        (sum, transaction) =>
          transaction.type === "Pengeluaran" ? sum + transaction.amount : sum,
        0,
      ),
    };
  });

  const categoryTotals = transactions.reduce<Map<string, number>>(
    (totals, transaction) => {
      if (transaction.type === "Pengeluaran") {
        totals.set(
          transaction.category,
          (totals.get(transaction.category) ?? 0) + transaction.amount,
        );
      }
      return totals;
    },
    new Map(),
  );

  const expenseCategories: ExpenseCategory[] = Array.from(
    categoryTotals,
    ([name, amount], index) => ({
      id: name.toLocaleLowerCase("id").replace(/\s+/g, "-"),
      name,
      amount,
      color: categoryColors[index % categoryColors.length],
    }),
  ).sort((left, right) => right.amount - left.amount);

  const recentTransactions: Transaction[] = transactionsByDate
    .slice(0, 5)
    .map((transaction) => ({
      id: transaction.id,
      date: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(`${transaction.date}T12:00:00`)),
      description: transaction.name,
      category: transaction.category,
      type: transaction.type,
      amount: transaction.amount,
      status: "Berhasil",
    }));

  const dashboardTotals = {
    income: transactions.reduce(
      (sum, transaction) =>
        transaction.type === "Pemasukan" ? sum + transaction.amount : sum,
      0,
    ),
    expense: transactions.reduce(
      (sum, transaction) =>
        transaction.type === "Pengeluaran" ? sum + transaction.amount : sum,
      0,
    ),
    transactionCount: transactions.length,
  };

  return {
    monthlyFinance,
    expenseCategories,
    recentTransactions,
    dashboardTotals,
    currentDemoMonthTotals:
      monthlyFinance[monthlyFinance.length - 1] ?? {
        month: "",
        income: 0,
        expense: 0,
      },
  };
}

export const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatCompactRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
