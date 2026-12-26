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
  { id: "berjenjang", label: "Berjenjang (C1–C6)", levels: ["C1", "C2", "C3", "C4", "C5", "C6"] },
  { id: "lots", label: "LOTS (C1–C2)", levels: ["C1", "C2"] },
  { id: "mots", label: "MOTS (C2–C3)", levels: ["C2", "C3"] },
  { id: "hots", label: "HOTS (C4–C6)", levels: ["C4", "C5", "C6"] },
]);

const PENDEKATAN_KKTP_OPTIONS = [
  { value: "Rubrik Penilaian", label: "1. Rubrik Penilaian (4 Tingkat: Baru Berkembang, Layak, Cakap, Mahir)" },
  { value: "Deskripsi Kriteria", label: "2. Deskripsi Kriteria (Terpenuhi / Belum Terpenuhi per Indikator)" },
  { value: "Interval Nilai", label: "3. Interval Nilai (0–40%, 41–65%, 66–85%, 86–100% + Rumus Skor)" },
];

const JUMLAH_TP_OPTIONS = ["4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16"];
const JUMLAH_PERTEMUAN_OPTIONS = [
  "2 Pertemuan", "3 Pertemuan", "4 Pertemuan", "5 Pertemuan",
  "6 Pertemuan", "7 Pertemuan", "8 Pertemuan", "9 Pertemuan", "10 Pertemuan",
];

const NAV_TABS = Object.freeze([
  { id: "identitas", label: "Data & Identitas", fullName: "Pengaturan Data, Identitas, CP & KKO", icon: SlidersHorizontal, isConfig: true },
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
  { id: "kop", label: "Kop Sekolah", fullName: "Pengaturan Kop Sekolah", icon: FileText, isConfig: true },
]);

const DOC_TABS = Object.freeze(NAV_TABS.filter((t) => !t.isConfig));

