import { demoFinanceTransactions } from "@/lib/demo-finance-data";

export type IncomeEntry = {
  id: string;
  date: string;
  name: string;
  category: string;
  amount: number;
  description: string;
};

export const incomeCategories = Array.from(
  new Set(
    demoFinanceTransactions
      .filter((transaction) => transaction.type === "Pemasukan")
      .map((transaction) => transaction.category),
  ),
).sort((left, right) => left.localeCompare(right, "id"));

export const incomeEntries: IncomeEntry[] = demoFinanceTransactions
  .filter((transaction) => transaction.type === "Pemasukan")
  .map(({ id, date, name, category, amount, description }) => ({
    id,
    date,
    name,
    category,
    amount,
    description,
  }));
