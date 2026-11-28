"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  demoFinanceTransactions,
  type FinanceTransaction,
} from "@/lib/demo-finance-data";

const STORAGE_KEY = "pembukuan-finance-transactions";

type NewFinanceTransaction = Omit<FinanceTransaction, "id">;

type FinanceStoreValue = {
  transactions: FinanceTransaction[];
  isHydrated: boolean;
  addTransaction: (transaction: NewFinanceTransaction) => void;
  updateTransaction: (
    id: string,
    transaction: NewFinanceTransaction,
  ) => void;
  deleteTransaction: (id: string) => void;
};

const FinanceStoreContext = createContext<FinanceStoreValue | null>(null);

function isFinanceTransactionArray(
  value: unknown,
): value is FinanceTransaction[] {
  return (
    Array.isArray(value) &&
    value.every(
      (transaction) =>
        transaction !== null &&
        typeof transaction === "object" &&
        typeof transaction.id === "string" &&
        typeof transaction.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(transaction.date) &&
        typeof transaction.name === "string" &&
        typeof transaction.category === "string" &&
        (transaction.type === "Pemasukan" ||
          transaction.type === "Pengeluaran") &&
        typeof transaction.amount === "number" &&
        Number.isFinite(transaction.amount) &&
        transaction.amount > 0 &&
        typeof transaction.description === "string" &&
        (transaction.paymentMethod === undefined ||
          typeof transaction.paymentMethod === "string"),
    )
  );
}

function describeError(error: unknown) {
  return error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
}

export function FinanceStoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [transactions, setTransactions] = useState<FinanceTransaction[]>(
    demoFinanceTransactions,
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!isFinanceTransactionArray(parsed)) {
          throw new Error("Format data transaksi tersimpan tidak valid.");
        }
        setTransactions(parsed);
      }
      setCanPersist(true);
    } catch (error) {
      setStorageError(
        `Data lokal tidak dapat dibaca atau disimpan: ${describeError(error)}`,
      );
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated || !canPersist) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      setStorageError("");
    } catch (error) {
      setStorageError(
        `Perubahan belum tersimpan di browser: ${describeError(error)}`,
      );
    }
  }, [transactions, isHydrated, canPersist]);

  const addTransaction = useCallback(
    (transaction: NewFinanceTransaction) => {
      setTransactions((current) => [
        { ...transaction, id: `trx-${window.crypto.randomUUID()}` },
        ...current,
      ]);
    },
    [],
  );

  const updateTransaction = useCallback(
    (id: string, transaction: NewFinanceTransaction) => {
      setTransactions((current) =>
        current.map((entry) =>
          entry.id === id ? { ...transaction, id } : entry,
        ),
      );
    },
    [],
  );

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((current) =>
      current.filter((transaction) => transaction.id !== id),
    );
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      isHydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    }),
    [
      transactions,
      isHydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    ],
  );

  return (
    <FinanceStoreContext.Provider value={value}>
      {children}
      {storageError && (
        <p
          role="alert"
          className="fixed bottom-4 right-4 z-[60] max-w-md rounded-xl border border-amber-200 bg-white px-4 py-3 text-xs font-medium text-amber-900 shadow-lg"
        >
          {storageError}
        </p>
      )}
    </FinanceStoreContext.Provider>
  );
}

export function useFinanceStore() {
  const store = useContext(FinanceStoreContext);
  if (!store) {
    throw new Error(
      "useFinanceStore harus digunakan di dalam FinanceStoreProvider.",
    );
  }
  return store;
}
