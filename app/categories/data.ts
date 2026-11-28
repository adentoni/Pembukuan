export type CategoryType = "Pemasukan" | "Pengeluaran";

export type CategoryIconKey =
  | "briefcase"
  | "cart"
  | "gift"
  | "sparkles"
  | "trend"
  | "wallet"
  | "utensils"
  | "car"
  | "bag"
  | "zap"
  | "droplets"
  | "wifi"
  | "heart"
  | "store"
  | "book"
  | "circle";

export type CategoryEntry = {
  id: string;
  name: string;
  type: CategoryType;
  icon: CategoryIconKey;
  description: string;
  createdAt: string;
};

export const categoryIconOptions: {
  value: CategoryIconKey;
  label: string;
}[] = [
  { value: "briefcase", label: "Pekerjaan" },
  { value: "cart", label: "Keranjang belanja" },
  { value: "gift", label: "Hadiah" },
  { value: "sparkles", label: "Lainnya" },
  { value: "trend", label: "Investasi" },
  { value: "wallet", label: "Dompet" },
  { value: "utensils", label: "Makanan" },
  { value: "car", label: "Transportasi" },
  { value: "bag", label: "Belanja" },
  { value: "zap", label: "Listrik" },
  { value: "droplets", label: "Air" },
  { value: "wifi", label: "Internet" },
  { value: "heart", label: "Kesehatan" },
  { value: "store", label: "Operasional" },
  { value: "book", label: "Pendidikan" },
  { value: "circle", label: "Umum" },
];

export const categoryEntries: CategoryEntry[] = [
  {
    id: "category-income-01",
    name: "Gaji",
    type: "Pemasukan",
    icon: "briefcase",
    description: "Pendapatan rutin dari pekerjaan.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-income-02",
    name: "Penjualan",
    type: "Pemasukan",
    icon: "cart",
    description: "Pemasukan dari penjualan produk atau jasa.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-income-03",
    name: "Bonus",
    type: "Pemasukan",
    icon: "gift",
    description: "Bonus, insentif, atau hadiah.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-income-04",
    name: "Freelance",
    type: "Pemasukan",
    icon: "sparkles",
    description: "Pendapatan dari pekerjaan lepas.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-income-05",
    name: "Investasi",
    type: "Pemasukan",
    icon: "trend",
    description: "Hasil investasi dan pengembangan aset.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-income-06",
    name: "Pendapatan lainnya",
    type: "Pemasukan",
    icon: "wallet",
    description: "Pemasukan di luar kategori utama.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-01",
    name: "Makanan",
    type: "Pengeluaran",
    icon: "utensils",
    description: "Makanan dan minuman sehari-hari.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-02",
    name: "Transportasi",
    type: "Pengeluaran",
    icon: "car",
    description: "Biaya perjalanan, bensin, dan parkir.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-03",
    name: "Belanja",
    type: "Pengeluaran",
    icon: "bag",
    description: "Belanja kebutuhan rumah dan pribadi.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-04",
    name: "Tagihan listrik",
    type: "Pengeluaran",
    icon: "zap",
    description: "Pembayaran pemakaian listrik.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-05",
    name: "Tagihan air",
    type: "Pengeluaran",
    icon: "droplets",
    description: "Pembayaran pemakaian air.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-06",
    name: "Internet",
    type: "Pengeluaran",
    icon: "wifi",
    description: "Paket internet dan komunikasi.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-07",
    name: "Kesehatan",
    type: "Pengeluaran",
    icon: "heart",
    description: "Biaya kesehatan dan perawatan.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-08",
    name: "Operasional",
    type: "Pengeluaran",
    icon: "store",
    description: "Biaya operasional usaha atau kantor.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-09",
    name: "Pendidikan",
    type: "Pengeluaran",
    icon: "book",
    description: "Biaya belajar dan pendidikan.",
    createdAt: "2026-10-01",
  },
  {
    id: "category-expense-10",
    name: "Pengeluaran lainnya",
    type: "Pengeluaran",
    icon: "circle",
    description: "Pengeluaran di luar kategori utama.",
    createdAt: "2026-10-01",
  },
];
