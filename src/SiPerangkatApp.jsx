import React, { useState, useEffect, useRef, useCallback } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import {
  Sparkles,
  FileCheck2,
  BookOpen,
  ClipboardCheck,
  Layers,
  Download,
  Printer,
  History,
  Trash2,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FolderOpen,
  RotateCcw,
  FileText,
  Box,
  Upload,
  Package,
  RefreshCw,
  Wifi,
  Pencil,
  Check,
  ListPlus,
  ExternalLink,
  Archive,
  X,
  CalendarDays,
  CalendarRange,
  BookMarked,
  FileSpreadsheet,
  Image as ImageIcon,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Moon,
  Sun,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (hasFirebaseConfig) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
  } catch (err) {
    console.error("Firebase init warning:", err);
  }
}

const DEFAULT_APP_BADGE = "BSKAP + LKPD + COVER A4";
const DEFAULT_APP_TITLE = "SiPerangkat AI — Studio Perangkat Ajar Kemendikdasmen";
const DEFAULT_APP_SUBTITLE =
  "Kurikulum Merdeka, Pembelajaran Mendalam (Deep Learning), KKTP Terukur, Materi Ajar & Cetak Cover A4";

const SEMESTER_GANJIL = "Semester 1 (Ganjil)";
const SEMESTER_GENAP = "Semester 2 (Genap)";
const SEMESTER_TAHUNAN = "Semester 1 & 2 (Tahunan)";

const SEMESTER_OPTIONS = Object.freeze([
  SEMESTER_GANJIL,
  SEMESTER_GENAP,
  SEMESTER_TAHUNAN,
]);

const DEFAULT_JP_SEM_1 = "36 JP";
const DEFAULT_JP_SEM_2 = "36 JP";
const DEFAULT_FORMAT_PERTEMUAN = "2 x 35 Menit / Pertemuan";

const DIMENSI_PROFIL_LULUSAN = Object.freeze([
  "Keimanan dan Ketakwaan terhadap Tuhan YME",
  "Kewargaan",
  "Penalaran Kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
]);

const FASE_OPTIONS = Object.freeze([
  "Fase Fondasi (PAUD)",
  "Fase A (Kelas 1–2)",
  "Fase B (Kelas 3–4)",
  "Fase C (Kelas 5–6)",
  "Fase D (Kelas 7–9)",
  "Fase E (Kelas 10)",
  "Fase F (Kelas 11–12)",
]);

const MODEL_PEMBELAJARAN_OPTIONS = Object.freeze([
  "Problem-Based Learning (PBL)",
  "Project-Based Learning (PjBL)",
  "Discovery Learning",
  "Inquiry Learning",
  "Cooperative Learning",
  "Pembelajaran Berdiferensiasi & Deep Learning",
]);

const LEVEL_KOGNITIF_LIST = Object.freeze([
  {
    code: "C1",
    name: "Mengingat",
    band: "LOTS • SD",
    desc: "Menyebutkan, menunjukkan, memilih, menuliskan, memasangkan",
    kkoHint: "menyebutkan, menunjukkan, memilih, mengidentifikasi, menuliskan, membaca, menghafal, memasangkan",
    sdKkOs: ["Menyebutkan", "Menunjukkan", "Memilih", "Mengidentifikasi", "Menuliskan", "Membaca", "Menghafal", "Memasangkan"],
  },
  {
    code: "C2",
    name: "Memahami",
    band: "LOTS • SD",
    desc: "Menjelaskan, mengelompokkan, membedakan, memberi contoh",
    kkoHint: "menjelaskan, mengelompokkan, membedakan, menceritakan kembali, memberi contoh, mengartikan, menyimpulkan",
    sdKkOs: ["Menjelaskan", "Mengelompokkan", "Membedakan", "Menceritakan kembali", "Memberi contoh", "Mengartikan", "Menyimpulkan"],
  },
  {
    code: "C3",
    name: "Menerapkan",
    band: "MOTS • SD",
    desc: "Menggunakan, melakukan, menghitung, mempraktikkan, memeragakan",
    kkoHint: "menggunakan, menerapkan, melakukan, menghitung, mempraktikkan, memeragakan, mendemonstrasikan",
    sdKkOs: ["Menggunakan", "Menerapkan", "Melakukan", "Menghitung", "Mempraktikkan", "Memeragakan", "Mendemonstrasikan"],
  },
  {
    code: "C4",
    name: "Menganalisis",
    band: "HOTS • SD",
    desc: "Membandingkan, mengurutkan, menemukan, memecahkan",
    kkoHint: "membandingkan, mengurutkan, menemukan, menganalisis, memecahkan, mengaitkan, menelaah",
    sdKkOs: ["Membandingkan", "Mengurutkan", "Menemukan", "Menganalisis", "Memecahkan", "Mengaitkan", "Menelaah"],
  },
  {
    code: "C5",
    name: "Mengevaluasi",
    band: "HOTS • SD",
    desc: "Menilai, membuktikan, menyimpulkan hasil, mempertahankan pendapat",
    kkoHint: "memilih berdasarkan kriteria, menilai, membuktikan, mempertahankan pendapat, menyimpulkan hasil",
    sdKkOs: ["Memilih berdasarkan kriteria", "Menilai", "Membuktikan", "Mempertahankan pendapat", "Menyimpulkan hasil"],
  },
  {
    code: "C6",
    name: "Mencipta",
    band: "HOTS • SD",
    desc: "Membuat, menyusun, merancang, menggambar, membangun karya",
    kkoHint: "membuat, menyusun, merancang, menggambar, membangun, menciptakan, menghasilkan karya",
    sdKkOs: ["Membuat", "Menyusun", "Merancang", "Menggambar", "Membangun", "Menciptakan", "Menghasilkan karya"],
  },
]);

