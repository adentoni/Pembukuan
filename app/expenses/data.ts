import { demoFinanceTransactions } from "@/lib/demo-finance-data";

export type ExpenseEntry = {
  id: string;
  date: string;
  name: string;
  category: string;
  amount: number;
  paymentMethod: string;
  description: string;
};

export const expenseCategories = Array.from(
  new Set(
    demoFinanceTransactions
      .filter((transaction) => transaction.type === "Pengeluaran")
      .map((transaction) => transaction.category),
  ),
).sort((left, right) => left.localeCompare(right, "id"));

export const paymentMethods = [
  "Tunai",
  "Transfer bank",
  "E-wallet",
  "Kartu debit",
];

export const expenseEntries: ExpenseEntry[] = demoFinanceTransactions
  .filter((transaction) => transaction.type === "Pengeluaran")
  .map(({ id, date, name, category, amount, description, paymentMethod }) => ({
    id,
    date,
    name,
    category,
    amount,
    description,
    paymentMethod: paymentMethod ?? "Tunai",
  }));
