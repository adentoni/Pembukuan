"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronRight,
  CircleHelp,
  Eye,
  EyeOff,
  Info,
  Menu,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import packageInfo from "@/package.json";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";
import { DashboardSidebar } from "../dashboard/components/dashboard-sidebar";

type SettingsSection = "profile" | "security" | "preferences" | "about";
type Notice = { message: string; tone: "success" | "error" };

type ProfileValues = {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
};

type Preferences = {
  dateFormat: string;
  density: "comfortable" | "compact";
  notifications: boolean;
};

const initialProfile: ProfileValues = {
  fullName: "Pengguna Demo",
  email: "demo@pembukuan.local",
  phone: "",
  businessName: "",
};

const initialPreferences: Preferences = {
  dateFormat: "DD MMM YYYY",
  density: "comfortable",
  notifications: true,
};

const settingsSections = [
  {
    id: "profile",
    label: "Profil Pengguna",
    description: "Informasi akun dan usaha",
    icon: UserRound,
  },
  {
    id: "security",
    label: "Keamanan Akun",
    description: "Pengaturan kata sandi",
    icon: ShieldCheck,
  },
  {
    id: "preferences",
    label: "Preferensi Aplikasi",
    description: "Format dan tampilan",
    icon: SlidersHorizontal,
  },
  {
    id: "about",
    label: "Informasi Aplikasi",
    description: "Versi dan keterangan",
    icon: Info,
  },
] as const;

const inputClassName =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