const LEVEL_KOGNITIF_PRESETS = Object.freeze([
  {
    id: "berjenjang",
    label: "Berjenjang (C1–C6)",
    levels: ["C1", "C2", "C3", "C4", "C5", "C6"],
  },
  {
    id: "lots",
    label: "LOTS (C1–C2)",
    levels: ["C1", "C2"],
  },
  {
    id: "mots",
    label: "MOTS (C2–C3)",
    levels: ["C2", "C3"],
  },
  {
    id: "hots",
    label: "HOTS (C4–C6)",
    levels: ["C4", "C5", "C6"],
  },
]);

const PENDEKATAN_KKTP_OPTIONS = [
  {
    value: "Rubrik Penilaian",
    label: "1. Rubrik Penilaian (4 Tingkat: Baru Berkembang, Layak, Cakap, Mahir)",
  },
  {
    value: "Deskripsi Kriteria",
    label: "2. Deskripsi Kriteria (Terpenuhi / Belum Terpenuhi per Indikator)",
  },
  {
    value: "Interval Nilai",
    label: "3. Interval Nilai (0–40%, 41–65%, 66–85%, 86–100% + Rumus Skor)",
  },
];

const JUMLAH_TP_OPTIONS = [
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
];

const JUMLAH_PERTEMUAN_OPTIONS = [
  "2 Pertemuan",
  "3 Pertemuan",
  "4 Pertemuan",
  "5 Pertemuan",
  "6 Pertemuan",
  "7 Pertemuan",
  "8 Pertemuan",
  "9 Pertemuan",
  "10 Pertemuan",
];

const DOC_TABS = Object.freeze([
  { id: "kaldik", label: "Kaldik", fullName: "Kalender Pendidikan & Alokasi JP (Kaldik)", icon: CalendarDays },
  { id: "tp", label: "TP", fullName: "Tujuan Pembelajaran (TP)", icon: FileCheck2 },
  { id: "atp", label: "ATP", fullName: "Alur Tujuan Pembelajaran (ATP)", icon: Layers },
  { id: "prota", label: "Prota", fullName: "Program Tahunan (Prota)", icon: CalendarDays },
  { id: "promes", label: "Promes", fullName: "Program Semester (Promes)", icon: CalendarRange },
  { id: "kktp", label: "KKTP", fullName: "Kriteria Ketercapaian TP (KKTP)", icon: ClipboardCheck },
  { id: "rpm", label: "Modul Ajar / RPM", fullName: "Rencana Pembelajaran Mendalam (RPM)", icon: BookOpen },
  { id: "lkpd", label: "LKPD Siswa", fullName: "Lembar Kerja Peserta Didik (LKPD)", icon: Box },
  {
    id: "materi",
    label: "Materi, Glosarium & Pustaka",
    fullName: "Materi Pembelajaran, Glosarium & Daftar Pustaka",
    icon: BookMarked,
  },
]);


const TAB_ACCENT_META = Object.freeze({
  kaldik: { pill: "bg-sky-50 text-sky-800 border-sky-200", active: "bg-sky-600 text-white shadow-sm", dot: "bg-sky-500", bar: "border-t-sky-500" },
  tp: { pill: "bg-indigo-50 text-indigo-800 border-indigo-200", active: "bg-indigo-600 text-white shadow-sm", dot: "bg-indigo-500", bar: "border-t-indigo-500" },
  atp: { pill: "bg-violet-50 text-violet-800 border-violet-200", active: "bg-violet-600 text-white shadow-sm", dot: "bg-violet-500", bar: "border-t-violet-500" },
  prota: { pill: "bg-emerald-50 text-emerald-800 border-emerald-200", active: "bg-emerald-600 text-white shadow-sm", dot: "bg-emerald-500", bar: "border-t-emerald-500" },
  promes: { pill: "bg-teal-50 text-teal-800 border-teal-200", active: "bg-teal-600 text-white shadow-sm", dot: "bg-teal-500", bar: "border-t-teal-500" },
  kktp: { pill: "bg-amber-50 text-amber-800 border-amber-200", active: "bg-amber-600 text-white shadow-sm", dot: "bg-amber-500", bar: "border-t-amber-500" },
  rpm: { pill: "bg-rose-50 text-rose-800 border-rose-200", active: "bg-rose-600 text-white shadow-sm", dot: "bg-rose-500", bar: "border-t-rose-500" },
  lkpd: { pill: "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200", active: "bg-fuchsia-600 text-white shadow-sm", dot: "bg-fuchsia-500", bar: "border-t-fuchsia-500" },
  materi: { pill: "bg-cyan-50 text-cyan-800 border-cyan-200", active: "bg-cyan-600 text-white shadow-sm", dot: "bg-cyan-500", bar: "border-t-cyan-500" },
});

const EMPTY_DOCS = () => ({
  kaldik: "",
  tp: "",
  atp: "",
  prota: "",
  promes: "",
  kktp: "",
  rpm: "",
  lkpd: "",
  materi: "",
});

const EMPTY_TEMPLATES = () => ({
  kaldik: "",
  tp: "",
  atp: "",
  prota: "",
  promes: "",
  kktp: "",
  rpm: "",
  lkpd: "",
  materi: "",
});

function isAnnualSemester(sem) {
  const s = String(sem || "").toLowerCase();
  return s.includes("tahunan") || s.includes("1 & 2") || s.includes("1 dan 2");
}

