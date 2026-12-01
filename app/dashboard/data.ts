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

export type ExpenseCategory = {
  id: string;
  name: string;
  amount: number;
};

export type DashboardData = {
  expenseCategories: ExpenseCategory[];
  recentTransactions: Transaction[];
  dashboardTotals: {
    income: number;
    expense: number;
    transactionCount: number;
  };
  currentDemoMonthTotals: {
    month: string;
    income: number;
    expense: number;
  };
};

export function getDashboardData(
  transactions: FinanceTransaction[],
): DashboardData {
  const transactionsByDate = [...transactions].sort((left, right) =>
    right.date.localeCompare(left.date),
  );
  const currentDate = new Date();
  const currentMonthTransactions = transactions.filter((transaction) => {
    const date = new Date(`${transaction.date}T12:00:00`);
    return (
      date.getFullYear() === currentDate.getFullYear() &&
      date.getMonth() === currentDate.getMonth()
    );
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
    ([name, amount]) => ({
      id: name.toLocaleLowerCase("id").replace(/\s+/g, "-"),
      name,
      amount,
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
    expenseCategories,
    recentTransactions,
    dashboardTotals,
    currentDemoMonthTotals: {
      month: new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
      }).format(currentDate),
      income: currentMonthTransactions.reduce(
        (sum, transaction) =>
          transaction.type === "Pemasukan" ? sum + transaction.amount : sum,
        0,
      ),
      expense: currentMonthTransactions.reduce(
        (sum, transaction) =>
          transaction.type === "Pengeluaran" ? sum + transaction.amount : sum,
        0,
      ),
    },
  };
}

export const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