const passwordRules = [
  { label: "Minimal 8 karakter", test: (value: string) => value.length >= 8 },
  { label: "Huruf besar", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Huruf kecil", test: (value: string) => /[a-z]/.test(value) },
  { label: "Angka", test: (value: string) => /\d/.test(value) },
  {
    label: "Simbol",
    test: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
];

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="block space-y-1.5 text-sm font-medium text-slate-600">
      <label htmlFor={id}>{label}</label>
      <span className="relative block">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          className={`${inputClassName} pr-12`}
          required
        />
        <button
          type="button"
          aria-label={visible ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-400 transition hover:text-emerald-700"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function FormActions({
  onCancel,
  saveLabel = "Simpan Perubahan",
}: {
  onCancel: () => void;
  saveLabel?: string;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
      >
        <RotateCcw size={15} />
        Batal
      </button>
      <button
        type="submit"
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
      >
        <Save size={15} />
        {saveLabel}
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("profile");
  const [profile, setProfile] = useState<ProfileValues>(initialProfile);
  const [savedProfile, setSavedProfile] =
    useState<ProfileValues>(initialProfile);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [savedAvatar, setSavedAvatar] = useState("");
  const [preferences, setPreferences] =
    useState<Preferences>(initialPreferences);
  const [savedPreferences, setSavedPreferences] =
    useState<Preferences>(initialPreferences);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) !== "true") {
      router.replace("/");
      return;
    }

    setIsReady(true);
  }, [router]);

  function showNotice(message: string, tone: Notice["tone"] = "success") {
    setNotice({ message, tone });
  }

  function logout() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    router.replace("/");
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!acceptedTypes.includes(file.type)) {
      showNotice("Pilih foto berformat JPG, PNG, atau WebP.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showNotice("Ukuran foto maksimal 2 MB.", "error");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
        setNotice(null);
      }
    };
    reader.onerror = () =>
      showNotice("Foto tidak dapat dibaca. Silakan coba file lain.", "error");
    reader.readAsDataURL(file);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = profile.email.trim();
    const normalizedName = profile.fullName.trim();
    const normalizedPhone = profile.phone.trim();

    if (!normalizedName || !normalizedEmail) {
      showNotice("Nama lengkap dan email wajib diisi.", "error");
      return;
    }

    if (
      normalizedPhone &&
      !/^[0-9+()\-\s]{8,20}$/.test(normalizedPhone)
    ) {
      showNotice("Periksa format nomor telepon (8-20 karakter).", "error");
      return;
    }

    const nextProfile = {
      ...profile,
      fullName: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      businessName: profile.businessName.trim(),
    };
    setProfile(nextProfile);
    setSavedProfile(nextProfile);
    setSavedAvatar(avatarPreview);
    showNotice("Perubahan profil disimpan sementara di halaman ini.");
  }

  function cancelProfileChanges() {
    setProfile(savedProfile);
    setAvatarPreview(savedAvatar);
    setNotice(null);
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const score = passwordRules.filter((rule) =>
      rule.test(newPassword),
    ).length;

    if (!oldPassword || !newPassword || !confirmPassword) {
      showNotice("Lengkapi semua kolom kata sandi.", "error");
      return;
    }
    if (score !== passwordRules.length) {
      showNotice(
        "Kata sandi baru harus memenuhi seluruh kriteria kekuatan.",
        "error",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      showNotice("Konfirmasi kata sandi baru belum cocok.", "error");
      return;
    }

    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showNotice(
      "Validasi simulasi berhasil. Kata sandi akun tidak diubah atau disimpan.",
    );
  }

  function cancelPasswordChanges() {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setNotice(null);
  }

  function savePreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedPreferences(preferences);
    showNotice("Preferensi disimpan sementara di halaman ini.");
  }

  function cancelPreferenceChanges() {
    setPreferences(savedPreferences);
    setNotice(null);
  }

  const passwordScore = passwordRules.filter((rule) =>
    rule.test(newPassword),
  ).length;
  const passwordStrength =
    passwordScore === 0
      ? "Belum diisi"
      : passwordScore <= 2
        ? "Lemah"
        : passwordScore <= 4
          ? "Cukup"
          : "Kuat";
  const panelPadding =
    preferences.density === "compact" ? "p-4 sm:p-5" : "p-5 sm:p-7";

  if (!isReady) {
    return (
      <main className="finance-theme flex min-h-screen items-center justify-center">
        <p role="status" className="text-sm font-medium text-slate-500">
          Memeriksa sesi demo...
        </p>
      </main>
    );
  }

  return (
    <div className="finance-theme min-h-screen">
      <DashboardSidebar
        activeItem="Pengaturan"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />

      <div className="min-h-screen md:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="flex min-h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Buka menu navigasi"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden"
              >
                <Menu size={19} />
              </button>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Pengaturan
                </h1>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                  Kelola profil, keamanan, dan preferensi aplikasi.
                </p>
              </div>
            </div>
            <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:flex">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Akun simulasi
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-6">
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex items-center gap-2 text-xs text-slate-400"
            >
              <Link
                href="/dashboard"
                className="hover:text-emerald-700"
              >
                Dashboard
              </Link>
              <ChevronRight size={13} />
              <span className="font-medium text-slate-600">Pengaturan</span>
            </nav>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Pengaturan akun
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sesuaikan informasi dan cara Anda menggunakan PEMBUKUAN.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
            <nav
              aria-label="Bagian pengaturan"
              role="tablist"
              className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm lg:flex-col lg:self-start"
            >
              {settingsSections.map(({ id, label, description, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`settings-tab-${id}`}
                  aria-selected={activeSection === id}
                  aria-controls="settings-panel"
                  onClick={() => {
                    setActiveSection(id);
                    setNotice(null);
                  }}
                  className={`flex min-w-[190px] items-center gap-3 rounded-xl px-3 py-3 text-left transition lg:min-w-0 ${
                    activeSection === id
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                      activeSection === id
                        ? "bg-white text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-xs font-semibold">
                      {label}
                    </span>
                    <span className="mt-1 hidden text-[10px] text-slate-400 lg:block">
                      {description}
                    </span>
                  </span>
                </button>
              ))}
            </nav>

            <div
              role="tabpanel"
              id="settings-panel"
              aria-labelledby={`settings-tab-${activeSection}`}
              className={`min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm ${panelPadding}`}
            >
              {activeSection === "profile" && (
                <section>
                  <SectionHeading
                    title="Profil pengguna"
                    description="Informasi ini hanya tersimpan sementara selama sesi demo."
                  />
                  <form onSubmit={saveProfile} className="space-y-6">
                    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-4">
                      <div className="flex size-[76px] items-center justify-center overflow-hidden rounded-full border-2 border-white bg-emerald-100 text-xl font-bold text-emerald-800 shadow-sm">
                        {avatarPreview ? (
                          <Image
                            src={avatarPreview}
                            alt="Foto profil pilihan"
                            width={76}
                            height={76}
                            unoptimized
                            className="size-full object-cover"
                          />
                        ) : (
                          profile.fullName
                            .split(/\s+/)
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Foto profil
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          JPG, PNG, atau WebP. Maksimal 2 MB.
                        </p>
                        <label className="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-800">
                          <Camera size={14} />
                          Pilih foto
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarChange}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Nama lengkap *</span>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          autoComplete="name"
                          value={profile.fullName}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              fullName: event.target.value,
                            })
                          }
                          placeholder="Masukkan nama lengkap"
                          className={inputClassName}
                        />
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Email *</span>
                        <input
                          type="email"
                          required
                          maxLength={254}
                          autoComplete="email"
                          value={profile.email}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              email: event.target.value,
                            })
                          }
                          placeholder="nama@email.com"
                          className={inputClassName}
                        />
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Nomor telepon</span>
                        <input
                          type="tel"
                          autoComplete="tel"
                          maxLength={20}
                          value={profile.phone}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              phone: event.target.value,
                            })
                          }
                          placeholder="+62 812 3456 7890"
                          className={inputClassName}
                        />
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Nama usaha (opsional)</span>
                        <input
                          type="text"
                          maxLength={120}
                          value={profile.businessName}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              businessName: event.target.value,
                            })
                          }
                          placeholder="Contoh: Toko Sejahtera"
                          className={inputClassName}
                        />
                      </label>
                    </div>

                    <FormActions onCancel={cancelProfileChanges} />
                  </form>
                </section>
              )}

              {activeSection === "security" && (
                <section>
                  <SectionHeading
                    title="Keamanan akun"
                    description="Simulasi validasi lokal; kata sandi tidak diubah atau disimpan."
                  />
                  <form onSubmit={savePassword} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <PasswordField
                        id="current-password"
                        label="Password lama"
                        value={oldPassword}
                        onChange={setOldPassword}
                        autoComplete="current-password"
                      />
                      <div className="hidden sm:block" />
                      <PasswordField
                        id="new-password"
                        label="Password baru"
                        value={newPassword}
                        onChange={setNewPassword}
                        autoComplete="new-password"
                      />
                      <PasswordField
                        id="confirm-password"
                        label="Konfirmasi password baru"
                        value={confirmPassword}
                        onChange={setConfirmPassword}
                        autoComplete="new-password"
                      />
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-slate-700">
                          Kekuatan password
                        </p>
                        <span
                          className={`text-xs font-semibold ${
                            passwordScore === passwordRules.length
                              ? "text-emerald-700"
                              : passwordScore >= 3
                                ? "text-amber-700"
                                : "text-slate-400"
                          }`}
                        >
                          {passwordStrength}
                        </span>
                      </div>
                      <div
                        aria-label={`Kekuatan password: ${passwordScore} dari ${passwordRules.length}`}
                        className="mt-3 grid grid-cols-5 gap-1.5"
                      >
                        {passwordRules.map((rule, index) => (
                          <span
                            key={rule.label}
                            className={`h-1.5 rounded-full ${
                              index < passwordScore
                                ? passwordScore === passwordRules.length
                                  ? "bg-emerald-500"
                                  : "bg-amber-400"
                                : "bg-slate-100"
                            }`}
                          />
                        ))}
                      </div>
                      <ul className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                        {passwordRules.map((rule) => {
                          const valid = rule.test(newPassword);
                          return (
                            <li
                              key={rule.label}
                              className={`flex items-center gap-2 ${
                                valid ? "text-emerald-700" : ""
                              }`}
                            >
                              <Check
                                aria-hidden="true"
                                size={13}
                                className={
                                  valid ? "text-emerald-600" : "text-slate-300"
                                }
                              />
                              {rule.label}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <FormActions
                      onCancel={cancelPasswordChanges}
                      saveLabel="Validasi Password"
                    />
                  </form>
                </section>
              )}

              {activeSection === "preferences" && (
                <section>
                  <SectionHeading
                    title="Preferensi aplikasi"
                    description="Pengaturan ini bersifat sementara dan belum diterapkan lintas halaman."
                  />
                  <form onSubmit={savePreferences} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Mata uang</span>
                        <select
                          value="IDR"
                          disabled
                          className={`${inputClassName} cursor-not-allowed bg-slate-50`}
                        >
                          <option value="IDR">Rupiah (IDR)</option>
                        </select>
                        <span className="block text-xs font-normal text-slate-400">
                          Mata uang lain belum tersedia pada demo ini.
                        </span>
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Format tanggal</span>
                        <select
                          value={preferences.dateFormat}
                          onChange={(event) =>
                            setPreferences({
                              ...preferences,
                              dateFormat: event.target.value,
                            })
                          }
                          className={inputClassName}
                        >
                          <option value="DD MMM YYYY">27 Nov 2026</option>
                          <option value="DD/MM/YYYY">27/11/2026</option>
                          <option value="YYYY-MM-DD">2026-11-27</option>
                        </select>
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-600">
                        <span>Kerapatan tampilan</span>
                        <select
                          value={preferences.density}
                          onChange={(event) =>
                            setPreferences({
                              ...preferences,
                              density:
                                event.target.value === "compact"
                                  ? "compact"
                                  : "comfortable",
                            })
                          }
                          className={inputClassName}
                        >
                          <option value="comfortable">Nyaman</option>
                          <option value="compact">Ringkas</option>
                        </select>
                        <span className="block text-xs font-normal text-slate-400">
                          Pratinjau kerapatan berlaku pada panel Pengaturan ini.
                        </span>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          <Bell size={17} />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-slate-700">
                            Notifikasi aplikasi
                          </span>
                          <span className="mt-1 block text-xs text-slate-500">
                            Preferensi lokal; notifikasi belum dikirim.
                          </span>
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={preferences.notifications}
                        aria-label="Aktifkan notifikasi aplikasi"
                        onClick={() =>
                          setPreferences({
                            ...preferences,
                            notifications: !preferences.notifications,
                          })
                        }
                        className={`relative h-6 w-11 rounded-full transition ${
                          preferences.notifications
                            ? "bg-emerald-600"
                            : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition ${
                            preferences.notifications
                              ? "left-[22px]"
                              : "left-0.5"
                          }`}
                        />
                      </button>
                    </div>

                    <FormActions
                      onCancel={cancelPreferenceChanges}
                      saveLabel="Simpan Preferensi"
                    />
                  </form>
                </section>
              )}

              {activeSection === "about" && (
                <section>
                  <SectionHeading
                    title="Informasi aplikasi"
                    description="Detail aplikasi PEMBUKUAN yang sedang digunakan."
                  />
                  <div className="rounded-2xl bg-gradient-to-br from-[#12456b] to-[#168cc8] p-5 text-white sm:p-7">
                    <div className="flex items-start gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                        <BriefcaseBusiness size={23} />
                      </span>
                      <div>
                        <p className="text-xs font-medium tracking-[0.18em] text-emerald-100">
                          PEMBUKUAN
                        </p>
                        <h3 className="mt-1 text-xl font-bold">
                          Catat keuangan, lebih terarah.
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/90">
                          Aplikasi pencatatan pemasukan, pengeluaran, kategori,
                          dan laporan keuangan untuk membantu pengelolaan usaha.
                        </p>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                      <dt className="text-sm text-slate-500">Nama aplikasi</dt>
                      <dd className="text-sm font-semibold text-slate-800">
                        PEMBUKUAN
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                      <dt className="text-sm text-slate-500">Versi</dt>
                      <dd className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        v{packageInfo.version}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                      <dt className="text-sm text-slate-500">Pengembang</dt>
                      <dd className="text-sm font-semibold text-slate-800">
                        Tim pengembang PEMBUKUAN
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                      <dt className="text-sm text-slate-500">Status data</dt>
                      <dd className="text-sm font-semibold text-amber-700">
                        Data demo — tidak tersimpan permanen
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-sky-100 bg-sky-50 p-4 text-sky-900">
                    <CircleHelp className="mt-0.5 shrink-0 text-sky-700" size={17} />
                    <p className="text-xs leading-5">
                      Profil dan preferensi pada tahap ini menggunakan state
                      lokal. Tidak ada perubahan yang dikirim ke database atau
                      layanan autentikasi.
                    </p>
                  </div>
                </section>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Perubahan hanya simulasi lokal dan tidak tersimpan permanen.
          </p>
        </main>
      </div>

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-start gap-3 rounded-xl border bg-white px-4 py-3 text-sm shadow-lg ${
            notice.tone === "error"
              ? "border-red-200 text-red-700"
              : "border-emerald-200 text-emerald-800"
          }`}
        >
          {notice.tone === "success" ? (
            <Check className="mt-0.5 shrink-0" size={16} />
          ) : (
            <Info className="mt-0.5 shrink-0" size={16} />
          )}
          <p className="flex-1">{notice.message}</p>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setNotice(null)}
            className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