const TAB_ACCENT_META = Object.freeze({
  identitas: { pill: "bg-slate-100 text-slate-800 border-slate-300", active: "bg-slate-800 text-white shadow-sm", dot: "bg-slate-600", bar: "border-t-slate-600" },
  kop: { pill: "bg-emerald-50 text-emerald-800 border-emerald-200", active: "bg-emerald-700 text-white shadow-sm", dot: "bg-emerald-600", bar: "border-t-emerald-600" },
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

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildKopSuratHtml(kopConfig = {}, fallbackSchoolName = "") {
  if (!kopConfig?.enabled) return "";
  const line1 = (kopConfig.line1 || "").trim();
  const line2 = (kopConfig.line2 || "").trim();
  const line3 = (kopConfig.line3 || fallbackSchoolName || "").trim();
  const line4 = (kopConfig.line4 || "").trim();
  const align = kopConfig.align === "left" ? "left" : "center";
  const borderCss =
    kopConfig.borderStyle === "single"
      ? "2px solid #0f172a"
      : kopConfig.borderStyle === "none"
      ? "none"
      : "3px double #0f172a";

  const logoLeftHtml = kopConfig.logoLeft
    ? `<img src="${kopConfig.logoLeft}" alt="Logo Kiri" style="height:58px;width:58px;object-fit:contain;" />`
    : `<div style="width:58px;"></div>`;
  const logoRightHtml = kopConfig.logoRight
    ? `<img src="${kopConfig.logoRight}" alt="Logo Kanan" style="height:58px;width:58px;object-fit:contain;" />`
    : `<div style="width:58px;"></div>`;

  return `
    <div class="sipa-kop-surat" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:10px;margin-bottom:16px;border-bottom:${borderCss};font-family:Georgia,serif;color:#0f172a;">
      ${logoLeftHtml}
      <div style="flex:1;text-align:${align};line-height:1.25;">
        ${line1 ? `<div style="font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;">${escapeHtml(line1)}</div>` : ""}
        ${line2 ? `<div style="font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;">${escapeHtml(line2)}</div>` : ""}
        ${line3 ? `<div style="font-size:16px;font-weight:800;text-transform:uppercase;margin-top:2px;">${escapeHtml(line3)}</div>` : ""}
        ${line4 ? `<div style="font-size:10px;color:#334155;margin-top:3px;">${escapeHtml(line4)}</div>` : ""}
      </div>
      ${logoRightHtml}
    </div>
  `;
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
    try {
      [
        "siperangkat_local_projects",
        "siperangkat_active_project_id",
        "siperangkat_kop_config",
      ].forEach((k) => safeLocalRemove(k));
    } catch {
      // Abaikan
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 shadow-lg space-y-3 text-center">
            <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
            <h1 className="text-base font-extrabold text-slate-900">
              Terjadi Gangguan Tampilan
            </h1>
            <p className="text-xs text-slate-600">{this.state.errorMessage}</p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={this.handleResetStorage}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
              >
                Reset Data Lokal
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SiPerangkatWorkspace() {
  // === AUTH & FIREBASE ===
  const [user, setUser] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // === UI STATE ===
  const [darkChrome, setDarkChrome] = useState(() => safeLocalGet("siperangkat_dark_mode", "0") === "1");
  const [activeTab, setActiveTab] = useState("kaldik");
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupTab, setSetupTab] = useState("identitas");
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showKopModal, setShowKopModal] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [testingKeyStatus, setTestingKeyStatus] = useState(null);

  // === IDENTITAS & KURIKULUM ===
  const [namaSekolah, setNamaSekolah] = useState(() => safeLocalGet("sipa_nama_sekolah", "SD Negeri 1 Contoh"));
  const [tahunPelajaran, setTahunPelajaran] = useState(() => safeLocalGet("sipa_tahun_pelajaran", "2026/2027"));
  const [kotaSekolah, setKotaSekolah] = useState(() => safeLocalGet("sipa_kota_sekolah", "Tangerang"));
  const [namaGuru, setNamaGuru] = useState(() => safeLocalGet("sipa_nama_guru", ""));
  const [nipGuru, setNipGuru] = useState(() => safeLocalGet("sipa_nip_guru", ""));
  const [namaKepsek, setNamaKepsek] = useState(() => safeLocalGet("sipa_nama_kepsek", ""));
  const [nipKepsek, setNipKepsek] = useState(() => safeLocalGet("sipa_nip_kepsek", ""));
  const [fase, setFase] = useState(FASE_OPTIONS[2]);
  const [kelas, setKelas] = useState("Kelas 3");
  const [semester, setSemester] = useState(SEMESTER_TAHUNAN);
  const [jpSemester1, setJpSemester1] = useState(DEFAULT_JP_SEM_1);
  const [jpSemester2, setJpSemester2] = useState(DEFAULT_JP_SEM_2);
  const [durasiPertemuan, setDurasiPertemuan] = useState(DEFAULT_FORMAT_PERTEMUAN);
  const [mataPelajaran, setMataPelajaran] = useState("Bahasa Inggris");
  const [cp, setCp] = useState("");

  // Ruang lingkup materi per semester
  const [lingkupSem1_1, setLingkupSem1_1] = useState("");
  const [lingkupSem1_2, setLingkupSem1_2] = useState("");
  const [lingkupSem1_3, setLingkupSem1_3] = useState("");
  const [lingkupSem1_4, setLingkupSem1_4] = useState("");
  const [lingkupSem1_5, setLingkupSem1_5] = useState("");
  const [lingkupSem2_1, setLingkupSem2_1] = useState("");
  const [lingkupSem2_2, setLingkupSem2_2] = useState("");
  const [lingkupSem2_3, setLingkupSem2_3] = useState("");
  const [lingkupSem2_4, setLingkupSem2_4] = useState("");
  const [lingkupSem2_5, setLingkupSem2_5] = useState("");

  // TP & Arsip
  const [manualTpInput, setManualTpInput] = useState("");
  const [activeTpEntries, setActiveTpEntries] = useState([]);
  const [arsipTpFase, setArsipTpFase] = useState([]);
  const [tpSebelumnya, setTpSebelumnya] = useState("");
  const [jumlahTp, setJumlahTp] = useState("8");

  // Level Kognitif & KKO
  const [selectedCognitiveLevels, setSelectedCognitiveLevels] = useState(["C1", "C2", "C3"]);
  const [selectedSdKkos, setSelectedSdKkos] = useState([]);
  const [customKko1, setCustomKko1] = useState("");
  const [customKko2, setCustomKko2] = useState("");
  const [customKko3, setCustomKko3] = useState("");
  const [customKko4, setCustomKko4] = useState("");
  const [customKko5, setCustomKko5] = useState("");

  // Dimensi Profil Lulusan & Parameter RPM/KKTP
  const [dimensiTerpilih, setDimensiTerpilih] = useState(["Penalaran Kritis", "Kolaborasi", "Komunikasi"]);
  const [pendekatanKktp, setPendekatanKktp] = useState(PENDEKATAN_KKTP_OPTIONS[0].value);
  const [modelPembelajaran, setModelPembelajaran] = useState(MODEL_PEMBELAJARAN_OPTIONS[0]);
  const [jumlahPertemuan, setJumlahPertemuan] = useState(JUMLAH_PERTEMUAN_OPTIONS[2]);

  // === DOKUMEN & PROYEK ===
  const [docs, setDocs] = useState(() => EMPTY_DOCS());
  const [currentProjectId, setCurrentProjectId] = useState(() => `proj_${Date.now()}`);
  const [localProjects, setLocalProjects] = useState(() => {
    try {
      return JSON.parse(safeLocalGet("siperangkat_local_projects", "[]")) || [];
    } catch {
      return [];
    }
  });

  // === COVER & KOP ===
  const [schoolLogoDataUrl, setSchoolLogoDataUrl] = useState(() => safeLocalGet("siperangkat_school_logo", ""));
  const [coverTopHeader, setCoverTopHeader] = useState("PEMERINTAH KABUPATEN TANGERANG • DINAS PENDIDIKAN");
  const [coverMainTitle, setCoverMainTitle] = useState("PERANGKAT PEMBELAJARAN KURIKULUM MERDEKA");
  const [coverSubList, setCoverSubList] = useState("Kaldik • TP • ATP • Prota • Promes • KKTP • Modul Ajar/RPM • LKPD • Materi & Pustaka");
  const [kopConfig, setKopConfig] = useState(() => {
    try {
      const saved = JSON.parse(safeLocalGet("siperangkat_kop_config", "null"));
      if (saved && typeof saved === "object") return saved;
    } catch {
      // ignore
    }
    return {
      enabled: false,
      line1: "PEMERINTAH KABUPATEN TANGERANG",
      line2: "DINAS PENDIDIKAN",
      line3: "",
      line4: "",
      borderStyle: "double",
      align: "center",
      logoLeft: "",
      logoRight: "",
    };
  });

  // === API KEYS ===
  const [aiOrder, setAiOrder] = useState(() => safeLocalGet("sipa_ai_order", "auto"));
  const [geminiKey, setGeminiKey] = useState(() => safeLocalGet("sipa_gemini_key", ""));
  const [openaiKey, setOpenaiKey] = useState(() => safeLocalGet("sipa_openai_key", ""));
  const [claudeKey, setClaudeKey] = useState(() => safeLocalGet("sipa_claude_key", ""));

  const coverLogoInputRef = useRef(null);
  const kopLogoLeftRef = useRef(null);
  const kopLogoRightRef = useRef(null);

  const annualModeActive = isAnnualSemester(semester);
  const activeTabMeta = NAV_TABS.find((t) => t.id === activeTab) || DOC_TABS[0];
  const activeAccent = TAB_ACCENT_META[activeTab] || TAB_ACCENT_META.kaldik;
  const activeLevelsObjects = LEVEL_KOGNITIF_LIST.filter((l) => selectedCognitiveLevels.includes(l.code));
  const activeLevelBadgeText =
    selectedCognitiveLevels.length > 0 ? selectedCognitiveLevels.join(", ") : "Belum dipilih";

  const notify = useCallback((type, text) => {
    setNotice({ type, text, id: Date.now() });
    setTimeout(() => setNotice((curr) => (curr?.text === text ? null : curr)), 4000);
  }, []);

  // Persistensi preferensi ringan
  useEffect(() => { safeLocalSet("siperangkat_dark_mode", darkChrome ? "1" : "0"); }, [darkChrome]);
  useEffect(() => { safeLocalSet("sipa_nama_sekolah", namaSekolah); }, [namaSekolah]);
  useEffect(() => { safeLocalSet("sipa_tahun_pelajaran", tahunPelajaran); }, [tahunPelajaran]);
  useEffect(() => { safeLocalSet("sipa_kota_sekolah", kotaSekolah); }, [kotaSekolah]);
  useEffect(() => { safeLocalSet("sipa_nama_guru", namaGuru); }, [namaGuru]);
  useEffect(() => { safeLocalSet("sipa_nip_guru", nipGuru); }, [nipGuru]);
  useEffect(() => { safeLocalSet("sipa_nama_kepsek", namaKepsek); }, [namaKepsek]);
  useEffect(() => { safeLocalSet("sipa_nip_kepsek", nipKepsek); }, [nipKepsek]);
  useEffect(() => { safeLocalSet("siperangkat_kop_config", JSON.stringify(kopConfig)); }, [kopConfig]);

  // Tutup modal dengan Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowSetupModal(false);
        setShowCoverModal(false);
        setShowKopModal(false);
        setShowKeyModal(false);
        setShowHistoryDrawer(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    if (!auth) return undefined;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      if (u && db) fetchCloudHistory(u.uid);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCloudHistory = async (uid) => {
    if (!db || !uid) return;
    setLoadingHistory(true);
    try {
      const q = query(collection(db, "siperangkat_projects"), where("uid", "==", uid));
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setHistoryList(items);
    } catch (err) {
      console.error("Gagal memuat riwayat cloud:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleLogin = async () => {
    if (!auth || !googleProvider) {
      notify("error", "Konfigurasi Firebase belum diisi di environment (.env).");
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
      notify("success", "Berhasil masuk dengan akun Google.");
    } catch (err) {
      notify("error", err?.message || "Gagal masuk.");
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setHistoryList([]);
      notify("success", "Berhasil keluar dari akun.");
    } catch (err) {
      notify("error", err?.message || "Gagal keluar.");
    }
  };

  const autoSaveCurrentProjectToLocal = useCallback(() => {
    const filledTabs = DOC_TABS.filter((t) => Boolean((docs[t.id] || "").trim())).map((t) => t.id);
    const title = `${mataPelajaran || "Perangkat"} — ${kelas || "Kelas"} (${semester})`;
    const proj = {
      id: currentProjectId,
      title,
      namaSekolah,
      tahunPelajaran,
      kotaSekolah,
      namaGuru,
      nipGuru,
      namaKepsek,
      nipKepsek,
      fase,
      kelas,
      semester,
      jpSemester1,
      jpSemester2,
      durasiPertemuan,
      mataPelajaran,
      cp,
      docs,
      filledTabs,
      activeTpEntries,
      updatedAt: new Date().toLocaleString("id-ID"),
    };
    setLocalProjects((prev) => {
      const next = [proj, ...prev.filter((p) => p.id !== currentProjectId)].slice(0, 25);
      safeLocalSet("siperangkat_local_projects", JSON.stringify(next));
      return next;
    });
    return proj;
  }, [
    currentProjectId, mataPelajaran, kelas, semester, namaSekolah, tahunPelajaran,
    kotaSekolah, namaGuru, nipGuru, namaKepsek, nipKepsek, fase, jpSemester1,
    jpSemester2, durasiPertemuan, cp, docs, activeTpEntries,
  ]);

  const handleSaveToCloud = async () => {
    const proj = autoSaveCurrentProjectToLocal();
    if (!user || !db) {
      notify("success", "Tersimpan di browser lokal.");
      return;
    }
    try {
      await addDoc(collection(db, "siperangkat_projects"), {
        ...proj,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
      notify("success", "Tersimpan di browser & cloud akun Google.");
      fetchCloudHistory(user.uid);
    } catch (err) {
      notify("error", `Tersimpan lokal, gagal sinkron cloud: ${err?.message || ""}`);
    }
  };

  const handleNewProject = () => {
    autoSaveCurrentProjectToLocal();
    setCurrentProjectId(`proj_${Date.now()}`);
    setDocs(EMPTY_DOCS());
    setActiveTpEntries([]);
    notify("success", "Paket baru siap disusun (proyek sebelumnya tersimpan di Riwayat).");
  };

  const handleLoadLocalProject = (proj) => {
    setCurrentProjectId(proj.id || `proj_${Date.now()}`);
    if (proj.namaSekolah) setNamaSekolah(proj.namaSekolah);
    if (proj.tahunPelajaran) setTahunPelajaran(proj.tahunPelajaran);
    if (proj.kotaSekolah) setKotaSekolah(proj.kotaSekolah);
    if (proj.namaGuru !== undefined) setNamaGuru(proj.namaGuru);
    if (proj.nipGuru !== undefined) setNipGuru(proj.nipGuru);
    if (proj.namaKepsek !== undefined) setNamaKepsek(proj.namaKepsek);
    if (proj.nipKepsek !== undefined) setNipKepsek(proj.nipKepsek);
    if (proj.fase) setFase(proj.fase);
    if (proj.kelas) setKelas(proj.kelas);
    if (proj.semester) setSemester(proj.semester);
    if (proj.jpSemester1) setJpSemester1(proj.jpSemester1);
    if (proj.jpSemester2) setJpSemester2(proj.jpSemester2);
    if (proj.durasiPertemuan) setDurasiPertemuan(proj.durasiPertemuan);
    if (proj.mataPelajaran) setMataPelajaran(proj.mataPelajaran);
    if (proj.cp !== undefined) setCp(proj.cp);
    if (proj.docs) setDocs({ ...EMPTY_DOCS(), ...proj.docs });
    if (Array.isArray(proj.activeTpEntries)) setActiveTpEntries(proj.activeTpEntries);
    setShowHistoryDrawer(false);
    notify("success", `Membuka kembali: ${proj.title}`);
  };

  const handleDeleteLocalProject = (id) => {
    setLocalProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      safeLocalSet("siperangkat_local_projects", JSON.stringify(next));
      return next;
    });
    notify("success", "Paket lokal dihapus.");
  };

  const handleLoadHistoryItem = (item) => handleLoadLocalProject(item);

  const handleDeleteHistoryItem = async (id) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, "siperangkat_projects", id));
      setHistoryList((prev) => prev.filter((x) => x.id !== id));
      notify("success", "Riwayat cloud dihapus.");
    } catch (err) {
      notify("error", err?.message || "Gagal menghapus riwayat cloud.");
    }
  };

  const handleSemesterChange = (val) => setSemester(val);

  const applyCognitivePreset = (levels) => setSelectedCognitiveLevels([...levels]);

  const toggleCognitiveLevel = (code) => {
    setSelectedCognitiveLevels((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code].sort()
    );
  };

  const toggleSdKko = (kkoWord) => {
    setSelectedSdKkos((prev) =>
      prev.includes(kkoWord) ? prev.filter((w) => w !== kkoWord) : [...prev, kkoWord]
    );
  };

  const toggleDimensi = (dim) => {
    setDimensiTerpilih((prev) =>
      prev.includes(dim) ? prev.filter((d) => d !== dim) : [...prev, dim]
    );
  };

  const handleApplyManualTp = () => {
    const lines = manualTpInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      notify("error", "Tempelkan minimal 1 baris Tujuan Pembelajaran (TP).");
      return;
    }
    const entries = lines.map((line, idx) => {
      const semTag = /\[\s*sem(ester)?\s*2\s*\]/i.test(line)
        ? SEMESTER_GENAP
        : /\[\s*sem(ester)?\s*1\s*\]/i.test(line)
        ? SEMESTER_GANJIL
        : annualModeActive
        ? idx < Math.ceil(lines.length / 2)
          ? SEMESTER_GANJIL
          : SEMESTER_GENAP
        : normalizeSingleSemester(semester);
      return {
        id: `tp_${Date.now()}_${idx}`,
        code: `TP.${idx + 1}`,
        semester: semTag,
        text: line.replace(/^\[\s*sem(ester)?\s*[12]\s*\]\s*/i, ""),
      };
    });
    setActiveTpEntries(entries);
    notify("success", `${entries.length} TP manual berhasil diaktifkan.`);
  };

  const handleSaveCurrentTpToArchive = () => {
    if (activeTpEntries.length === 0) {
      notify("error", "Belum ada TP aktif untuk disimpan ke arsip.");
      return;
    }
    const newItems = activeTpEntries.map((tp, idx) => ({
      id: `arch_${Date.now()}_${idx}`,
      label: `${mataPelajaran} • ${kelas} • ${shortSemesterBadge(tp.semester)}`,
      text: tp.text,
    }));
    setArsipTpFase((prev) => [...newItems, ...prev]);
    notify("success", `${newItems.length} TP ditambahkan ke Arsip TP Fase.`);
  };

  const handleRemoveArchiveItem = (id) => setArsipTpFase((prev) => prev.filter((x) => x.id !== id));
  const handleClearArchive = () => setArsipTpFase([]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setSchoolLogoDataUrl(result);
      safeLocalSet("siperangkat_school_logo", result);
      notify("success", "Logo sekolah berhasil diunggah.");
    };
    reader.readAsDataURL(file);
  };

  const handleKopLogoUpload = (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setKopConfig((prev) => ({
        ...prev,
        [side === "left" ? "logoLeft" : "logoRight"]: result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveApiKeys = (e) => {
    e.preventDefault();
    safeLocalSet("sipa_ai_order", aiOrder);
    safeLocalSet("sipa_gemini_key", geminiKey.trim());
    safeLocalSet("sipa_openai_key", openaiKey.trim());
    safeLocalSet("sipa_claude_key", claudeKey.trim());
    setShowKeyModal(false);
    setTestingKeyStatus(null);
    notify("success", "Pengaturan API Key berhasil disimpan di browser.");
  };

  const handleTestApiConnection = async () => {
    const activeKey = geminiKey.trim() || openaiKey.trim() || claudeKey.trim();
    if (!activeKey) {
      setTestingKeyStatus({ type: "error", text: "Isi minimal satu API Key terlebih dahulu." });
      return;
    }
    setTestingKeyStatus({ type: "info", text: "Memeriksa koneksi API..." });
    try {
      if (geminiKey.trim() && (aiOrder === "auto" || aiOrder === "gemini")) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(geminiKey.trim())}`
        );
        if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
        setTestingKeyStatus({ type: "success", text: "Koneksi Google Gemini berhasil!" });
        return;
      }
      setTestingKeyStatus({ type: "success", text: "Format API Key terdeteksi. Siap digunakan." });
    } catch (err) {
      setTestingKeyStatus({ type: "error", text: `Gagal terhubung: ${err?.message || "Periksa API Key"}` });
    }
  };

  const buildDraftFallback = (tabId) => {
    const lingkupS1 = [lingkupSem1_1, lingkupSem1_2, lingkupSem1_3, lingkupSem1_4, lingkupSem1_5]
      .filter(Boolean)
      .join(", ") || "(Belum diisi)";
    const lingkupS2 = [lingkupSem2_1, lingkupSem2_2, lingkupSem2_3, lingkupSem2_4, lingkupSem2_5]
      .filter(Boolean)
      .join(", ") || "(Belum diisi)";
    const customKkos = [customKko1, customKko2, customKko3, customKko4, customKko5].filter(Boolean);
    const kkoAll = [...selectedSdKkos, ...customKkos].join(", ") || "Sesuai level kognitif";
    const meta = DOC_TABS.find((t) => t.id === tabId) || DOC_TABS[0];

    return `${meta.fullName.toUpperCase()}
============================================================
Satuan Pendidikan : ${namaSekolah}
Tahun Pelajaran   : ${tahunPelajaran}
Mata Pelajaran    : ${mataPelajaran}
Fase / Kelas      : ${fase} / ${kelas}
Mode Semester     : ${semester}
Alokasi Waktu     : ${formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan)}
Lingkup Sem 1     : ${lingkupS1}
Lingkup Sem 2     : ${lingkupS2}
Level Kognitif    : ${activeLevelBadgeText}
KKO Prioritas     : ${kkoAll}
Dimensi Lulusan   : ${dimensiTerpilih.join(", ") || "-"}
Pendekatan KKTP   : ${pendekatanKktp}
Model Belajar     : ${modelPembelajaran} (${jumlahPertemuan})
------------------------------------------------------------

[Draf Kerangka ${meta.label}]
1. Tambahkan Gemini / OpenAI / Claude API Key pada menu "API Key" untuk menyusun isi otomatis berbasis AI.
2. Anda juga dapat mengetik atau mengedit langsung dokumen ini di editor.

Pengesahan (${kotaSekolah || "Kota"}, ${getSignatureYearLabel(tahunPelajaran)})
Kepala Sekolah: ${namaKepsek || "___________________"} (NIP. ${nipKepsek || "-"})
Guru Mata Pelajaran: ${namaGuru || "___________________"} (NIP. ${nipGuru || "-"})
`;
  };

  const handleGenerateDoc = async (tabId = activeTab) => {
    setIsGenerating(true);
    const key = geminiKey.trim();
    const prompt = `Susun dokumen resmi Kurikulum Merdeka Kemendikdasmen: ${activeTabMeta.fullName}.
Sekolah: ${namaSekolah}, Tahun Pelajaran: ${tahunPelajaran}, Mapel: ${mataPelajaran}, ${fase} / ${kelas}, Semester: ${semester}.
Alokasi JP: ${formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan)}.
CP: ${cp || "-"}.
Lingkup Materi Sem 1: ${[lingkupSem1_1, lingkupSem1_2, lingkupSem1_3, lingkupSem1_4, lingkupSem1_5].filter(Boolean).join(", ") || "-"}.
Lingkup Materi Sem 2: ${[lingkupSem2_1, lingkupSem2_2, lingkupSem2_3, lingkupSem2_4, lingkupSem2_5].filter(Boolean).join(", ") || "-"}.
Level Kognitif: ${activeLevelBadgeText}. KKO: ${[...selectedSdKkos, customKko1, customKko2, customKko3, customKko4, customKko5].filter(Boolean).join(", ") || "-"}.
Dimensi Profil Lulusan: ${dimensiTerpilih.join(", ")}.
Gunakan bahasa Indonesia baku, terstruktur, rapi, dan siap cetak.`;

    try {
      if (key && (aiOrder === "auto" || aiOrder === "gemini")) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        if (!res.ok) throw new Error(`Gemini API Error (${res.status})`);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (!text) throw new Error("Respons AI kosong.");
        setDocs((prev) => ({ ...prev, [tabId]: text }));
        notify("success", `Dokumen ${activeTabMeta.label} berhasil disusun dengan AI!`);
      } else {
        setDocs((prev) => ({ ...prev, [tabId]: buildDraftFallback(tabId) }));
        notify("success", `Kerangka ${activeTabMeta.label} dibuat. Isi API Key untuk generasi AI penuh.`);
      }
    } catch (err) {
      setDocs((prev) => ({ ...prev, [tabId]: buildDraftFallback(tabId) }));
      notify("error", `Fallback kerangka dipakai: ${err?.message || "Gagal memanggil AI."}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintCurrentDoc = () => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      notify("error", "Izinkan pop-up browser untuk mencetak dokumen.");
      return;
    }
    const kopHtml = buildKopSuratHtml(kopConfig, namaSekolah);
    const bodyText = escapeHtml(docs[activeTab] || buildDraftFallback(activeTab));
    win.document.write(`<!doctype html><html><head><title>${escapeHtml(activeTabMeta.fullName)}</title>
      <style>
        @page { size: A4; margin: 18mm; }
        body { font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; font-size: 12px; }
        pre { white-space: pre-wrap; font-family: inherit; margin: 0; }
      </style></head><body>${kopHtml}<pre>${bodyText}</pre></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  const handlePrintCoverA4 = () => {
    const win = window.open("", "_blank", "width=850,height=1000");
    if (!win) {
      notify("error", "Izinkan pop-up browser untuk mencetak Cover A4.");
      return;
    }
    win.document.write(`<!doctype html><html><head><title>Cover A4 - ${escapeHtml(mataPelajaran)}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: Georgia, serif; margin: 0; padding: 0; color: #0f172a; }
        .cover { border: 4px double #0f766e; min-height: 262mm; padding: 24px 32px; display: flex; flex-direction: column; justify-content: space-between; text-align: center; box-sizing: border-box; }
        .meta { text-align: left; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; padding: 14px 16px; margin: 12px auto; width: 82%; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.9; }
      </style></head><body>
      <div class="cover">
        <div>
          <div style="font-size:13px;font-weight:700;letter-spacing:1px;color:#0f766e;text-transform:uppercase;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">${escapeHtml(coverTopHeader)}</div>
          <h1 style="font-size:28px;margin:28px 0 12px;text-transform:uppercase;">${escapeHtml(coverMainTitle)}</h1>
          <div style="font-family:Arial,sans-serif;font-size:13px;background:#f0fdfa;border:1px solid #99f6e4;padding:10px 14px;border-radius:8px;display:inline-block;">${escapeHtml(coverSubList)}</div>
        </div>
        <div style="margin:20px 0;">
          ${schoolLogoDataUrl ? `<img src="${schoolLogoDataUrl}" style="max-height:140px;max-width:140px;object-fit:contain;" />` : `<div style="height:120px;width:120px;border:2px dashed #94a3b8;margin:0 auto;display:flex;align-items:center;justify-content:center;color:#94a3b8;">LOGO</div>`}
        </div>
        <div class="meta">
          <div><strong>Mata Pelajaran:</strong> ${escapeHtml(mataPelajaran)}</div>
          <div><strong>Fase / Kelas:</strong> ${escapeHtml(fase)} / ${escapeHtml(kelas)}</div>
          <div><strong>Semester:</strong> ${escapeHtml(semester)}</div>
          <div><strong>Alokasi Waktu:</strong> ${escapeHtml(formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan))}</div>
        </div>
        <div style="font-family:Arial,sans-serif;font-size:13px;">
          <div style="color:#475569;">Disusun Oleh:</div>
          <div style="font-size:15px;font-weight:700;text-decoration:underline;margin-top:4px;">${escapeHtml(namaGuru || "Nama Guru")}</div>
          <div>NIP. ${escapeHtml(nipGuru || "-")}</div>
        </div>
        <div style="border-top:2px solid #0f766e;padding-top:12px;">
          <div style="font-size:17px;font-weight:800;text-transform:uppercase;color:#115e59;">${escapeHtml(namaSekolah || "NAMA SEKOLAH")}</div>
          <div style="font-size:14px;font-weight:700;margin-top:4px;">${escapeHtml(kotaSekolah)} • Tahun Pelajaran ${escapeHtml(tahunPelajaran)}</div>
        </div>
      </div></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleDownloadTxt = () => {
    const content = docs[activeTab] || buildDraftFallback(activeTab);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTab}_${(mataPelajaran || "perangkat").toLowerCase().replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filledCount = DOC_TABS.filter((t) => Boolean((docs[t.id] || "").trim())).length;

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${darkChrome ? "bg-slate-950 text-slate-100" : "bg-teal-50/40 text-slate-900"}`}>
      {/* === HEADER === */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${darkChrome ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-teal-100 shadow-2xs"}`}>
        <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold truncate">{DEFAULT_APP_TITLE}</h1>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                  {DEFAULT_APP_BADGE}
                </span>
              </div>
              <p className={`text-[11px] truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                {DEFAULT_APP_SUBTITLE}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">

            <button
              type="button"
              onClick={() => setShowCoverModal(true)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Cover A4
            </button>
            <button
              type="button"
              onClick={() => setShowKeyModal(true)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              API Key
            </button>
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`}
            >
              <History className="w-3.5 h-3.5" />
              Riwayat ({localProjects.length})
            </button>
            <button
              type="button"
              onClick={() => setDarkChrome((v) => !v)}
              title="Ubah Tema Tampilan"
              className={`p-1.5 rounded-xl border ${darkChrome ? "bg-slate-800 border-slate-700 text-amber-300" : "bg-white border-slate-200 text-slate-600"}`}
            >
              {darkChrome ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                title={`Keluar (${user.email})`}
                className="p-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              hasFirebaseConfig && (
                <button
                  type="button"
                  onClick={handleLogin}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Masuk
                </button>
              )
            )}
          </div>
        </div>

        {/* === TAB MENU (DATA & IDENTITAS, 9 MODUL DOKUMEN, KOP SEKOLAH) === */}
        <div className="max-w-[1600px] mx-auto px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {NAV_TABS.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            const accent = TAB_ACCENT_META[t.id] || TAB_ACCENT_META.kaldik;
            const done = !t.isConfig && Boolean((docs[t.id] || "").trim());
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                  isActive
                    ? accent.active + " border-transparent"
                    : darkChrome
                    ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {done && <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-emerald-600"}`} />}
              </button>
            );
          })}
        </div>
      </header>

      {/* === NOTIFIKASI === */}
      {notice && (
        <div className="max-w-[1600px] w-full mx-auto px-4 pt-3">
          <div
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border ${
              notice.type === "error"
                ? "bg-rose-50 text-rose-800 border-rose-200"
                : "bg-emerald-50 text-emerald-800 border-emerald-200"
            }`}
          >
            <span className="flex items-center gap-2">
              {notice.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {notice.text}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="p-0.5 hover:opacity-70">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* === AREA KERJA UTAMA === */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Ringkasan Cepat Kiri */}
        <aside className="lg:col-span-3 space-y-3">
          <div className={`rounded-2xl border p-4 space-y-2.5 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-teal-100 shadow-2xs"}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-teal-600">
                Ringkasan Perangkat
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {filledCount}/9 Modul
              </span>
            </div>
            <div className="text-xs space-y-1">
              <div><strong>Sekolah:</strong> {namaSekolah || "-"}</div>
              <div><strong>Mapel:</strong> {mataPelajaran || "-"}</div>
              <div><strong>Fase / Kelas:</strong> {fase} • {kelas}</div>
              <div><strong>Semester:</strong> {semester}</div>
              <div><strong>JP:</strong> {jpSemester1} / {jpSemester2}</div>
              <div><strong>Level Kognitif:</strong> {activeLevelBadgeText}</div>
            </div>
            <div className="pt-2 flex flex-col gap-1.5">
              {!activeTabMeta.isConfig && (
                <button
                  type="button"
                  onClick={() => handleGenerateDoc(activeTab)}
                  disabled={isGenerating}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {isGenerating ? "Menyusun..." : `Susun ${activeTabMeta.label}`}
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveToCloud}
                className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700" : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"}`}
              >
                <Check className="w-3.5 h-3.5" />
                Simpan Paket
              </button>
              <button
                type="button"
                onClick={handleNewProject}
                className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Paket Baru
              </button>
            </div>
          </div>

          <div className={`rounded-2xl border p-4 space-y-2 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-teal-100 shadow-2xs"}`}>
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Parameter RPM &amp; KKTP
            </h3>
            <div>
              <label className="block text-[11px] font-bold mb-1">Pendekatan KKTP</label>
              <select
                value={pendekatanKktp}
                onChange={(e) => setPendekatanKktp(e.target.value)}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {PENDEKATAN_KKTP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Model Pembelajaran</label>
              <select
                value={modelPembelajaran}
                onChange={(e) => setModelPembelajaran(e.target.value)}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {MODEL_PEMBELAJARAN_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Jumlah Pertemuan</label>
              <select
                value={jumlahPertemuan}
                onChange={(e) => setJumlahPertemuan(e.target.value)}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {JUMLAH_PERTEMUAN_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* Kanvas Editor Dokumen & Panel Pengaturan */}
        <section className="lg:col-span-9 flex flex-col gap-3">
          {activeTab === "identitas" ? (
            <div className={`rounded-2xl border-t-4 border shadow-sm p-5 space-y-4 ${activeAccent.bar} ${darkChrome ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-teal-100 text-slate-900"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
                <div>
                  <h2 className="text-sm font-extrabold">Pengaturan Data &amp; Identitas</h2>
                  <p className="text-[11px] text-slate-500">Data ini otomatis digunakan pada seluruh 9 modul dokumen.</p>
                </div>
                <div className="flex gap-2">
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
                </div>
              </div>
              {setupTab === "identitas" ? (
                <div className="space-y-3 text-slate-900">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold mb-1">Nama Sekolah / Madrasah</label>
                      <input type="text" value={namaSekolah} onChange={(e) => setNamaSekolah(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Tahun Pelajaran</label>
                      <input type="text" value={tahunPelajaran} onChange={(e) => setTahunPelajaran(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Kota / Kabupaten</label>
                    <input type="text" value={kotaSekolah} onChange={(e) => setKotaSekolah(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Nama Guru &amp; Gelar</label>
                      <input type="text" value={namaGuru} onChange={(e) => setNamaGuru(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">NIP / NUPTK Guru</label>
                      <input type="text" value={nipGuru} onChange={(e) => setNipGuru(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Nama Kepala Sekolah</label>
                      <input type="text" value={namaKepsek} onChange={(e) => setNamaKepsek(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">NIP / NUPTK Kepsek</label>
                      <input type="text" value={nipKepsek} onChange={(e) => setNipKepsek(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Fase</label>
                      <select value={fase} onChange={(e) => setFase(e.target.value)} className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-xl bg-white">
                        {FASE_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Kelas Target</label>
                      <input type="text" value={kelas} onChange={(e) => setKelas(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Mata Pelajaran</label>
                      <input type="text" value={mataPelajaran} onChange={(e) => setMataPelajaran(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                  </div>
                  <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-700 mb-1">JP Semester 1</label>
                      <input type="text" value={jpSemester1} onChange={(e) => setJpSemester1(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-700 mb-1">JP Semester 2</label>
                      <input type="text" value={jpSemester2} onChange={(e) => setJpSemester2(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-700 mb-1">Format Pertemuan</label>
                      <input type="text" value={durasiPertemuan} onChange={(e) => setDurasiPertemuan(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button type="button" onClick={() => { autoSaveCurrentProjectToLocal(); notify("success", "Data & Identitas tersimpan."); }} className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white">
                      Simpan Data &amp; Identitas
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-slate-900">
                  <textarea rows={3} value={cp} onChange={(e) => setCp(e.target.value)} placeholder="Tempelkan teks Capaian Pembelajaran (CP) resmi BSKAP di sini..." className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-2.5 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-indigo-950">Ruang Lingkup Semester 1 ({jpSemester1})</div>
                      <input type="text" value={lingkupSem1_1} onChange={(e) => setLingkupSem1_1(e.target.value)} placeholder="Materi Sem 1 #1" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem1_2} onChange={(e) => setLingkupSem1_2(e.target.value)} placeholder="Materi Sem 1 #2" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem1_3} onChange={(e) => setLingkupSem1_3(e.target.value)} placeholder="Materi Sem 1 #3" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem1_4} onChange={(e) => setLingkupSem1_4(e.target.value)} placeholder="Materi Sem 1 #4" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem1_5} onChange={(e) => setLingkupSem1_5(e.target.value)} placeholder="Materi Sem 1 #5" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                    </div>
                    <div className="bg-violet-50/80 border border-violet-200 rounded-xl p-2.5 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-violet-950">Ruang Lingkup Semester 2 ({jpSemester2})</div>
                      <input type="text" value={lingkupSem2_1} onChange={(e) => setLingkupSem2_1(e.target.value)} placeholder="Materi Sem 2 #1" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem2_2} onChange={(e) => setLingkupSem2_2(e.target.value)} placeholder="Materi Sem 2 #2" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem2_3} onChange={(e) => setLingkupSem2_3(e.target.value)} placeholder="Materi Sem 2 #3" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem2_4} onChange={(e) => setLingkupSem2_4(e.target.value)} placeholder="Materi Sem 2 #4" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                      <input type="text" value={lingkupSem2_5} onChange={(e) => setLingkupSem2_5(e.target.value)} placeholder="Materi Sem 2 #5" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DIMENSI_PROFIL_LULUSAN.map((dim) => {
                      const active = dimensiTerpilih.includes(dim);
                      return (
                        <button key={dim} type="button" onClick={() => toggleDimensi(dim)} className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold ${active ? "bg-indigo-900 text-white border-indigo-900" : "bg-white text-slate-700 border-slate-300"}`}>
                          {active ? "✓ " : "+ "}{dim}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === "kop" ? (
            <div className={`rounded-2xl border-t-4 border shadow-sm p-5 space-y-4 ${activeAccent.bar} ${darkChrome ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-teal-100 text-slate-900"}`}>
              <div className="border-b border-slate-200/70 pb-3">
                <h2 className="text-sm font-extrabold">Pengaturan Kop Sekolah</h2>
                <p className="text-[11px] text-slate-500">Terpisah dari menu Data &amp; Identitas. Berlaku otomatis untuk semua dokumen saat diaktifkan.</p>
              </div>
              <label className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-slate-900 cursor-pointer">
                <span className="text-xs font-bold">Aktifkan Kop Surat di Semua Dokumen</span>
                <input type="checkbox" checked={kopConfig.enabled} onChange={(e) => setKopConfig((p) => ({ ...p, enabled: e.target.checked }))} />
              </label>
              <div className="bg-white text-slate-900 border border-slate-200 rounded-lg p-4" dangerouslySetInnerHTML={{ __html: buildKopSuratHtml({ ...kopConfig, enabled: true }, namaSekolah) }} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900">
                <div className="space-y-2">
                  <input type="text" value={kopConfig.line1} onChange={(e) => setKopConfig((p) => ({ ...p, line1: e.target.value }))} placeholder="Baris 1 (Instansi Atas)" className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
                  <input type="text" value={kopConfig.line2} onChange={(e) => setKopConfig((p) => ({ ...p, line2: e.target.value }))} placeholder="Baris 2 (Dinas / Yayasan)" className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
                  <input type="text" value={kopConfig.line3} onChange={(e) => setKopConfig((p) => ({ ...p, line3: e.target.value }))} placeholder={namaSekolah || "Nama Sekolah"} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white font-semibold" />
                  <textarea rows={2} value={kopConfig.line4} onChange={(e) => setKopConfig((p) => ({ ...p, line4: e.target.value }))} placeholder="Alamat, Telepon, Email..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
                </div>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <select value={kopConfig.borderStyle} onChange={(e) => setKopConfig((p) => ({ ...p, borderStyle: e.target.value }))} className="px-2 py-1.5 text-xs border rounded-lg bg-white">
                      <option value="double">Garis Ganda</option>
                      <option value="single">Garis Tunggal</option>
                      <option value="none">Tanpa Garis</option>
                    </select>
                    <select value={kopConfig.align} onChange={(e) => setKopConfig((p) => ({ ...p, align: e.target.value }))} className="px-2 py-1.5 text-xs border rounded-lg bg-white">
                      <option value="center">Tengah</option>
                      <option value="left">Kiri</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border rounded-xl p-2 text-center bg-slate-50">
                      <div className="text-[11px] font-bold mb-1">Logo Kiri</div>
                      <input ref={kopLogoLeftRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("left", e)} className="hidden" />
                      <button type="button" onClick={() => kopLogoLeftRef.current?.click()} className="w-full px-2 py-1 rounded text-[11px] font-bold bg-indigo-700 text-white">Unggah</button>
                    </div>
                    <div className="border rounded-xl p-2 text-center bg-slate-50">
                      <div className="text-[11px] font-bold mb-1">Logo Kanan</div>
                      <input ref={kopLogoRightRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("right", e)} className="hidden" />
                      <button type="button" onClick={() => kopLogoRightRef.current?.click()} className="w-full px-2 py-1 rounded text-[11px] font-bold bg-indigo-700 text-white">Unggah</button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={() => notify("success", "Pengaturan Kop Sekolah tersimpan.")} className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white">
                  Simpan Pengaturan Kop
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-teal-100 shadow-2xs"}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${activeAccent.dot}`} />
                  <h2 className="text-sm font-extrabold truncate">{activeTabMeta.fullName}</h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh .TXT
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintCurrentDoc}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak / PDF
                  </button>
                </div>
              </div>

              <div className={`bg-white text-slate-900 rounded-2xl border-t-4 border border-slate-200 shadow-sm p-6 min-h-[600px] flex flex-col ${activeAccent.bar}`}>
                {kopConfig.enabled && (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: buildKopSuratHtml(kopConfig, namaSekolah),
                    }}
                  />
                )}
                <textarea
                  value={docs[activeTab] || ""}
                  onChange={(e) => setDocs((prev) => ({ ...prev, [activeTab]: e.target.value }))}
                  placeholder={`Klik "Susun ${activeTabMeta.label}" di panel kiri atau mulai ketik dokumen Anda di sini...`}
                  className="flex-1 w-full min-h-[520px] resize-y text-sm leading-relaxed text-slate-900 bg-white focus:outline-none font-sans"
                />
              </div>
            </>
          )}
        </section>
      </main>

      {/* === MODAL IDENTITAS, CP & KKO === */}
      {showSetupModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSetupModal(false);
          }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className={`rounded-2xl max-w-5xl w-full shadow-2xl border max-h-[92vh] flex flex-col transition-colors ${darkChrome ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="text-sm font-extrabold">Pengaturan Identitas, CP, Lingkup Materi &amp; Level Kognitif</h2>
                <p className="text-[11px] text-slate-500">Data ini otomatis digunakan pada seluruh 9 modul dokumen.</p>
              </div>
              <button type="button" onClick={() => setShowSetupModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 flex gap-2 shrink-0">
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
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
              {setupTab === "identitas" && (
                <div className="space-y-4 lg:col-span-3">
                  <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2.5 text-slate-900">
                    <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                      1. Identitas Satuan Pendidikan &amp; JP
                    </h2>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Sekolah / Madrasah</label>
                        <input type="text" value={namaSekolah} onChange={(e) => setNamaSekolah(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Tahun Pelajaran</label>
                        <input type="text" value={tahunPelajaran} onChange={(e) => setTahunPelajaran(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Kota / Kabupaten</label>
                      <input type="text" value={kotaSekolah} onChange={(e) => setKotaSekolah(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Guru &amp; Gelar</label>
                        <input type="text" value={namaGuru} onChange={(e) => setNamaGuru(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">NIP / NUPTK Guru</label>
                        <input type="text" value={nipGuru} onChange={(e) => setNipGuru(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Kepala Sekolah</label>
                        <input type="text" value={namaKepsek} onChange={(e) => setNamaKepsek(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">NIP / NUPTK Kepsek</label>
                        <input type="text" value={nipKepsek} onChange={(e) => setNipKepsek(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Fase</label>
                        <select value={fase} onChange={(e) => setFase(e.target.value)} className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-xl bg-white">
                          {FASE_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Kelas Target</label>
                        <input type="text" value={kelas} onChange={(e) => setKelas(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Mata Pelajaran</label>
                        <input type="text" value={mataPelajaran} onChange={(e) => setMataPelajaran(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Mode Semester Penyusunan</label>
                      <select value={semester} onChange={(e) => handleSemesterChange(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-indigo-300 rounded-xl bg-indigo-50/50 font-bold text-indigo-950">
                        {SEMESTER_OPTIONS.map((semOpt) => <option key={semOpt} value={semOpt}>{semOpt}</option>)}
                      </select>
                    </div>
                    <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-2.5 space-y-2">
                      <div className="text-[11px] font-extrabold text-teal-950">Alokasi JP per Semester</div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-700 mb-1">JP Sem 1</label>
                          <input type="text" value={jpSemester1} onChange={(e) => setJpSemester1(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold" />
                        </div>
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-700 mb-1">JP Sem 2</label>
                          <input type="text" value={jpSemester2} onChange={(e) => setJpSemester2(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-teal-300 rounded-lg bg-white font-semibold" />
                        </div>
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-700 mb-1">Format Pertemuan</label>
                          <input type="text" value={durasiPertemuan} onChange={(e) => setDurasiPertemuan(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {setupTab === "kurikulum" && (
                <>
                  <div className="space-y-4 lg:col-span-2 text-slate-900">
                    <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2.5">
                      <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-teal-600" />
                        2. Capaian Pembelajaran (CP), Lingkup Materi &amp; Level Kognitif
                      </h2>
                      <textarea rows={3} value={cp} onChange={(e) => setCp(e.target.value)} placeholder="Tempelkan teks Capaian Pembelajaran (CP) resmi BSKAP di sini..." className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-xl bg-white" />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-2.5 space-y-1.5">
                          <div className="text-[11px] font-extrabold text-indigo-950">Ruang Lingkup Semester 1 ({jpSemester1})</div>
                          <input type="text" value={lingkupSem1_1} onChange={(e) => setLingkupSem1_1(e.target.value)} placeholder="Materi Sem 1 #1" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem1_2} onChange={(e) => setLingkupSem1_2(e.target.value)} placeholder="Materi Sem 1 #2" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem1_3} onChange={(e) => setLingkupSem1_3(e.target.value)} placeholder="Materi Sem 1 #3" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem1_4} onChange={(e) => setLingkupSem1_4(e.target.value)} placeholder="Materi Sem 1 #4" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem1_5} onChange={(e) => setLingkupSem1_5(e.target.value)} placeholder="Materi Sem 1 #5" className="w-full px-2 py-1 text-xs border border-indigo-200 rounded-lg bg-white" />
                        </div>
                        <div className="bg-violet-50/80 border border-violet-200 rounded-xl p-2.5 space-y-1.5">
                          <div className="text-[11px] font-extrabold text-violet-950">Ruang Lingkup Semester 2 ({jpSemester2})</div>
                          <input type="text" value={lingkupSem2_1} onChange={(e) => setLingkupSem2_1(e.target.value)} placeholder="Materi Sem 2 #1" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem2_2} onChange={(e) => setLingkupSem2_2(e.target.value)} placeholder="Materi Sem 2 #2" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem2_3} onChange={(e) => setLingkupSem2_3(e.target.value)} placeholder="Materi Sem 2 #3" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem2_4} onChange={(e) => setLingkupSem2_4(e.target.value)} placeholder="Materi Sem 2 #4" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                          <input type="text" value={lingkupSem2_5} onChange={(e) => setLingkupSem2_5(e.target.value)} placeholder="Materi Sem 2 #5" className="w-full px-2 py-1 text-xs border border-violet-200 rounded-lg bg-white" />
                        </div>
                      </div>

                      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-blue-950">Input TP Manual (1 Baris = 1 TP)</label>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">{activeTpEntries.length} TP Aktif</span>
                        </div>
                        <textarea rows={2} value={manualTpInput} onChange={(e) => setManualTpInput(e.target.value)} placeholder="Tempel daftar TP..." className="w-full px-2 py-1 text-xs border border-blue-300 rounded-lg bg-white" />
                        <div className="flex gap-2">
                          <button type="button" onClick={handleApplyManualTp} className="flex-1 py-1.5 rounded-lg text-xs font-bold bg-indigo-900 text-white">Gunakan Daftar TP Manual</button>
                          <button type="button" onClick={handleSaveCurrentTpToArchive} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white">Arsipkan</button>
                        </div>
                      </div>

                      <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-indigo-950">Level Kognitif (C1–C6)</span>
                          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded-full">{activeLevelBadgeText}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {LEVEL_KOGNITIF_PRESETS.map((preset) => (
                            <button key={preset.id} type="button" onClick={() => applyCognitivePreset(preset.levels)} className="text-[10px] px-2 py-0.5 rounded-md border font-bold bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100">
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {LEVEL_KOGNITIF_LIST.map((lvl) => {
                            const isSelected = selectedCognitiveLevels.includes(lvl.code);
                            return (
                              <button key={lvl.code} type="button" onClick={() => toggleCognitiveLevel(lvl.code)} className={`text-left p-2 rounded-lg border text-[11px] font-bold ${isSelected ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-800 border-slate-300"}`}>
                                {isSelected ? "✓ " : ""}{lvl.code} — {lvl.name}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {activeLevelsObjects.flatMap((l) => l.sdKkOs).map((w) => {
                            const checked = selectedSdKkos.includes(w);
                            return (
                              <button key={w} type="button" onClick={() => toggleSdKko(w)} className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${checked ? "bg-teal-700 text-white border-teal-700" : "bg-white text-slate-700 border-slate-300"}`}>
                                {checked ? "✓ " : "+ "}{w}
                              </button>
                            );
                          })}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
                          <input type="text" value={customKko1} onChange={(e) => setCustomKko1(e.target.value)} placeholder="KKO 1" className="px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white" />
                          <input type="text" value={customKko2} onChange={(e) => setCustomKko2(e.target.value)} placeholder="KKO 2" className="px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white" />
                          <input type="text" value={customKko3} onChange={(e) => setCustomKko3(e.target.value)} placeholder="KKO 3" className="px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white" />
                          <input type="text" value={customKko4} onChange={(e) => setCustomKko4(e.target.value)} placeholder="KKO 4" className="px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white" />
                          <input type="text" value={customKko5} onChange={(e) => setCustomKko5(e.target.value)} placeholder="KKO 5" className="px-2 py-1 text-[11px] border border-teal-300 rounded-md bg-white" />
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="space-y-4 text-slate-900">
                    <section className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 space-y-2">
                      <h2 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        3. Dimensi Profil Lulusan
                      </h2>
                      <div className="flex flex-wrap gap-1.5">
                        {DIMENSI_PROFIL_LULUSAN.map((dim) => {
                          const active = dimensiTerpilih.includes(dim);
                          return (
                            <button key={dim} type="button" onClick={() => toggleDimensi(dim)} className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold ${active ? "bg-indigo-900 text-white border-indigo-900" : "bg-white text-slate-700 border-slate-300"}`}>
                              {active ? "✓ " : "+ "}{dim}
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-950">
                        <span>Arsip TP Fase</span>
                        <span>{arsipTpFase.length} Item</span>
                      </div>
                      <div className="max-h-32 overflow-y-auto space-y-1">
                        {arsipTpFase.map((item) => (
                          <div key={item.id} className="bg-white border border-amber-200 rounded px-2 py-1 text-[10px] flex justify-between gap-1">
                            <span className="truncate">{item.text}</span>
                            <button type="button" onClick={() => handleRemoveArchiveItem(item.id)} className="text-rose-600"><X className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                      {arsipTpFase.length > 0 && (
                        <button type="button" onClick={handleClearArchive} className="text-[10px] font-semibold text-rose-700 hover:underline">Kosongkan Arsip</button>
                      )}
                      <textarea rows={2} value={tpSebelumnya} onChange={(e) => setTpSebelumnya(e.target.value)} placeholder="Catatan TP sebelumnya (opsional)..." className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white" />
                      <select value={jumlahTp} onChange={(e) => setJumlahTp(e.target.value)} className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                        {JUMLAH_TP_OPTIONS.map((n) => <option key={n} value={n}>{n} Butir TP</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] text-slate-500">Tekan <strong>Esc</strong> atau klik area gelap untuk menutup.</span>
              <button
                type="button"
                onClick={() => {
                  autoSaveCurrentProjectToLocal();
                  setShowSetupModal(false);
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white flex items-center gap-1.5"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Sembunyikan &amp; Fokus ke Lembar Kerja
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL COVER A4 === */}
      {showCoverModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl max-w-3xl w-full p-5 shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${darkChrome ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-extrabold">Cetak Sampul / Cover Perangkat Pembelajaran (A4)</h2>
                <p className="text-[11px] text-slate-500">Unggah logo sekolah dan sesuaikan keterangan sampul.</p>
              </div>
              <button type="button" onClick={() => setShowCoverModal(false)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-900">
              <div className="space-y-2.5">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                    {schoolLogoDataUrl ? <img src={schoolLogoDataUrl} alt="Logo" className="max-w-full max-h-full object-contain" /> : <span className="text-[10px] text-slate-400">LOGO</span>}
                  </div>
                  <div className="space-y-1.5">
                    <input ref={coverLogoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    <button type="button" onClick={() => coverLogoInputRef.current?.click()} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-700 text-white flex items-center gap-1.5"><Upload className="w-3.5 h-3.5" />Unggah Logo</button>
                    {schoolLogoDataUrl && <button type="button" onClick={() => { setSchoolLogoDataUrl(""); safeLocalRemove("siperangkat_school_logo"); }} className="block text-[11px] font-semibold text-rose-600">Hapus Logo</button>}
                  </div>
                </div>
                <input type="text" value={coverTopHeader} onChange={(e) => setCoverTopHeader(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
                <input type="text" value={coverMainTitle} onChange={(e) => setCoverMainTitle(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold" />
                <textarea rows={2} value={coverSubList} onChange={(e) => setCoverSubList(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white" />
              </div>
              <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 flex items-center justify-center">
                <div className="w-[220px] aspect-[210/297] bg-white border-2 border-teal-700 rounded-md p-3.5 shadow-md flex flex-col justify-between text-center">
                  <div className="text-[7px] font-bold uppercase text-teal-800 border-b pb-1">{coverTopHeader}</div>
                  <div className="text-[10px] font-extrabold uppercase">{coverMainTitle}</div>
                  <div className="my-1 flex justify-center">
                    {schoolLogoDataUrl ? <img src={schoolLogoDataUrl} alt="Logo" className="h-14 w-14 object-contain" /> : <div className="h-14 w-14 rounded border border-dashed flex items-center justify-center text-[7px] text-slate-400">LOGO</div>}
                  </div>
                  <div className="text-[7.5px] text-left border-y py-1.5">
                    <div><strong>Mapel:</strong> {mataPelajaran}</div>
                    <div><strong>Kelas:</strong> {kelas}</div>
                  </div>
                  <div className="text-[7.5px] font-bold">{namaSekolah} • {tahunPelajaran}</div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button type="button" onClick={() => setShowCoverModal(false)} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">Tutup</button>
              <button type="button" onClick={handlePrintCoverA4} className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white flex items-center gap-1.5"><Printer className="w-4 h-4" />Cetak Cover A4</button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL KOP SEKOLAH === */}
      {showKopModal && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setShowKopModal(false); }} className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl max-w-3xl w-full p-5 shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${darkChrome ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-sm font-extrabold">Pengaturan Kop Sekolah</h2>
              <button type="button" onClick={() => setShowKopModal(false)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            <label className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-slate-900 cursor-pointer">
              <span className="text-xs font-bold">Aktifkan Kop Surat di Semua Dokumen</span>
              <input type="checkbox" checked={kopConfig.enabled} onChange={(e) => setKopConfig((p) => ({ ...p, enabled: e.target.checked }))} />
            </label>
            <div className="bg-white text-slate-900 border border-slate-200 rounded-lg p-4" dangerouslySetInnerHTML={{ __html: buildKopSuratHtml({ ...kopConfig, enabled: true }, namaSekolah) }} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900">
              <div className="space-y-2">
                <input type="text" value={kopConfig.line1} onChange={(e) => setKopConfig((p) => ({ ...p, line1: e.target.value }))} placeholder="Baris 1" className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
                <input type="text" value={kopConfig.line2} onChange={(e) => setKopConfig((p) => ({ ...p, line2: e.target.value }))} placeholder="Baris 2" className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
                <input type="text" value={kopConfig.line3} onChange={(e) => setKopConfig((p) => ({ ...p, line3: e.target.value }))} placeholder={namaSekolah || "Nama Sekolah"} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white font-semibold" />
                <textarea rows={2} value={kopConfig.line4} onChange={(e) => setKopConfig((p) => ({ ...p, line4: e.target.value }))} placeholder="Alamat, Telepon, Email..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white" />
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select value={kopConfig.borderStyle} onChange={(e) => setKopConfig((p) => ({ ...p, borderStyle: e.target.value }))} className="px-2 py-1.5 text-xs border rounded-lg bg-white">
                    <option value="double">Garis Ganda</option>
                    <option value="single">Garis Tunggal</option>
                    <option value="none">Tanpa Garis</option>
                  </select>
                  <select value={kopConfig.align} onChange={(e) => setKopConfig((p) => ({ ...p, align: e.target.value }))} className="px-2 py-1.5 text-xs border rounded-lg bg-white">
                    <option value="center">Tengah</option>
                    <option value="left">Kiri</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="border rounded-xl p-2 text-center bg-slate-50">
                    <div className="text-[11px] font-bold mb-1">Logo Kiri</div>
                    <input ref={kopLogoLeftRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("left", e)} className="hidden" />
                    <button type="button" onClick={() => kopLogoLeftRef.current?.click()} className="w-full px-2 py-1 rounded text-[11px] font-bold bg-indigo-700 text-white">Unggah</button>
                  </div>
                  <div className="border rounded-xl p-2 text-center bg-slate-50">
                    <div className="text-[11px] font-bold mb-1">Logo Kanan</div>
                    <input ref={kopLogoRightRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("right", e)} className="hidden" />
                    <button type="button" onClick={() => kopLogoRightRef.current?.click()} className="w-full px-2 py-1 rounded text-[11px] font-bold bg-indigo-700 text-white">Unggah</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => { setShowKopModal(false); notify("success", "Pengaturan Kop tersimpan."); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white">Simpan &amp; Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL API KEY === */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveApiKeys} className={`rounded-2xl max-w-lg w-full p-5 shadow-2xl border space-y-3 ${darkChrome ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">Pengaturan API Key Mesin AI</h2>
              <button type="button" onClick={() => { setTestingKeyStatus(null); setShowKeyModal(false); }} className="text-xs text-slate-500">Tutup</button>
            </div>
            <select value={aiOrder} onChange={(e) => setAiOrder(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white">
              <option value="auto">Otomatis (Gemini → OpenAI → Claude)</option>
              <option value="gemini">Google Gemini Saja</option>
              <option value="openai">OpenAI Saja</option>
              <option value="claude">Anthropic Claude Saja</option>
            </select>
            <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="Google Gemini API Key (AIzaSy...)" className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white" />
            <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="OpenAI API Key (sk-...)" className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white" />
            <input type="password" value={claudeKey} onChange={(e) => setClaudeKey(e.target.value)} placeholder="Anthropic Claude API Key (sk-ant-...)" className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white" />
            {testingKeyStatus && (
              <div className={`p-2 rounded-lg text-xs font-medium ${testingKeyStatus.type === "error" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>
                {testingKeyStatus.text}
              </div>
            )}
            <div className="flex items-center justify-between pt-2">
              <button type="button" onClick={handleTestApiConnection} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 border flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" />Tes Koneksi
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowKeyModal(false)} className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 text-slate-700">Batal</button>
                <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-900 text-white">Simpan</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* === DRAWER RIWAYAT === */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-md h-full p-5 shadow-2xl flex flex-col border-l ${darkChrome ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-sm font-extrabold">Pekerjaan Tersimpan</h2>
              <button type="button" onClick={() => setShowHistoryDrawer(false)} className="text-xs font-semibold text-slate-500">Tutup</button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-3">
              {localProjects.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada paket tersimpan.</p>
              ) : (
                localProjects.map((proj) => (
                  <div key={proj.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-900 space-y-1.5">
                    <div className="text-xs font-bold truncate">{proj.title}</div>
                    <div className="text-[11px] text-slate-500">{proj.namaSekolah} • {proj.updatedAt}</div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleLoadLocalProject(proj)} className="px-2.5 py-1 rounded text-xs font-semibold bg-indigo-900 text-white flex items-center gap-1"><FolderOpen className="w-3 h-3" />Buka</button>
                      <button type="button" onClick={() => handleDeleteLocalProject(proj.id)} className="px-2.5 py-1 rounded text-xs font-semibold bg-rose-100 text-rose-700 flex items-center gap-1"><Trash2 className="w-3 h-3" />Hapus</button>
                    </div>
                  </div>
                ))
              )}
              {user && historyList.length > 0 && (
                <div className="border-t pt-3 space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Riwayat Cloud</div>
                  {historyList.map((item) => (
                    <div key={item.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-900 space-y-1.5">
                      <div className="text-xs font-bold">{item.title}</div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleLoadHistoryItem(item)} className="px-2.5 py-1 rounded text-xs font-semibold bg-indigo-900 text-white">Muat</button>
                        <button type="button" onClick={() => handleDeleteHistoryItem(item.id)} className="px-2.5 py-1 rounded text-xs font-semibold bg-rose-100 text-rose-700">Hapus</button>
                      </div>
                    </div>
                  ))}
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