function normalizeSingleSemester(rawText, fallback = SEMESTER_GANJIL) {
  const s = String(rawText || "").toLowerCase();
  if (!s || isAnnualSemester(s)) return fallback;
  if (s.includes("genap") || /\bsem(ester)?[\s\.\-:]*2\b/.test(s) || /\bs2\b/.test(s)) {
    return SEMESTER_GENAP;
  }
  if (s.includes("ganjil") || /\bsem(ester)?[\s\.\-:]*1\b/.test(s) || /\bs1\b/.test(s)) {
    return SEMESTER_GANJIL;
  }
  return fallback;
}

function shortSemesterBadge(sem) {
  return normalizeSingleSemester(sem) === SEMESTER_GENAP ? "Sem 2" : "Sem 1";
}

function formatCombinedJpLabel(jpSem1, jpSem2, formatPertemuan = DEFAULT_FORMAT_PERTEMUAN) {
  const s1 = (jpSem1 || DEFAULT_JP_SEM_1).trim();
  const s2 = (jpSem2 || DEFAULT_JP_SEM_2).trim();
  const num1 = parseFloat(s1.replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
  const num2 = parseFloat(s2.replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
  const totalNum = num1 + num2;
  const totalText = totalNum > 0 ? `${totalNum} JP / Tahun` : "Sesuai Rincian Semester";
  const fmt = (formatPertemuan || DEFAULT_FORMAT_PERTEMUAN).trim();
  return `Sem 1: ${s1} | Sem 2: ${s2} (Total: ${totalText} — ${fmt})`;
}

function getSignatureYearLabel(tahunPelajaran) {
  const years = String(tahunPelajaran || "").match(/\d{4}/g);
  if (years && years.length >= 2) return `${years[0]}/${years[1]}`;
  if (years && years.length === 1) return years[0];
  return "2026";
}

function safeLocalGet(key, fallback = "") {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeLocalSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Abaikan jika browser memblokir storage atau kuota penuh
  }
}

function safeLocalRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Abaikan
  }
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Terjadi kesalahan tampilan pada aplikasi.",
    };
  }

  handleResetStorage = () => {
    try
              {[
                { id: "identitas", label: "1. Identitas & JP" },
                { id: "kurikulum", label: "2. Kurikulum & KKO" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSetupTab(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    setupTab === t.id
                      ? "bg-emerald-600 text-white shadow-sm"
                      : darkChrome
                      ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    setupTab === t.id
                      ? "bg-emerald-600 text-white shadow-sm"
                      : darkChrome
                      ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className={setupTab === "identitas" ? "space-y-4 lg:col-span-3" : "hidden"}>
                <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2.5 shadow-2xs">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              1. Identitas Satuan Pendidikan &amp; JP
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Sekolah / Madrasah
                </label>
                <input
                  type="text"
                  value={namaSekolah}
                  onChange={(e) => setNamaSekolah(e.target.value)}
                  placeholder="Contoh: SD Negeri 1 Tigaraksa"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Tahun Pelajaran
                </label>
                <input
                  type="text"
                  value={tahunPelajaran}
                  onChange={(e) => setTahunPelajaran(e.target.value)}
                  placeholder="2026/2027"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Kota / Kabupaten (Untuk Tanggal Pengesahan &amp; Cover)
              </label>
              <input
                type="text"
                value={kotaSekolah}
                onChange={(e) => setKotaSekolah(e.target.value)}
                placeholder="Contoh: Tangerang"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Guru &amp; Gelar
                </label>
                <input
                  type="text"
                  value={namaGuru}
                  onChange={(e) => setNamaGuru(e.target.value)}
                  placeholder="Nama lengkap guru"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  NIP / NUPTK Guru
                </label>
                <input
                  type="text"
                  value={nipGuru}
                  onChange={(e) => setNipGuru(e.target.value)}
                  placeholder="Opsional"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={namaKepsek}
                  onChange={(e) => setNamaKepsek(e.target.value)}
                  placeholder="Untuk pengesahan"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  NIP / NUPTK Kepsek
                </label>
                <input
                  type="text"
                  value={nipKepsek}
                  onChange={(e) => setNipKepsek(e.target.value)}
                  placeholder="Opsional"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Fase</label>
                <select
                  value={fase}
                  onChange={(e) => setFase(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
                >
                  {FASE_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Kelas Target
                </label>
                <input
                  type="text"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Mode Semester Penyusunan
              </label>
              <select
                value={semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-indigo-300 rounded-xl bg-indigo-50/50 font-bold text-indigo-950"
              >
                {SEMESTER_OPTIONS.map((semOpt) => (
                  <option key={semOpt} value={semOpt}>
                    {semOpt}
                  </option>
                ))}
              </select>
            </div>

            {/* === PEMBARUAN #2: INPUT JUMLAH JP PER SEMESTER TERPISAH === */}
            <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-2.5 space-y-2">
              <div className="text-[11px] font-extrabold text-teal-950">
                Alokasi JP per Semester (Dapat Berbeda Tiap Semester)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    JP Semester 1 (Ganjil)
                  </label>
                  <input
                    type="text"
                    value={jpSemester1}
                    onChange={(e) => setJpSemester1(e.target.value)}
                    placeholder="Contoh: 36 JP"
                    className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    JP Semester 2 (Genap)
                  </label>
                  <input
                    type="text"
                    value={jpSemester2}
                    onChange={(e) => setJpSemester2(e.target.value)}
                    placeholder="Contoh: 30 JP"
                    className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Durasi / Format Pertemuan
                </label>
                <input
                  type="text"
                  value={durasiPertemuan}
                  onChange={(e) => setDurasiPertemuan(e.target.value)}
                  placeholder="Contoh: 2 x 35 Menit / Pertemuan"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>

            {annualModeActive && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-2.5 py-1.5 text-[10.5px] text-indigo-950 leading-snug">
                <strong>Mode Tahunan Aktif (Semester 1 &amp; 2):</strong> Tab 1 menyusun matriks 2 semester sesuai alokasi JP dan ruang lingkup masing-masing semester.
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Mata Pelajaran
              </label>
              <input
                type="text"
                value={mataPelajaran}
                onChange={(e) => setMataPelajaran(e.target.value)}
                placeholder="Contoh: Bahasa Inggris / IPAS / Matematika"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
              />
            </div>
          </section>
              </div>
              <div className="space-y-4">
                <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2.5 shadow-2xs">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              2. Capaian Pembelajaran (CP), Lingkup Materi &amp; Level Kognitif
            </h2>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Teks Capaian Pembelajaran (CP Fase)
              </label>
              <textarea
                rows={3}
                value={cp}
                onChange={(e) => setCp(e.target.value)}
                placeholder="Tempelkan teks Capaian Pembelajaran (CP) resmi BSKAP di sini..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
              />
            </div>

            {/* === PEMBARUAN #1: BAGAN RUANG LINGKUP MATERI TERPISAH SEMESTER 1 & 2 (5 KOLOM PER SEMESTER) === */}
            <div className="space-y-2">
              <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-2.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-indigo-950">
                    Ruang Lingkup Materi — Semester 1 (Ganjil)
                  </span>
                  <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">
                    {jpSemester1}
                  </span>
                </div>
                <input
                  type="text"
                  value={lingkupSem1_1}
                  onChange={(e) => setLingkupSem1_1(e.target.value)}
                  placeholder="Lingkup Materi Semester 1 #1 (Utama)"
                  className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem1_2}
                  onChange={(e) => setLingkupSem1_2(e.target.value)}
                  placeholder="Lingkup Materi Semester 1 #2 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem1_3}
                  onChange={(e) => setLingkupSem1_3(e.target.value)}
                  placeholder="Lingkup Materi Semester 1 #3 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem1_4}
                  onChange={(e) => setLingkupSem1_4(e.target.value)}
                  placeholder="Lingkup Materi Semester 1 #4 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem1_5}
                  onChange={(e) => setLingkupSem1_5(e.target.value)}
                  placeholder="Lingkup Materi Semester 1 #5 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
              </div>

              <div className="bg-violet-50/80 border border-violet-200 rounded-xl p-2.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-violet-950">
                    Ruang Lingkup Materi — Semester 2 (Genap)
                  </span>
                  <span className="text-[10px] font-bold bg-violet-100 text-violet-800 px-1.5 py-0.5 rounded">
                    {jpSemester2}
                  </span>
                </div>
                <input
                  type="text"
                  value={lingkupSem2_1}
                  onChange={(e) => setLingkupSem2_1(e.target.value)}
                  placeholder="Lingkup Materi Semester 2 #1 (Utama)"
                  className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem2_2}
                  onChange={(e) => setLingkupSem2_2(e.target.value)}
                  placeholder="Lingkup Materi Semester 2 #2 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem2_3}
                  onChange={(e) => setLingkupSem2_3(e.target.value)}
                  placeholder="Lingkup Materi Semester 2 #3 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem2_4}
                  onChange={(e) => setLingkupSem2_4(e.target.value)}
                  placeholder="Lingkup Materi Semester 2 #4 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={lingkupSem2_5}
                  onChange={(e) => setLingkupSem2_5(e.target.value)}
                  placeholder="Lingkup Materi Semester 2 #5 (Opsional)"
                  className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-blue-950">
                  Input / Tempel TP Manual (1 Baris = 1 TP)
                </label>
                {activeTpEntries.length > 0 && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {activeTpEntries.length} TP Aktif
                  </span>
                )}
              </div>
              <textarea
                rows={3}
                value={manualTpInput}
                onChange={(e) => setManualTpInput(e.target.value)}
                placeholder={
                  annualModeActive
                    ? "Mode Tahunan: separuh awal otomatis masuk Semester 1 & separuh akhir masuk Semester 2 (atau awali [Sem 1] / [Sem 2])..."
                    : "Contoh:\nPeserta didik mampu mengidentifikasi benda di kelas dengan tepat.\nPeserta didik mampu menggunakan kata tunjuk this/that dalam kalimat sederhana."
                }
                className="w-full px-2.5 py-1.5 text-xs border border-blue-300 rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={handleApplyManualTp}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center justify-center gap-1.5"
              >
                <ListPlus className="w-3.5 h-3.5" />
                Gunakan Daftar TP Manual Ini
              </button>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-1">
                <label className="block text-[11px] font-bold text-amber-950">
                  Arsip TP Fase &amp; Filter Anti-Pengulangan
                </label>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
                  {arsipTpFase.length} Tersimpan
                </span>
              </div>

              <button
                type="button"
                onClick={handleSaveCurrentTpToArchive}
                className="w-full py-1.5 px-2.5 rounded-lg text-[11px] font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center gap-1.5"
              >
                <Archive className="w-3.5 h-3.5" />
                Simpan TP Aktif ke Arsip TP Fase
              </button>

              {arsipTpFase.length > 0 && (
                <div className="space-y-1 max-h-32 overflow-y-auto pr-0.5">
                  {arsipTpFase.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-1.5 bg-white border border-amber-200 rounded px-2 py-1 text-[10px]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-amber-900 block truncate">
                          {item.label}
                        </span>
                        <span className="text-slate-700 line-clamp-2">{item.text}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveArchiveItem(item.id)}
                        title="Hapus dari arsip"
                        className="text-rose-600 hover:bg-rose-50 rounded p-0.5 shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearArchive}
                    className="text-[10px] font-semibold text-rose-700 hover:underline"
                  >
                    Kosongkan Semua Arsip TP Fase
                  </button>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                  Catatan Tambahan Materi/TP Sebelumnya (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={tpSebelumnya}
                  onChange={(e) => setTpSebelumnya(e.target.value)}
                  placeholder="Opsional: tempel catatan TP lain yang tidak boleh diulang..."
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Jumlah Butir TP (4–16)
                </label>
                <select
                  value={jumlahTp}
                  onChange={(e) => setJumlahTp(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
                >
                  {JUMLAH_TP_OPTIONS.map((n) => {
                    const num = Number(n);
                    const s1 = Math.ceil(num / 2);
                    const s2 = num - s1;
                    return (
                      <option key={n} value={n}>
                        {annualModeActive
                          ? `${n} TP (${s1} Sem 1 + ${s2} Sem 2)`
                          : `${n} Butir TP`}
                      </option>
                    );
                  })}
                </select>
                {annualModeActive && Number(jumlahTp) < 8 && (
                  <p className="text-[10px] text-amber-700 mt-0.5 font-semibold">
                    Saran mode 2 semester: minimal 8 butir TP.
                  </p>
                )}
              </div>

              {/* === PEMBARUAN #4: PEMILIHAN LEVEL KOGNITIF (TAKSONOMI BLOOM REVISI C1–C6) === */}
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <label className="block text-[11px] font-extrabold text-indigo-950">
                    Pilih Level Kognitif (Taksonomi Bloom C1–C6)
                  </label>
                  <span className="text-[10px] font-bold bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded-full">
                    {activeLevelBadgeText}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {LEVEL_KOGNITIF_PRESETS.map((preset) => {
                    const isSame =
                      preset.levels.length === selectedCognitiveLevels.length &&
                      preset.levels.every((lv) => selectedCognitiveLevels.includes(lv));
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyCognitivePreset(preset.levels)}
                        className={`text-[10px] px-2 py-0.5 rounded-md border font-bold transition ${
                          isSame
                            ? "bg-indigo-900 text-white border-indigo-900"
                            : "bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {LEVEL_KOGNITIF_LIST.map((lvl) => {
                    const isSelected = selectedCognitiveLevels.includes(lvl.code);
                    const bandColor =
                      lvl.band === "HOTS"
                        ? "bg-amber-100 text-amber-900 border-amber-300"
                        : lvl.band === "MOTS"
                        ? "bg-teal-100 text-teal-900 border-teal-300"
                        : "bg-slate-100 text-slate-700 border-slate-300";
                    return (
                      <button
                        key={lvl.code}
                        type="button"
                        onClick={() => toggleCognitiveLevel(lvl.code)}
                        className={`text-left p-2 rounded-lg border transition flex flex-col justify-between gap-1 ${
                          isSelected
                            ? "bg-indigo-700 text-white border-indigo-700 shadow-2xs"
                            : "bg-white text-slate-800 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 w-full">
                          <span className="text-[11px] font-extrabold">
                            {isSelected ? "✓ " : ""}
                            {lvl.code} — {lvl.name}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                              isSelected
                                ? "bg-white/20 text-white border-white/30"
                                : bandColor
                            }`}
                          >
                            {lvl.band}
                          </span>
                        </div>
                        <span
                          className={`text-[9.5px] leading-tight line-clamp-1 ${
                            isSelected ? "text-indigo-100" : "text-slate-500"
                          }`}
                        >
                          {lvl.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white border border-indigo-200 rounded-lg p-2 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-extrabold text-indigo-950">
                      Pilih KKO Sesuai Level Anak Usia SD (Opsional — Klik untuk Memilih):
                    </span>
                    {selectedSdKkos.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedSdKkos([])}
                        className="text-[9.5px] font-bold text-rose-600 hover:underline"
                      >
                        Reset ({selectedSdKkos.length})
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {activeLevelsObjects.map((lvl) => (
                      <div key={`kko_group_${lvl.code}`} className="space-y-1">
                        <div className="text-[9.5px] font-bold text-slate-500">
                          {lvl.code} ({lvl.name}):
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(lvl.sdKkOs || []).map((kkoWord) => {
                            const checked = selectedSdKkos.includes(kkoWord);
                            return (
                              <button
                                key={`${lvl.code}_${kkoWord}`}
                                type="button"
                                onClick={() => toggleSdKko(kkoWord)}
                                className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold transition ${
                                  checked
                                    ? "bg-teal-700 text-white border-teal-700 shadow-2xs"
                                    : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-teal-50 hover:border-teal-400"
                                }`}
                              >
                                {checked ? "✓ " : "+ "}
                                {kkoWord}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-teal-50/80 border border-teal-200 rounded-lg p-2 space-y-1.5">
                  <div className="text-[10.5px] font-extrabold text-teal-950">
                    Input KKO Mandiri Guru (Maksimal 5 KKO Tambahan):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {[
                      { val: customKko1, setter: setCustomKko1, num: 1, placeholder: "KKO Mandiri 1 (mis: Mengklasifikasikan)" },
                      { val: customKko2, setter: setCustomKko2, num: 2, placeholder: "KKO Mandiri 2 (mis: Memeragakan)" },
                      { val: customKko3, setter: setCustomKko3, num: 3, placeholder: "KKO Mandiri 3 (mis: Menyajikan)" },
                      { val: customKko4, setter: setCustomKko4, num: 4, placeholder: "KKO Mandiri 4 (mis: Mengamati)" },
                      { val: customKko5, setter: setCustomKko5, num: 5, placeholder: "KKO Mandiri 5 (mis: Melengkapi)" },
                    ].map((item) => (
                      <input
                        key={`custom_kko_${item.num}`}
                        type="text"
                        value={item.val}
                        onChange={(e) => item.setter(e.target.value)}
                        placeholder={item.placeholder}
                        className={`px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white focus:border-teal-600 focus:outline-none ${
                          item.num === 5 ? "sm:col-span-2" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
              </div>
              <div className="space-y-4 flex flex-col justify-between">
                <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2 shadow-2xs">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              3. Dimensi Profil Lulusan (8 Dimensi Resmi)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {DIMENSI_PROFIL_LULUSAN.map((dim) => {
                const active = dimensiTerpilih.includes(dim);
                return (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => toggleDimensi(dim)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold transition ${
                      active
                        ? "bg-indigo-900 text-white border-indigo-900 shadow-2xs"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {dim}
                  </button>
                );
              })}
            </div>
          </section>
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3.5 space-y-2 text-xs text-indigo-950">
                  <div className="font-extrabold">Tips Alur Kerja Cepat:</div>
                  <ol className="list-decimal pl-4 space-y-1 text-[11px] text-slate-700">
                    <li>Lengkapi Identitas Sekolah, JP Semester 1 &amp; 2, serta Ruang Lingkup Materi tiap semester.</li>
                    <li>Klik <strong>Simpan &amp; Sembunyikan</strong> (atau tekan <strong>Esc</strong>) untuk menutup pop-up ini.</li>
                    <li>Susun dokumen secara berurutan mulai dari <strong>TP</strong> hingga <strong>Materi, Glosarium &amp; Pustaka</strong> pada layar penuh.</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className={`px-5 py-3 border-t rounded-b-2xl flex flex-wrap items-center justify-between gap-2 shrink-0 transition-colors ${darkChrome ? "border-slate-700 bg-slate-900/95" : "border-slate-200 bg-slate-50/90"}`}>
              <span className={`text-[11px] ${darkChrome ? "text-slate-300" : "text-slate-500"}`}>
                Tekan tombol <strong>Esc</strong> atau klik area gelap di luar kotak untuk menyembunyikan.
              </span>
              <button
                type="button"
                onClick={() => {
                  autoSaveCurrentProjectToLocal();
                  setShowSetupModal(false);
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center gap-1.5 shadow-2xs"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Sembunyikan &amp; Fokus ke Lembar Kerja
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL PENGATURAN & PRATINJAU CETAK COVER A4 (PEMBARUAN #3) === */}
      {showCoverModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl max-w-3xl w-full p-5 shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 transition-colors ${darkChrome ? "sipa-setup-modal-dark bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Cetak Sampul / Cover Perangkat Pembelajaran (Ukuran Kertas A4)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Unggah logo sekolah dan sesuaikan keterangan sampul sebelum dicetak atau disimpan ke PDF ukuran A4.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCoverModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    1. Logo Satuan Pendidikan (PNG / JPG / SVG)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                      {schoolLogoDataUrl ? (
                        <img
                          src={schoolLogoDataUrl}
                          alt="Logo Sekolah"
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400 text-center px-1">
                          Belum ada logo
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <input
                        ref={coverLogoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => coverLogoInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Unggah Logo Sekolah
                      </button>
                      {schoolLogoDataUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setSchoolLogoDataUrl("");
                            safeLocalRemove("siperangkat_school_logo");
                          }}
                          className="block text-[11px] font-semibold text-rose-600 hover:underline"
                        >
                          Hapus Logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Kop Atas / Instansi Pembina
                  </label>
                  <input
                    type="text"
                    value={coverTopHeader}
                    onChange={(e) => setCoverTopHeader(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Judul Utama Sampul
                  </label>
                  <input
                    type="text"
                    value={coverMainTitle}
                    onChange={(e) => setCoverMainTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Daftar Perangkat Termuat di Sampul
                  </label>
                  <textarea
                    rows={2}
                    value={coverSubList}
                    onChange={(e) => setCoverSubList(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 flex items-center justify-center">
                <div className="w-[230px] aspect-[210/297] bg-white border-2 border-indigo-900 rounded-md p-3.5 shadow-md flex flex-col justify-between text-center">
                  <div>
                    <div className="text-[7px] font-bold uppercase text-indigo-900 border-b border-slate-200 pb-1">
                      {coverTopHeader}
                    </div>
                    <div className="text-[10px] font-extrabold uppercase text-slate-900 mt-1.5 leading-tight">
                      {coverMainTitle}
                    </div>
                    <div className="text-[6.5px] text-slate-600 bg-indigo-50 rounded p-1 mt-1 leading-snug">
                      {coverSubList}
                    </div>
                  </div>

                  <div className="my-1 flex justify-center">
                    {schoolLogoDataUrl ? (
                      <img
                        src={schoolLogoDataUrl}
                        alt="Preview Logo"
                        className="h-14 w-14 object-contain"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-[7px] text-slate-400">
                        LOGO
                      </div>
                    )}
                  </div>

                  <div className="text-[7.5px] text-left space-y-0.5 border-y border-slate-200 py-1.5">
                    <div>
                      <strong>Mapel:</strong> {mataPelajaran || "-"}
                    </div>
                    <div>
                      <strong>Fase/Kelas:</strong> {fase} / {kelas}
                    </div>
                    <div>
                      <strong>Semester:</strong> {semester}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-300 rounded p-1.5 text-[7.5px]">
                    <div className="text-[6.5px] text-slate-500">Penyusun:</div>
                    <div className="font-bold underline">{namaGuru || "Nama Guru"}</div>
                    <div className="text-[6.5px]">NIP. {nipGuru || "-"}</div>
                  </div>

                  <div className="border-t-2 border-indigo-900 pt-1">
                    <div className="text-[8.5px] font-extrabold uppercase text-indigo-950">
                      {namaSekolah || "NAMA SEKOLAH"}
                    </div>
                    <div className="text-[7.5px] font-bold text-slate-800">
                      TP {tahunPelajaran}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowCoverModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handlePrintCoverA4}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                Cetak Cover A4 / Simpan PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL PENGATURAN KOP SEKOLAH (GLOBAL UNTUK SEMUA DOKUMEN) === */}
      {showKopModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowKopModal(false);
          }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className={`rounded-2xl max-w-3xl w-full p-5 shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 transition-colors ${darkChrome ? "sipa-setup-modal-dark bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Pengaturan Kop Sekolah (Berlaku untuk Semua Dokumen)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Otomatis tampil di editor, file Word (.docx), Paket Lengkap, dan hasil Cetak / PDF pada seluruh 9 tab dokumen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowKopModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-200 rounded-xl p-3">
              <div>
                <div className="text-xs font-extrabold text-indigo-950">
                  Aktifkan Kop Surat di Semua Dokumen
                </div>
                <div className="text-[11px] text-slate-600">
                  Jika aktif, kop surat akan otomatis disisipkan pada bagian paling atas setiap dokumen.
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={kopConfig.enabled}
                  onChange={(e) =>
                    setKopConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
              </label>
            </div>

            {/* Live Preview */}
            <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 space-y-2">
              <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500">
                Pratinjau Langsung Kop Surat
              </div>
              <div
                className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs"
                dangerouslySetInnerHTML={{
                  __html: buildKopSuratHtml(
                    { ...kopConfig, enabled: true },
                    namaSekolah
                  ),
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Baris 1 (Instansi Atas)
                  </label>
                  <input
                    type="text"
                    value={kopConfig.line1}
                    onChange={(e) =>
                      setKopConfig((prev) => ({ ...prev, line1: e.target.value }))
                    }
                    placeholder="PEMERINTAH KABUPATEN TANGERANG"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Baris 2 (Dinas / Yayasan)
                  </label>
                  <input
                    type="text"
                    value={kopConfig.line2}
                    onChange={(e) =>
                      setKopConfig((prev) => ({ ...prev, line2: e.target.value }))
                    }
                    placeholder="DINAS PENDIDIKAN"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Baris 3 (Nama Sekolah — kosongkan untuk ikut Identitas)
                  </label>
                  <input
                    type="text"
                    value={kopConfig.line3}
                    onChange={(e) =>
                      setKopConfig((prev) => ({ ...prev, line3: e.target.value }))
                    }
                    placeholder={namaSekolah || "SD NEGERI 1 CONTOH"}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Baris 4 (Alamat, Telepon, Email, Website)
                  </label>
                  <textarea
                    rows={2}
                    value={kopConfig.line4}
                    onChange={(e) =>
                      setKopConfig((prev) => ({ ...prev, line4: e.target.value }))
                    }
                    placeholder="Alamat lengkap, telepon, email, kode pos..."
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Gaya Garis Bawah
                    </label>
                    <select
                      value={kopConfig.borderStyle}
                      onChange={(e) =>
                        setKopConfig((prev) => ({
                          ...prev,
                          borderStyle: e.target.value,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="double">Garis Ganda Resmi</option>
                      <option value="single">Garis Tunggal Tebal</option>
                      <option value="none">Tanpa Garis</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Perataan Teks
                    </label>
                    <select
                      value={kopConfig.align}
                      onChange={(e) =>
                        setKopConfig((prev) => ({ ...prev, align: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="center">Tengah (Center)</option>
                      <option value="left">Kiri (Left)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5 text-center">
                    <div className="text-[11px] font-bold text-slate-700">
                      Logo Kiri (Pemda)
                    </div>
                    <div className="h-14 flex items-center justify-center">
                      {kopConfig.logoLeft ? (
                        <img
                          src={kopConfig.logoLeft}
                          alt="Logo Kiri"
                          className="max-h-14 max-w-14 object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <input
                      ref={kopLogoLeftRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleKopLogoUpload("left", e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => kopLogoLeftRef.current?.click()}
                      className="w-full px-2 py-1 rounded-lg text-[11px] font-bold bg-indigo-700 hover:bg-indigo-800 text-white"
                    >
                      Unggah
                    </button>
                    {kopConfig.logoLeft && (
                      <button
                        type="button"
                        onClick={() =>
                          setKopConfig((prev) => ({ ...prev, logoLeft: "" }))
                        }
                        className="text-[10px] font-semibold text-rose-600 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5 text-center">
                    <div className="text-[11px] font-bold text-slate-700">
                      Logo Kanan (Sekolah)
                    </div>
                    <div className="h-14 flex items-center justify-center">
                      {kopConfig.logoRight ? (
                        <img
                          src={kopConfig.logoRight}
                          alt="Logo Kanan"
                          className="max-h-14 max-w-14 object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <input
                      ref={kopLogoRightRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleKopLogoUpload("right", e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => kopLogoRightRef.current?.click()}
                      className="w-full px-2 py-1 rounded-lg text-[11px] font-bold bg-indigo-700 hover:bg-indigo-800 text-white"
                    >
                      Unggah
                    </button>
                    {kopConfig.logoRight && (
                      <button
                        type="button"
                        onClick={() =>
                          setKopConfig((prev) => ({ ...prev, logoRight: "" }))
                        }
                        className="text-[10px] font-semibold text-rose-600 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setShowKopModal(false);
                  notify("success", "Pengaturan Kop Sekolah tersimpan otomatis.");
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Simpan &amp; Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL API KEY === */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveApiKeys}
            className={`rounded-2xl max-w-lg w-full p-5 shadow-2xl border space-y-3 transition-colors ${darkChrome ? "sipa-setup-modal-dark bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Pengaturan API Key Mesin AI (Tersimpan di Browser Anda)
              </h2>
              <button
                type="button"
                onClick={() => {
                  setTestingKeyStatus(null);
                  setShowKeyModal(false);
                }}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Urutan Prioritas AI
              </label>
              <select
                value={aiOrder}
                onChange={(e) => setAiOrder(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              >
                <option value="auto">Otomatis Cadangan (Gemini → OpenAI → Claude)</option>
                <option value="gemini">Google Gemini Saja</option>
                <option value="openai">OpenAI (ChatGPT) Saja</option>
                <option value="claude">Anthropic Claude Saja</option>
              </select>
            </div>

            <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-2.5 py-2 mb-2">
              <strong>Peringatan Keamanan:</strong> API Key disimpan secara lokal di browser (<code>localStorage</code>). Hindari menyimpan key di perangkat umum atau komputer sekolah bersama.
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Google Gemini API Key (Direkomendasikan + Render 3D)
                </label>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-indigo-700 hover:underline inline-flex items-center gap-1"
                >
                  Ambil Gemini API Key Gratis
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  OpenAI API Key (Opsional)
                </label>
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-slate-600 hover:underline inline-flex items-center gap-1"
                >
                  Ambil OpenAI Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Anthropic Claude API Key (Opsional)
                </label>
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-slate-600 hover:underline inline-flex items-center gap-1"
                >
                  Ambil Claude Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={claudeKey}
                onChange={(e) => setClaudeKey(e.target.value)}
                placeholder="sk-ant-..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            {testingKeyStatus && (
              <div
                className={`p-2 rounded-lg text-xs font-medium ${
                  testingKeyStatus.type === "error"
                    ? "bg-rose-50 text-rose-800 border border-rose-200"
                    : testingKeyStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-blue-50 text-blue-800 border border-blue-200"
                }`}
              >
                {testingKeyStatus.text}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={handleTestApiConnection}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center gap-1.5"
              >
                <Wifi className="w-3.5 h-3.5" />
                Tes Koneksi AI
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTestingKeyStatus(null);
                    setShowKeyModal(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 hover:bg-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-900 text-white hover:bg-indigo-800"
                >
                  Simpan Pengaturan
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* === DRAWER PEKERJAAN TERSIMPAN === */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-md h-full p-5 shadow-2xl flex flex-col border-l transition-colors ${darkChrome ? "sipa-setup-modal-dark bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Pekerjaan Tersimpan (Otomatis &amp; Cloud)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Seluruh tab (TP, ATP, Prota, Promes, KKTP, RPM, LKPD, Materi) tersimpan per paket pelajaran.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryDrawer(false)}
                className="text-xs text-slate-500 hover:text-slate-900 font-semibold"
              >
                Tutup
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-900">
                    Paket Perangkat di Browser Ini ({localProjects.length})
                  </span>
                </div>

                {localProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    Belum ada paket perangkat tersimpan. Begitu Anda menyusun dokumen atau menekan tombol <strong>Baru</strong>, pekerjaan otomatis muncul di sini.
                  </p>
                ) : (
                  localProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className={`border rounded-xl p-3 space-y-1.5 ${
                        proj.id === currentProjectId
                          ? "border-indigo-400 bg-indigo-50/70"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {proj.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {proj.namaSekolah || "Sekolah"} • {proj.updatedAt || "Tersimpan"}
                          </div>
                        </div>
                        {proj.id === currentProjectId && (
                          <span className="text-[10px] font-bold bg-indigo-900 text-white px-2 py-0.5 rounded-full shrink-0">
                            Aktif
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {DOC_TABS.map((t) => {
                          const done = proj.filledTabs?.includes(t.id);
                          return (
                            <span
                              key={t.id}
                              className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                done
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-slate-200/70 text-slate-500"
                              }`}
                            >
                              {t.id.toUpperCase()} {done ? "✓" : ""}
                            </span>
                          );
                        })}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleLoadLocalProject(proj)}
                          className="px-2.5 py-1 rounded text-xs font-semibold bg-indigo-900 text-white hover:bg-indigo-800 flex items-center gap-1"
                        >
                          <FolderOpen className="w-3 h-3" />
                          Buka Kembali
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLocalProject(proj.id)}
                          className="px-2.5 py-1 rounded text-xs font-semibold bg-rose-100 text-rose-700 hover:bg-rose-200 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {user && (
                <div className="space-y-2 border-t pt-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-700 block">
                    Riwayat Tersinkron Akun Google ({historyList.length})
                  </span>
                  {loadingHistory ? (
                    <p className="text-xs text-slate-500">Memuat riwayat cloud...</p>
                  ) : historyList.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada riwayat cloud tersimpan.</p>
                  ) : (
                    historyList.map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-1.5"
                      >
                        <div className="text-xs font-bold text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.namaSekolah || "Sekolah"} • {item.kelas} • {item.semester}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleLoadHistoryItem(item)}
                            className="px-2.5 py-1 rounded text-xs font-semibold bg-indigo-900 text-white hover:bg-indigo-800 flex items-center gap-1"
                          >
                            <FolderOpen className="w-3 h-3" />
                            Muat ke Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            className="px-2.5 py-1 rounded text-xs font-semibold bg-rose-100 text-rose-700 hover:bg-rose-200 flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SiPerangkatWorkspace />
    </AppErrorBoundary>
  );
}
