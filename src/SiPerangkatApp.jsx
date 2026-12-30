import React, { useState, useEffect, useRef, useCallback } from "react";
import logoTutWuri from './tut-wuri.png';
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
  Search,
  LayoutGrid,
  Settings,
  Bell,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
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
  { id: "banksoal", label: "Bank Soal", fullName: "Bank Soal, Kunci & Pedoman Penskoran", icon: ClipboardCheck },
  { id: "kisikisi", label: "Kisi-Kisi", fullName: "Kisi-Kisi Penulisan Soal", icon: FileSpreadsheet },
  { id: "kartusoal", label: "Kartu Soal", fullName: "Kartu Soal Resmi per Butir", icon: FileCheck2 },
  { id: "ringkasan_materi", label: "Ringkasan Materi", fullName: "Ringkasan Materi dari Bank Soal", icon: FileText },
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
  kisikisi: { pill: "bg-orange-50 text-orange-800 border-orange-200", active: "bg-orange-600 text-white shadow-sm", dot: "bg-orange-500", bar: "border-t-orange-500" },
  banksoal: { pill: "bg-lime-50 text-lime-800 border-lime-200", active: "bg-lime-600 text-white shadow-sm", dot: "bg-lime-500", bar: "border-t-lime-500" },
  kartusoal: { pill: "bg-slate-100 text-slate-800 border-slate-300", active: "bg-slate-700 text-white shadow-sm", dot: "bg-slate-600", bar: "border-t-slate-600" },
  ringkasan_materi: { pill: "bg-cyan-50 text-cyan-800 border-cyan-200", active: "bg-cyan-600 text-white shadow-sm", dot: "bg-cyan-500", bar: "border-t-cyan-500" },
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
  kisikisi: "",
  banksoal: "",
  kartusoal: "",
  ringkasan_materi: "",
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
  kisikisi: "",
  banksoal: "",
  kartusoal: "",
  ringkasan_materi: "",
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
    try {
      [
        "siperangkat_v4_draft",
        "siperangkat_v5_draft",
        "siperangkat_v6_draft",
        "siperangkat_v7_draft",
        "siperangkat_v8_draft",
        "siperangkat_v9_draft",
        "siperangkat_v10_draft",
        "siperangkat_v14_3_draft",
        "siperangkat_v2_5_draft",
      ].forEach((k) => safeLocalRemove(k));
    } catch {
      // Abaikan
    }
    this.setState({ hasError: false, errorMessage: "" });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 shadow-lg space-y-3 text-center">
            <h2 className="text-base font-extrabold text-rose-800">
              Terjadi Gangguan Saat Memuat Halaman
            </h2>
            <p className="text-xs text-slate-600">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.handleResetStorage}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white hover:bg-indigo-800"
            >
              Pulihkan &amp; Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeGeneratedHtml(rawHtml) {
  if (!rawHtml) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");
    const blockedTags = ["script", "iframe", "object", "embed", "form", "link", "meta", "style"];
    blockedTags.forEach((tag) => {
      doc.querySelectorAll(tag).forEach((el) => el.remove());
    });
    doc.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const attrName = attr.name.toLowerCase();
        const attrVal = (attr.value || "").trim().toLowerCase();
        if (attrName.startsWith("on")) {
          el.removeAttribute(attr.name);
        } else if (
          (attrName === "href" || attrName === "src") &&
          attrVal.startsWith("javascript:")
        ) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML.trim();
  } catch {
    return rawHtml;
  }
}

function cleanHtmlOutput(rawText) {
  if (!rawText) return "";
  let cleaned = rawText
    .replace(/^```html\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const firstTagIdx = cleaned.search(/<(h1|h2|h3|h4|p|table|div|ul|ol|section)/i);
  if (firstTagIdx > 0) {
    cleaned = cleaned.slice(firstTagIdx);
  }
  return sanitizeGeneratedHtml(cleaned);
}

function stripHeavyBase64ForStorage(htmlString) {
  if (!htmlString) return "";
  return htmlString.replace(
    /<img[^>]+src=["']data:image\/[^"']+["'][^>]*>/gi,
    '<div style="padding:10px;border:1px dashed #93c5fd;border-radius:8px;color:#1e3a8a;font-size:11px;">[Ilustrasi 3D AI — Susun ulang tab LKPD bila ingin merender gambar baru]</div>'
  );
}

const LOCKED_DOC_FORMAT = Object.freeze({
  fontFamily: "Calibri, Arial, sans-serif",
  fontSize: 11,
  headingSize: 12,
  titleSize: 14,
  tableFontSize: 10,
  lineHeight: 1.15,
  spaceBeforePt: 0,
  spaceAfterPt: 4,
  tableSpaceAfterPt: 0,
  marginTop: 20,    // 2 cm
  marginBottom: 20, // 2 cm
  marginLeft: 25,   // 2.5 cm
  marginRight: 20,  // 2 cm
});

const STUDENT_DOC_TABS = new Set(["lkpd", "materi", "soal", "bank_soal", "ringkasan"]);

function buildDocumentTitleBlockHtml(titleText, kopEnabled, namaSekolah = "", tahunPelajaran = "") {
  const cleanTitle = escapeHtml((titleText || "PERANGKAT PEMBELAJARAN").toUpperCase().trim());
  const cleanSchool = escapeHtml((namaSekolah || "SATUAN PENDIDIKAN").toUpperCase().trim());
  const cleanYear = escapeHtml(
    tahunPelajaran ? `TAHUN PELAJARAN ${tahunPelajaran.toUpperCase().trim()}` : ""
  );
  const lines = [cleanTitle];
  if (!kopEnabled) lines.push(cleanSchool);
  if (cleanYear) lines.push(cleanYear);

  return `<div class="sipa-auto-title-block" style="text-align:center;font-family:Calibri,Arial,sans-serif;font-weight:700;font-size:13pt;line-height:1.1;margin:0 0 12pt 0;padding:0;text-transform:uppercase;color:#0f172a;">
${lines
  .map(
    (l, i) =>
      `  <div style="margin:0;padding:0;font-size:${i === 0 ? "13.5pt" : "12pt"};font-weight:700;line-height:1.1;">${l}</div>`
  )
  .join("\n")}
</div>`;
}

function buildKopSuratHtml(kopConfig, fallbackSchoolName = "") {
  if (!kopConfig || !kopConfig.enabled) return "";

  // Mode 2: Upload Kop Manual (gambar penuh 16.5 cm lebar cetak A4)
  if (
    kopConfig.mode === "manual" &&
    typeof kopConfig.manualImage === "string" &&
    kopConfig.manualImage.startsWith("data:image/")
  ) {
    return `<div class="kop-surat-block kop-surat-manual" style="margin:0 0 10pt 0;padding:0;text-align:center;border:none;">
  <img src="${kopConfig.manualImage}" alt="Kop Surat Sekolah" style="width:16.5cm;max-width:100%;height:auto;display:block;margin:0 auto;" />
</div>`.trim();
  }

  // Mode 1: Otomatis (Teks + Logo)
  const line1 = escapeHtml((kopConfig.line1 || "").trim());
  const line2 = escapeHtml((kopConfig.line2 || "").trim());
  const line3 = escapeHtml((kopConfig.line3 || fallbackSchoolName || "SATUAN PENDIDIKAN").trim());
  const line4 = escapeHtml((kopConfig.line4 || "").trim());
  const align = kopConfig.align === "left" ? "left" : "center";
  const fontFamily = kopConfig.fontFamily || "'Times New Roman', Georgia, serif";
  const baseSize = Math.min(20, Math.max(8, Number(kopConfig.fontSize) || 12));
  const sizeInstansi = (baseSize - 0.5).toFixed(1);
  const sizeSekolah = (baseSize + 2).toFixed(1);
  const sizeAlamat = Math.max(8, baseSize - 2.5).toFixed(1);
  const borderStyle =
    kopConfig.borderStyle === "single"
      ? "2.5px solid #0f172a"
      : kopConfig.borderStyle === "none"
      ? "none"
      : "4px double #0f172a";

  const safeLogoLeft =
    typeof kopConfig.logoLeft === "string" && kopConfig.logoLeft.startsWith("data:image/")
      ? kopConfig.logoLeft
      : "";
  const safeLogoRight =
    typeof kopConfig.logoRight === "string" && kopConfig.logoRight.startsWith("data:image/")
      ? kopConfig.logoRight
      : "";

  const logoLeftHtml = safeLogoLeft
    ? `<img src="${safeLogoLeft}" alt="Logo Kiri" width="68" height="68" style="width:68px;height:68px;max-width:68px;max-height:68px;object-fit:contain;display:block;margin:0 auto;" />`
    : "";
  const logoRightHtml = safeLogoRight
    ? `<img src="${safeLogoRight}" alt="Logo Kanan" width="68" height="68" style="width:68px;height:68px;max-width:68px;max-height:68px;object-fit:contain;display:block;margin:0 auto;" />`
    : "";

  const leftColWidth = safeLogoLeft ? "78px" : "0px";
  const rightColWidth = safeLogoRight ? "78px" : "0px";

  return `
<div class="kop-surat-block" style="margin-bottom:14px;padding-bottom:8px;border-bottom:${borderStyle};">
  <table style="width:100%;border-collapse:collapse;border:none;margin:0;table-layout:fixed;">
    <tbody>
      <tr>
        ${
          safeLogoLeft
            ? `<td width="78" style="width:${leftColWidth};border:none;padding:2px 6px 2px 0;vertical-align:middle;text-align:center;">${logoLeftHtml}</td>`
            : ""
        }
        <td style="border:none;padding:2px 6px;vertical-align:middle;text-align:${align};line-height:1.25;font-family:${fontFamily};">
          ${line1 ? `<div style="font-size:${sizeInstansi}pt;font-weight:700;text-transform:uppercase;color:#0f172a;">${line1}</div>` : ""}
          ${line2 ? `<div style="font-size:${sizeInstansi}pt;font-weight:700;text-transform:uppercase;color:#0f172a;">${line2}</div>` : ""}
          <div style="font-size:${sizeSekolah}pt;font-weight:800;text-transform:uppercase;color:#0f172a;letter-spacing:0.4px;">${line3}</div>
          ${line4 ? `<div style="font-size:${sizeAlamat}pt;color:#334155;margin-top:2px;">${line4}</div>` : ""}
        </td>
        ${
          safeLogoRight
            ? `<td width="78" style="width:${rightColWidth};border:none;padding:2px 0 2px 6px;vertical-align:middle;text-align:center;">${logoRightHtml}</td>`
            : ""
        }
      </tr>
    </tbody>
  </table>
</div>
`.trim();
}

function parseManualTpEntries(rawText, currentSemester = SEMESTER_GANJIL) {
  if (!rawText || !rawText.trim()) return [];
  const rawLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const annual = isAnnualSemester(currentSemester);
  const parsedItems = [];

  rawLines.forEach((line) => {
    let explicitSem = null;
    let working = line;

    const semPrefixMatch = working.match(
      /^[\[\(]?\s*(semester\s*[12](?:\s*\((?:ganjil|genap)\))?|sem[\.\s]*[12]|s[12])\s*[\]\):\-\|]\s*(.+)$/i
    );
    if (semPrefixMatch) {
      explicitSem = normalizeSingleSemester(semPrefixMatch[1], SEMESTER_GANJIL);
      working = semPrefixMatch[2].trim();
    }

    working = working
      .replace(/^(TP[\.\-\s]*\d+\s*[:\.\-\)]\s*|\d+[\.\-\)]\s*|[•\-\*]\s*)/i, "")
      .trim();

    if (working.length >= 6 && !/^\.{3,}$/.test(working)) {
      parsedItems.push({
        explicitSem,
        fullText: working,
        text: toDirectKkoSentence(working),
      });
    }
  });

  const splitIndex = Math.ceil(parsedItems.length / 2);
  return parsedItems.map((item, idx) => {
    const assignedSem = item.explicitSem
      ? item.explicitSem
      : annual
      ? idx < splitIndex
        ? SEMESTER_GANJIL
        : SEMESTER_GENAP
      : normalizeSingleSemester(currentSemester, SEMESTER_GANJIL);

    return {
      code: `TP.${idx + 1}`,
      semester: assignedSem,
      fullText: item.fullText,
      text: item.text,
    };
  });
}

function parseManualTpLines(rawText) {
  return parseManualTpEntries(rawText, SEMESTER_GANJIL).map((item) => item.fullText);
}

function toDirectKkoSentence(tpSentence) {
  const cleaned = (tpSentence || "")
    .trim()
    .replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "")
    .replace(
      /^(setelah\s+[^,]+,\s*|melalui\s+[^,]+,\s*|dengan\s+[^,]+,\s*)?(peserta\s+didik|siswa|murid)\s+(diharapkan\s+)?(mampu|dapat|bisa|akan)\s+(untuk\s+)?/i,
      ""
    )
    .trim();
  if (!cleaned) return (tpSentence || "").trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function getCellCleanText(el) {
  if (!el) return "";
  try {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  } catch {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }
}

function isDimensiProfilText(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  const dims = [
    "keimanan",
    "ketakwaan",
    "kewargaan",
    "penalaran kritis",
    "kreativitas",
    "kolaborasi",
    "kemandirian",
    "kesehatan",
    "komunikasi",
  ];
  const hitCount = dims.filter((d) => lower.includes(d)).length;
  return (
    hitCount >= 2 &&
    text.length < 130 &&
    !/\b(meng|mem|men|meny|ber|ter|di|se|me)[a-z]{4,}\b/i.test(
      lower.replace(
        /keimanan|ketakwaan|kewargaan|penalaran kritis|kreativitas|kolaborasi|kemandirian|kesehatan|komunikasi/g,
        ""
      )
    )
  );
}

function isTpSummaryOrFooterText(text) {
  if (!text) return false;
  const clean = text.replace(/\s+/g, " ").trim();
  const lower = clean.toLowerCase();
  if (
    /^(total|jumlah|rekap|rekapitulasi|distribusi|subtotal|catatan|keterangan)\b/i.test(clean)
  ) {
    return true;
  }
  if (
    lower.includes("total distribusi") ||
    lower.includes("rekapitulasi distribusi") ||
    lower.includes("jumlah total jp") ||
    lower.includes("total alokasi waktu") ||
    /\b\d+\s*butir\s*tp\b/i.test(clean) ||
    /\b\d+\s*tp\s*\(\s*semester/i.test(clean) ||
    /\bjp\s*\/\s*tahun\b/i.test(clean)
  ) {
    return true;
  }
  return false;
}

function isValidTpText(text) {
  if (!text) return false;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length < 10) return false;
  if (/^[\.\-_=•\s]+$/.test(clean)) return false;
  if (isDimensiProfilText(clean)) return false;
  if (isTpSummaryOrFooterText(clean)) return false;
  if (
    /^(rumusan tujuan pembelajaran|tujuan pembelajaran|kode tp|no\.?|lingkup materi|kompetensi|dimensi profil|semester|semester 1 \(ganjil\)|semester 2 \(genap\)|prinsip berkesadaran|prinsip menggembirakan|satuan pendidikan|kepala sekolah|guru mata pelajaran)$/i.test(
      clean
    )
  ) {
    return false;
  }
  return true;
}

function buildTableGrid(table) {
  const rows = Array.from(table.querySelectorAll("tr"));
  const grid = [];
  rows.forEach((tr, rIdx) => {
    if (!grid[rIdx]) grid[rIdx] = [];
    let cIdx = 0;
    const cellEls = Array.from(tr.querySelectorAll("th, td"));
    cellEls.forEach((cell) => {
      while (grid[rIdx][cIdx] !== undefined) {
        cIdx++;
      }
      const rowSpan = Math.max(1, parseInt(cell.getAttribute("rowspan") || "1", 10) || 1);
      const colSpan = Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10) || 1);
      const text = getCellCleanText(cell);
      const isHeader = cell.tagName.toLowerCase() === "th";
      for (let r = 0; r < rowSpan; r++) {
        if (!grid[rIdx + r]) grid[rIdx + r] = [];
        for (let c = 0; c < colSpan; c++) {
          grid[rIdx + r][cIdx + c] = { text, isHeader, isOrigin: r === 0 && c === 0, colSpan };
        }
      }
      cIdx += colSpan;
    });
  });
  return grid;
}

function extractTpEntriesFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  if (!htmlString || typeof htmlString !== "string") return [];
  const defaultSingleSem = normalizeSingleSemester(fallbackSemester, SEMESTER_GANJIL);

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    const tables = Array.from(doc.querySelectorAll("table"));
    const results = [];
    const seen = new Set();

    for (const table of tables) {
      const grid = buildTableGrid(table);
      if (grid.length < 2) continue;

      let headerRowIdx = -1;
      let headerCells = [];
      for (let r = 0; r < Math.min(3, grid.length); r++) {
        const rowTexts = (grid[r] || []).map((cell) => (cell?.text || "").toLowerCase());
        if (
          rowTexts.some(
            (h) =>
              h.includes("tujuan pembelajaran") ||
              h.includes("kode tp") ||
              h.includes("rumusan tp") ||
              h === "tp"
          )
        ) {
          headerRowIdx = r;
          headerCells = rowTexts;
          break;
        }
      }

      if (headerRowIdx === -1) continue;

      const isPrinsipTable = headerCells.some(
        (h) => h.includes("berkesadaran") || h.includes("menggembirakan")
      );
      if (isPrinsipTable) continue;

      const semColIdx = headerCells.findIndex((h) => h === "semester" || h.includes("semester"));
      const kodeColIdx = headerCells.findIndex((h) => h.includes("kode tp") || h === "kode");

      const directKkoColIdx = headerCells.findIndex(
        (h) =>
          h.includes("ringkas") ||
          h.includes("dimulai langsung kko") ||
          h.includes("langsung kko") ||
          h === "tujuan pembelajaran" ||
          (h.includes("tujuan pembelajaran") &&
            !h.includes("rumusan") &&
            !h.includes("(tp)"))
      );

      const rumusanColIdx = headerCells.findIndex(
        (h) =>
          h.includes("rumusan tujuan pembelajaran") ||
          h.includes("tujuan pembelajaran (tp)") ||
          h.includes("rumusan tp")
      );

      const tpColIdx =
        directKkoColIdx !== -1
          ? directKkoColIdx
          : rumusanColIdx !== -1
          ? rumusanColIdx
          : kodeColIdx !== -1
          ? kodeColIdx + 1
          : -1;

      if (tpColIdx !== -1 || kodeColIdx !== -1) {
        const targetCol = tpColIdx !== -1 ? tpColIdx : kodeColIdx + 1;
        let lastDetectedSem = defaultSingleSem;

        for (let r = headerRowIdx + 1; r < grid.length; r++) {
          const row = grid[r] || [];
          const allHeader = row.length > 0 && row.every((c) => !c || c.isHeader);
          if (allHeader) continue;

          const isMergedFooterRow = row.some((c) => c && c.colSpan >= 3);
          if (isMergedFooterRow) continue;

          const hasSummaryCell = row.some((c) => isTpSummaryOrFooterText(c?.text || ""));
          if (hasSummaryCell) continue;

          if (kodeColIdx !== -1) {
            const kodeVal = (row[kodeColIdx]?.text || "").trim();
            if (kodeVal && !/^(tp[\.\-\s]*\d+|\d+[\.\)]?)$/i.test(kodeVal)) {
              continue;
            }
          }

          if (semColIdx !== -1 && row[semColIdx]?.text) {
            const semCellVal = row[semColIdx].text;
            if (/semester|ganjil|genap|\b1\b|\b2\b/i.test(semCellVal)) {
              lastDetectedSem = normalizeSingleSemester(semCellVal, lastDetectedSem);
            }
          }

          let candidateCell = row[targetCol]?.text || "";
          const rumusanCell = rumusanColIdx !== -1 ? row[rumusanColIdx]?.text || "" : "";
          if (!isValidTpText(candidateCell) && isValidTpText(rumusanCell)) {
            candidateCell = rumusanCell;
          }

          const rawCandidate = toDirectKkoSentence(
            candidateCell.replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "").trim()
          );
          const rawFull = (rumusanCell || candidateCell)
            .replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "")
            .trim();

          if (isValidTpText(rawCandidate) && !seen.has(rawCandidate)) {
            seen.add(rawCandidate);
            const rawCode =
              kodeColIdx !== -1 && /^TP[\.\-\s]*\d+/i.test(row[kodeColIdx]?.text || "")
                ? row[kodeColIdx].text.trim()
                : `TP.${results.length + 1}`;
            results.push({
              code: rawCode,
              semester: semColIdx !== -1 ? lastDetectedSem : defaultSingleSem,
              fullText: rawFull || rawCandidate,
              text: rawCandidate,
            });
          }
        }

        if (results.length > 0) {
          if (semColIdx === -1 && isAnnualSemester(fallbackSemester) && results.length >= 2) {
            const half = Math.ceil(results.length / 2);
            return results.map((item, idx) => ({
              ...item,
              semester: idx < half ? SEMESTER_GANJIL : SEMESTER_GENAP,
            }));
          }
          return results;
        }
      }
    }

    for (const table of tables) {
      const grid = buildTableGrid(table);
      let lastSem = defaultSingleSem;
      grid.forEach((row) => {
        const texts = (row || []).map((c) => c?.text || "");
        const semHit = texts.find((t) => /^semester\s*[12]/i.test(t));
        if (semHit) lastSem = normalizeSingleSemester(semHit, lastSem);

        const tpCodeIdx = texts.findIndex((t) => /^TP[\.\-\s]*\d+\b/i.test(t));
        if (tpCodeIdx !== -1) {
          const validCells = texts.slice(tpCodeIdx + 1).filter((c) => isValidTpText(c));
          const preferredCell =
            validCells.length >= 2
              ? validCells[validCells.length - 1]
              : validCells[0];
          if (preferredCell) {
            const cleanTp = toDirectKkoSentence(
              preferredCell.replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "").trim()
            );
            if (isValidTpText(cleanTp) && !seen.has(cleanTp)) {
              seen.add(cleanTp);
              results.push({
                code: texts[tpCodeIdx].trim(),
                semester: lastSem,
                fullText: preferredCell.trim(),
                text: cleanTp,
              });
            }
          }
        }
      });
    }
    if (results.length > 0) return results;

    const textNodes = Array.from(doc.querySelectorAll("li, p"));
    textNodes.forEach((el) => {
      const txt = getCellCleanText(el);
      if (
        /^(TP[\.\-\s]*\d+\s*[:\.\-\)]|\d+[\.\)]\s+(peserta didik|siswa|murid|meng|mem|men|meny|ber|ter))/i.test(
          txt
        )
      ) {
        const cleanTp = toDirectKkoSentence(
          txt.replace(/^(TP[\.\-\s]*\d+\s*[:\.\-\)]|\d+[\.\)])\s*/i, "").trim()
        );
        if (isValidTpText(cleanTp) && !seen.has(cleanTp)) {
          seen.add(cleanTp);
          results.push({
            code: `TP.${results.length + 1}`,
            semester: defaultSingleSem,
            fullText: txt,
            text: cleanTp,
          });
        }
      }
    });

    if (isAnnualSemester(fallbackSemester) && results.length >= 2) {
      const half = Math.ceil(results.length / 2);
      return results.map((item, idx) => ({
        ...item,
        semester: idx < half ? SEMESTER_GANJIL : SEMESTER_GENAP,
      }));
    }

    return results;
  } catch {
    return [];
  }
}

function extractTpListFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  return extractTpEntriesFromHtml(htmlString, fallbackSemester).map((item) => item.text);
}

function summarizeHtmlText(htmlString, maxChars = 3200) {
  if (!htmlString) return "";
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  return (doc.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, maxChars);
}

async function loadExternalScript(src, globalCheck) {
  if (globalCheck()) return globalCheck();
  await new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (globalCheck()) {
        resolve();
        return;
      }
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Gagal memuat pustaka: ${src}`)),
        { once: true }
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Gagal memuat pustaka: ${src}`));
    document.head.appendChild(script);
  });
  return globalCheck();
}

async function extractTextFromUploadedFile(file) {
  const name = (file.name || "").toLowerCase();
  if (name.endsWith(".docx")) {
    const mammoth = await loadExternalScript(
      "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js",
      () => window.mammoth
    );
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return (result.value || "").trim();
  }
  if (name.endsWith(".pdf")) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const decoder = new TextDecoder("latin1");
    const rawPdf = decoder.decode(bytes);
    const textChunks = [];
    const matches = rawPdf.match(/\(([^()]{3,200})\)/g) || [];
    matches.forEach((m) => {
      const clean = m.slice(1, -1).replace(/\\[rn]/g, " ").trim();
      if (/[a-zA-Z0-9]{2,}/.test(clean)) textChunks.push(clean);
    });
    const extracted = textChunks.join(" ").replace(/\s+/g, " ").trim();
    if (extracted.length > 40) return extracted.slice(0, 10000);
    return `[File PDF Terlampir: ${file.name}. Susun struktur dokumen yang rapi, formal, dan baku sesuai standar administrasi sekolah untuk jenis ini.]`;
  }
  return (await file.text()).trim();
}

function buildFallbackIso3DSvg(captionText = "Diagram Isometrik 3D") {
  const safeCaption = escapeHtml(captionText);
  return `
    <svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeCaption}">
      <defs>
        <linearGradient id="isoTopBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#93c5fd"/>
          <stop offset="100%" stop-color="#60a5fa"/>
        </linearGradient>
        <linearGradient id="isoLeftBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3b82f6"/>
          <stop offset="100%" stop-color="#2563eb"/>
        </linearGradient>
        <linearGradient id="isoRightBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1d4ed8"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
        <linearGradient id="isoTopAmber" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fde68a"/>
          <stop offset="100%" stop-color="#fbbf24"/>
        </linearGradient>
        <linearGradient id="isoLeftAmber" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <linearGradient id="isoRightAmber" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="182" rx="185" ry="26" fill="rgba(15,23,42,0.12)"/>
      <polygon points="150,78 230,42 310,78 230,114" fill="url(#isoTopBlue)" stroke="#1e3a8a" stroke-width="1.5"/>
      <polygon points="150,78 230,114 230,174 150,138" fill="url(#isoLeftBlue)" stroke="#1e3a8a" stroke-width="1.5"/>
      <polygon points="230,114 310,78 310,138 230,174" fill="url(#isoRightBlue)" stroke="#1e3a8a" stroke-width="1.5"/>
      <polygon points="285,96 345,70 405,96 345,122" fill="url(#isoTopAmber)" stroke="#78350f" stroke-width="1.5"/>
      <polygon points="285,96 345,122 345,168 285,142" fill="url(#isoLeftAmber)" stroke="#78350f" stroke-width="1.5"/>
      <polygon points="345,122 405,96 405,142 345,168" fill="url(#isoRightAmber)" stroke="#78350f" stroke-width="1.5"/>
      <circle cx="120" cy="128" r="22" fill="#2dd4bf" stroke="#0f766e" stroke-width="2"/>
      <text x="120" y="133" text-anchor="middle" font-size="13" font-weight="bold" fill="#042f2e">3D</text>
    </svg>
  `;
}

async function compressDataUrlImage(dataUrl, maxWidth = 760, quality = 0.82) {
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = dataUrl;
    });
    const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * ratio);
    canvas.height = Math.round(img.height * ratio);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    return dataUrl;
  }
}

async function generate3DImageBase64(sceneDescription, geminiApiKey) {
  const key = (geminiApiKey || "").trim();
  if (!key) return null;

  const imagePrompt = `Create a clean, vibrant, child-friendly 3D clay / 3D Pixar-style educational illustration on a bright white background for a school worksheet. Scene: ${sceneDescription}. High detail, soft studio lighting, clear visual objects for students to observe, no cluttered tiny text.`;

  const nativeImageModels = [
    "gemini-2.5-flash-image",
    "gemini-2.0-flash-exp-image-generation",
  ];
  for (const modelName of nativeImageModels) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: imagePrompt }] }],
            generationConfig: { responseModalities: ["IMAGE"] },
          }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
        if (imgPart) {
          const mime = imgPart.inlineData.mimeType || "image/png";
          const rawUrl = `data:${mime};base64,${imgPart.inlineData.data}`;
          return await compressDataUrlImage(rawUrl);
        }
      }
    } catch {
      // Lanjut ke model berikutnya
    }
  }

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt: imagePrompt }],
          parameters: { sampleCount: 1, aspectRatio: "16:9" },
        }),
      }
    );
    if (resp.ok) {
      const data = await resp.json();
      const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
      if (b64) {
        return await compressDataUrlImage(`data:image/png;base64,${b64}`);
      }
    }
  } catch {
    // Gunakan fallback isometrik 3D
  }

  return null;
}

async function hydrate3DIllustrations(rawHtml, mode3d, geminiApiKey) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");
  const boxes = Array.from(doc.querySelectorAll(".lkpd-illustration-box"));
  let renderedCount = 0;

  for (let i = 0; i < boxes.length && i < 2; i++) {
    const box = boxes[i];
    const promptScene =
      box.getAttribute("data-3d-prompt") ||
      "Educational 3D isometric objects related to school learning";
    const caption =
      box.getAttribute("data-3d-caption") || `Gambar Ilustrasi 3D ${i + 1}`;
    const safeCaption = escapeHtml(caption);

    let aiImgUrl = null;
    if (mode3d !== "iso3d") {
      aiImgUrl = await generate3DImageBase64(promptScene, geminiApiKey);
    }

    if (aiImgUrl) {
      box.innerHTML = `<img src="${aiImgUrl}" alt="${safeCaption}" /><div class="lkpd-img-caption">${safeCaption}</div>`;
      renderedCount++;
    } else {
      const existingSvg = box.querySelector("svg");
      const visualMarkup = existingSvg ? existingSvg.outerHTML : buildFallbackIso3DSvg(caption);
      box.innerHTML = `${visualMarkup}<div class="lkpd-img-caption">${safeCaption}</div>`;
    }
  }

  return { html: doc.body.innerHTML, renderedCount };
}

async function convertSvgIllustrationsToPng(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  const boxes = Array.from(doc.querySelectorAll(".lkpd-illustration-box"));

  for (const box of boxes) {
    const svg = box.querySelector("svg");
    if (!svg) continue;
    try {
      const serialized = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = (err) => {
          URL.revokeObjectURL(url);
          reject(err);
        };
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 760;
      canvas.height = 320;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL("image/png");
      const replacementImg = doc.createElement("img");
      replacementImg.src = pngUrl;
      replacementImg.style.maxWidth = "100%";
      replacementImg.style.height = "auto";
      svg.replaceWith(replacementImg);
    } catch {
      // Pertahankan SVG bila gagal konversi
    }
  }

  return doc.body.innerHTML;
}

async function exportHtmlToRealDocxOrFallback(preparedHtml, fileBaseName, _formatCfg = {}) {
  // Standar format terkunci untuk konsistensi penuh editor <-> Word (.docx)
  const fFamily = LOCKED_DOC_FORMAT.fontFamily;
  const fSize = LOCKED_DOC_FORMAT.fontSize;
  const fLine = LOCKED_DOC_FORMAT.lineHeight;
  const mmToTwip = (mm) => Math.max(300, Math.round((Number(mm) || 20) * 56.6929));
  const mTop = mmToTwip(LOCKED_DOC_FORMAT.marginTop);       // 2.0 cm
  const mBottom = mmToTwip(LOCKED_DOC_FORMAT.marginBottom); // 2.0 cm
  const mLeft = mmToTwip(LOCKED_DOC_FORMAT.marginLeft);     // 2.5 cm
  const mRight = mmToTwip(LOCKED_DOC_FORMAT.marginRight);   // 2.0 cm
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4; margin: 2cm 2cm 2cm 2.5cm; }
  body { font-family: ${fFamily}; font-size: ${fSize}pt; line-height: ${fLine}; color: #0f172a; margin: 0; }
  p { font-family: ${fFamily}; font-size: ${fSize}pt; line-height: ${fLine}; margin-top: 0pt; margin-bottom: 4pt; }
  li { font-family: ${fFamily}; font-size: ${fSize}pt; line-height: ${fLine}; margin-top: 0pt; margin-bottom: 2pt; }
  h1, h2 { text-align: center; font-family: ${fFamily}; font-size: 13.5pt; font-weight: bold; text-transform: uppercase; color: #0f172a; line-height: 1.15; margin: 0 0 6pt 0; border: none; padding: 0; }
  h2 small { display: block; font-size: 10pt; font-weight: 600; color: #475569; text-transform: none; margin-top: 2pt; }
  h3 { font-family: ${fFamily}; font-size: 12pt; font-weight: bold; background: #eef2ff; color: #1e1b4b; border-left: 4px solid #312e81; padding: 4pt 8pt; margin: 10pt 0 4pt 0; text-transform: uppercase; line-height: 1.15; }
  h4 { font-family: ${fFamily}; font-size: 11pt; font-weight: bold; color: #0f766e; margin: 8pt 0 3pt 0; line-height: 1.15; }
  table { border-collapse: collapse; width: 100%; margin: 4pt 0 8pt 0; font-family: ${fFamily}; font-size: 10pt; }
  th, td { border: 1px solid #334155; padding: 4pt 6pt; vertical-align: top; text-align: left; font-family: ${fFamily}; font-size: 10pt; line-height: 1.15; }
  table p, table li { font-size: 10pt; margin-top: 0pt; margin-bottom: 0pt; line-height: 1.15; }
  th { background: #e2e8f0; color: #0f172a; font-weight: bold; }
  ul, ol { margin: 2pt 0 4pt 0; padding-left: 18pt; }
  .sipa-auto-title-block { text-align: center; font-family: ${fFamily}; font-weight: bold; text-transform: uppercase; margin: 0 0 12pt 0; }
  .sipa-auto-title-block div { margin: 0; padding: 0; line-height: 1.1; }
  .kop-surat-block table, .kop-surat-block th, .kop-surat-block td { border: none !important; padding: 2px 4px; background: transparent !important; }
  .kop-surat-block img { width: 68px; height: 68px; }
  .kop-surat-manual img { width: 16.5cm !important; max-width: 100% !important; height: auto !important; }
  .lkpd-illustration-box { text-align: center; border: 1.5px solid #93c5fd; background: #f8fafc; padding: 10px; margin: 10px 0; }
  .lkpd-illustration-box img { max-width: 100%; height: auto; }
  .lkpd-img-caption { font-size: 10pt; font-weight: bold; color: #1e3a8a; margin-top: 6px; }
  .page-break { page-break-before: always; }
</style>
</head>
<body>${preparedHtml}</body>
</html>`;

  try {
    const htmlDocx = await loadExternalScript(
      "https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.min.js",
      () => window.htmlDocx
    );
    if (htmlDocx && typeof htmlDocx.asBlob === "function") {
      const docxBlob = htmlDocx.asBlob(fullHtml, {
        orientation: "portrait",
        margins: { top: mTop, right: mRight, bottom: mBottom, left: mLeft },
      });
      const url = URL.createObjectURL(docxBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileBaseName}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      return `${fileBaseName}.docx`;
    }
  } catch {
    // Fallback ke .doc kompatibel Word bila CDN tidak terjangkau
  }

  const wordLegacy = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">${fullHtml.replace(/^<!DOCTYPE html>\s*<html>/i, "")}`;
  const blob = new Blob(["\ufeff", wordLegacy], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileBaseName}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return `${fileBaseName}.doc`;
}

async function callGeminiText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Gemini API Key belum diisi.");
  const candidateModels = [
    "gemini-2.5-flash",
    "gemini-3-flash-preview",
    "gemini-flash-latest",
  ];
  let lastError = null;

  for (const model of candidateModels) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.55, maxOutputTokens: 32768 },
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `HTTP ${response.status}`);
      }
      const text =
        data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      if (text.trim()) {
        return { html: cleanHtmlOutput(text), providerName: `Google Gemini (${model})` };
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(lastError?.message || "Gagal menghubungi Google Gemini.");
}

async function callGrokText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Grok (xAI) API Key belum diisi.");
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "grok-2-latest",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.55,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Grok HTTP ${response.status}`);
  }
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text.trim()) throw new Error("Respons kosong dari Grok (xAI).");
  return { html: cleanHtmlOutput(text), providerName: "Grok (xAI)" };
}

async function callAIWithFallback(prompt, config) {
  const { aiOrder, geminiKey, grokKey } = config;
  const availableKeys = {
    gemini: (geminiKey || "").trim(),
    grok: (grokKey || "").trim(),
  };

  const sequence =
    aiOrder === "auto"
      ? ["gemini", "grok"].filter((p) => availableKeys[p])
      : [aiOrder];

  if (sequence.length === 0) {
    throw new Error("Silakan masukkan minimal satu API Key AI (Gemini atau Grok) terlebih dahulu.");
  }

  let lastErr = null;
  for (const provider of sequence) {
    try {
      if (provider === "gemini") return await callGeminiText(prompt, availableKeys.gemini);
      if (provider === "grok") return await callGrokText(prompt, availableKeys.grok);
    } catch (err) {
      lastErr = err;
    }
  }

  throw new Error(lastErr?.message || "Semua mesin AI gagal merespons.");
}


// =====================================================================
// MODUL 0: KALENDER PENDIDIKAN (KALDIK) & MESIN HITUNG JP OTOMATIS
// =====================================================================
const KALDIK_MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const KALDIK_CATEGORY_META = Object.freeze({
  libur_nasional: { label: "Libur Nasional", badge: "bg-rose-100 text-rose-800 border-rose-200", hex: "#ffe4e6" },
  libur_semester: { label: "Libur Semester", badge: "bg-amber-100 text-amber-800 border-amber-200", hex: "#fef3c7" },
  asesmen: { label: "Ujian / Asesmen", badge: "bg-indigo-100 text-indigo-800 border-indigo-200", hex: "#e0e7ff" },
  kegiatan: { label: "Kegiatan Sekolah", badge: "bg-emerald-100 text-emerald-800 border-emerald-200", hex: "#d1fae5" },
});

function parseKaldikAcademicYear(taStr = "2026/2027") {
  const match = String(taStr || "").match(/(\d{4})\D+(\d{4})/);
  if (match) {
    const startYear = parseInt(match[1], 10);
    const endYear = parseInt(match[2], 10);
    if (!Number.isNaN(startYear) && !Number.isNaN(endYear) && endYear >= startYear) {
      return { startYear, endYear };
    }
  }
  const single = String(taStr || "").match(/(\d{4})/);
  const startYear = single ? parseInt(single[1], 10) : 2026;
  return { startYear, endYear: startYear + 1 };
}

function toKaldikISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isKaldikSchoolDay(date, effectiveDaysPerWeek) {
  const day = date.getDay(); // 0=Min, 1=Sen, ..., 6=Sab
  if (day === 0) return false;
  if (Number(effectiveDaysPerWeek) === 5 && day === 6) return false;
  return true;
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

const NATIONAL_HOLIDAY_PRESETS = Object.freeze({
  2026: [
    { title: "Tahun Baru 2026 Masehi", startDate: "2026-01-01", endDate: "2026-01-01", category: "libur_nasional" },
    { title: "Hari Buruh Internasional", startDate: "2026-05-01", endDate: "2026-05-01", category: "libur_nasional" },
    { title: "Hari Lahir Pancasila", startDate: "2026-06-01", endDate: "2026-06-01", category: "libur_nasional" },
    { title: "Hari Kemerdekaan RI", startDate: "2026-08-17", endDate: "2026-08-17", category: "libur_nasional" },
    { title: "Hari Raya Natal", startDate: "2026-12-25", endDate: "2026-12-25", category: "libur_nasional" },
  ],
  2027: [
    { title: "Tahun Baru 2027 Masehi", startDate: "2027-01-01", endDate: "2027-01-01", category: "libur_nasional" },
    { title: "Hari Buruh Internasional", startDate: "2027-05-01", endDate: "2027-05-01", category: "libur_nasional" },
    { title: "Hari Lahir Pancasila", startDate: "2027-06-01", endDate: "2027-06-01", category: "libur_nasional" },
    { title: "Hari Kemerdekaan RI", startDate: "2027-08-17", endDate: "2027-08-17", category: "libur_nasional" },
    { title: "Hari Raya Natal", startDate: "2027-12-25", endDate: "2027-12-25", category: "libur_nasional" },
  ],
});

function getNationalHolidaysForYear(tahunPelajaran = "2026/2027") {
  const { startYear, endYear } = parseKaldikAcademicYear(tahunPelajaran);
  const startBound = `${startYear}-07-01`;
  const endBound = `${endYear}-06-30`;
  const combined = [
    ...(NATIONAL_HOLIDAY_PRESETS[startYear] || []),
    ...(NATIONAL_HOLIDAY_PRESETS[endYear] || []),
  ];
  return combined.filter((ev) => ev.startDate >= startBound && ev.endDate <= endBound);
}

function getCrossMonthOwnerKey(mondayDate, safeDaysPerWeek, crossMonthMode) {
  if (crossMonthMode === "monday") {
    return `${mondayDate.getFullYear()}-${mondayDate.getMonth() + 1}`;
  }
  const counts = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate() + i);
    if (!isKaldikSchoolDay(d, safeDaysPerWeek)) continue;
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    counts[key] = (counts[key] || 0) + 1;
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] || `${mondayDate.getFullYear()}-${mondayDate.getMonth() + 1}`;
}

function calculateKaldik({
  tahunPelajaran = "2026/2027",
  effectiveDaysPerWeek = 5,
  events = [],
  jpPerWeek = 4,
  crossMonthMode = "majority", // "majority" | "monday" | "per_month"
}) {
  const { startYear, endYear } = parseKaldikAcademicYear(tahunPelajaran);
  const safeDaysPerWeek = Number(effectiveDaysPerWeek) === 6 ? 6 : 5;
  const safeJpPerWeek = Math.max(1, Number(jpPerWeek) || 1);

  const eventMap = new Map();
  (Array.isArray(events) ? events : []).forEach((ev) => {
    if (!ev || !ev.startDate || !ev.endDate) return;
    const start = new Date(`${ev.startDate}T00:00:00`);
    const end = new Date(`${ev.endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return;
    const cur = new Date(start);
    while (cur <= end) {
      const iso = toKaldikISODate(cur);
      const list = eventMap.get(iso) || [];
      list.push(ev);
      eventMap.set(iso, list);
      cur.setDate(cur.getDate() + 1);
    }
  });

  const monthSpecs = [
    ...Array.from({ length: 6 }, (_, i) => ({ year: startYear, monthIndex: 6 + i, semester: 1 })),
    ...Array.from({ length: 6 }, (_, i) => ({ year: endYear, monthIndex: i, semester: 2 })),
  ];

  const months = monthSpecs.map(({ year, monthIndex, semester }) => {
    const monthKey = `${year}-${monthIndex + 1}`;
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const firstMonday = getMondayOfWeek(firstDay);
    const weeks = [];
    const cursor = new Date(firstMonday);

    while (cursor <= lastDay) {
      const weekDays = [];
      let schoolDaysInMonth = 0;
      let markedSchoolDaysInMonth = 0;
      const markedDetails = [];

      for (let i = 0; i < 7; i++) {
        const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + i);
        const inMonth = d.getMonth() === monthIndex && d.getFullYear() === year;
        const iso = toKaldikISODate(d);
        const dayEvents = eventMap.get(iso) || [];
        const isEffDay = inMonth && isKaldikSchoolDay(d, safeDaysPerWeek);

        if (isEffDay) {
          schoolDaysInMonth += 1;
          if (dayEvents.length > 0) {
            markedSchoolDaysInMonth += 1;
            markedDetails.push({
              iso,
              day: d.getDate(),
              names: dayEvents.map((e) => e.title || e.name || "Kegiatan"),
            });
          }
        }

        weekDays.push({
          iso,
          day: d.getDate(),
          inMonth,
          isEffDay,
          events: dayEvents,
        });
      }

      const ownerKey =
        crossMonthMode === "per_month"
          ? monthKey
          : getCrossMonthOwnerKey(cursor, safeDaysPerWeek, crossMonthMode);
      const isCountedInThisMonth = ownerKey === monthKey;

      let status = "neutral";
      if (schoolDaysInMonth === 0 || !isCountedInThisMonth) {
        status = "neutral";
      } else if (markedSchoolDaysInMonth >= schoolDaysInMonth) {
        status = "non_effective";
      } else {
        status = "effective";
      }

      const isPartial = status === "effective" && markedSchoolDaysInMonth > 0;
      weeks.push({
        weekStart: toKaldikISODate(cursor),
        days: weekDays,
        schoolDaysInMonth,
        markedSchoolDaysInMonth,
        effectiveDaysInMonth: Math.max(0, schoolDaysInMonth - markedSchoolDaysInMonth),
        markedDetails,
        status,
        isPartial,
        isCrossMonthSkipped: schoolDaysInMonth > 0 && !isCountedInThisMonth,
      });

      cursor.setDate(cursor.getDate() + 7);
    }

    const totalWeeks = weeks.filter((w) => w.status !== "neutral").length;
    const nonEffectiveWeeks = weeks.filter((w) => w.status === "non_effective").length;
    const effectiveWeeks = weeks.filter((w) => w.status === "effective").length;
    const partialWeeks = weeks.filter((w) => w.isPartial).length;
    const partialMarkedDays = weeks.reduce(
      (sum, w) => sum + (w.isPartial ? w.markedSchoolDaysInMonth : 0),
      0
    );
    const totalEffectiveDays = weeks.reduce((sum, w) => sum + w.effectiveDaysInMonth, 0);

    return {
      key: monthKey,
      year,
      monthIndex,
      monthName: KALDIK_MONTH_NAMES_ID[monthIndex],
      semester,
      weeks,
      totalWeeks,
      nonEffectiveWeeks,
      effectiveWeeks,
      partialWeeks,
      partialMarkedDays,
      totalEffectiveDays,
    };
  });

  const summarize = (semFilter) => {
    const list = semFilter ? months.filter((m) => m.semester === semFilter) : months;
    const totalWeeks = list.reduce((a, m) => a + m.totalWeeks, 0);
    const nonEffectiveWeeks = list.reduce((a, m) => a + m.nonEffectiveWeeks, 0);
    const effectiveWeeks = list.reduce((a, m) => a + m.effectiveWeeks, 0);
    const partialWeeks = list.reduce((a, m) => a + m.partialWeeks, 0);
    const partialMarkedDays = list.reduce((a, m) => a + m.partialMarkedDays, 0);
    const totalEffectiveDays = list.reduce((a, m) => a + m.totalEffectiveDays, 0);
    const jp = effectiveWeeks * safeJpPerWeek;
    return { totalWeeks, nonEffectiveWeeks, effectiveWeeks, partialWeeks, partialMarkedDays, totalEffectiveDays, jp };
  };

  const sem1 = summarize(1);
  const sem2 = summarize(2);
  const annual = summarize(null);

  return {
    tahunPelajaran: `${startYear}/${endYear}`,
    effectiveDaysPerWeek: safeDaysPerWeek,
    jpPerWeek: safeJpPerWeek,
    crossMonthMode,
    months,
    sem1,
    sem2,
    annual,
  };
}


function buildKaldikSummaryForPrompt(kaldik, events = [], scope = "full") {
  if (!kaldik || !Array.isArray(kaldik.months)) return "";
  const safeEvents = Array.isArray(events) ? events : [];
  const jpPerWeek = kaldik.jpPerWeek || 0;

  const formatMonthLine = (m) => {
    const monthStart = `${m.year}-${String(m.monthIndex + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(m.year, m.monthIndex + 1, 0).getDate();
    const monthEnd = `${m.year}-${String(m.monthIndex + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    const overlapping = safeEvents
      .filter((e) => e && e.startDate <= monthEnd && e.endDate >= monthStart)
      .map((e) => `${e.title} (${e.startDate} s.d. ${e.endDate})`)
      .join("; ");
    const ket = overlapping || "Tidak ada kegiatan/libur tercatat";
    const jpBulan = m.effectiveWeeks * jpPerWeek;
    return `- ${m.monthName} ${m.year}: Total ${m.totalWeeks} mgg | Tidak Efektif Penuh: ${m.nonEffectiveWeeks} mgg | Minggu Efektif: ${m.effectiveWeeks} mgg | JP Efektif: ${jpBulan} JP | Ket: ${ket}`;
  };

  const lines = [
    `DATA KALENDER PENDIDIKAN (KALDIK) RESMI — WAJIB DIGUNAKAN:`,
    `- Tahun Ajaran: ${kaldik.tahunPelajaran} | Hari Efektif: ${kaldik.effectiveDaysPerWeek} hari/minggu | Beban JP: ${jpPerWeek} JP/minggu`,
  ];

  if (scope === "full" || scope === "sem1") {
    const s1Months = kaldik.months.filter((m) => m.semester === 1);
    lines.push(
      ``,
      `SEMESTER 1 (GANJIL — Juli–Desember): Total ${kaldik.sem1.totalWeeks} mgg | Tidak Efektif Penuh: ${kaldik.sem1.nonEffectiveWeeks} mgg | Minggu Efektif: ${kaldik.sem1.effectiveWeeks} mgg | Total JP: ${kaldik.sem1.jp} JP`,
      ...s1Months.map(formatMonthLine)
    );
  }

  if (scope === "full" || scope === "sem2") {
    const s2Months = kaldik.months.filter((m) => m.semester === 2);
    lines.push(
      ``,
      `SEMESTER 2 (GENAP — Januari–Juni): Total ${kaldik.sem2.totalWeeks} mgg | Tidak Efektif Penuh: ${kaldik.sem2.nonEffectiveWeeks} mgg | Minggu Efektif: ${kaldik.sem2.effectiveWeeks} mgg | Total JP: ${kaldik.sem2.jp} JP`,
      ...s2Months.map(formatMonthLine)
    );
  }

  if (scope === "full") {
    lines.push(
      ``,
      `TOTAL TAHUNAN: Total ${kaldik.annual.totalWeeks} mgg | Tidak Efektif Penuh: ${kaldik.annual.nonEffectiveWeeks} mgg | Minggu Efektif: ${kaldik.annual.effectiveWeeks} mgg | Total JP Setahun: ${kaldik.annual.jp} JP`
    );
  }

  return lines.join("\n");
}

function buildKaldikDocumentHtml(kaldik, events, info, aiConclusionHtml = "") {
  const { namaSekolah, kotaSekolah, mataPelajaran, fase, kelas, namaGuru, nipGuru, namaKepsek, nipKepsek } = info;
  const sigYear = escapeHtml(getSignatureYearLabel(kaldik.tahunPelajaran));
  const sekolahSafe = escapeHtml(namaSekolah || "Satuan Pendidikan");
  const kotaSafe = escapeHtml(kotaSekolah || "....................");
  const mapelSafe = escapeHtml(mataPelajaran || "Mata Pelajaran");
  const guruSafe = escapeHtml(namaGuru || "......................................................");
  const nipGuruSafe = nipGuru ? `NIP/NUPTK. ${escapeHtml(nipGuru)}` : "NIP/NUPTK. ........................................";
  const kepsekSafe = escapeHtml(namaKepsek || "......................................................");
  const nipKepsekSafe = nipKepsek ? `NIP/NUPTK. ${escapeHtml(nipKepsek)}` : "NIP/NUPTK. ........................................";

  const monthRows = kaldik.months.map((m) => `
    <tr>
      <td><strong>${escapeHtml(m.monthName)} ${m.year}</strong> (Sem ${m.semester})</td>
      <td style="text-align:center;">${m.totalWeeks}</td>
      <td style="text-align:center;">${m.nonEffectiveWeeks}</td>
      <td style="text-align:center;">${m.partialMarkedDays}</td>
      <td style="text-align:center;font-weight:bold;">${m.effectiveWeeks}</td>
      <td style="text-align:center;">${m.effectiveWeeks * kaldik.jpPerWeek} JP</td>
    </tr>
  `).join("");

  const eventRows = events.length
    ? events.map((ev, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${escapeHtml(ev.title || ev.name || "Kegiatan")}</td>
        <td>${escapeHtml(ev.startDate)} s.d. ${escapeHtml(ev.endDate)}</td>
        <td>${escapeHtml(KALDIK_CATEGORY_META[ev.category]?.label || ev.category || "Kegiatan")}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" style="text-align:center;">Belum ada kegiatan khusus yang diinput.</td></tr>`;

  // PRIORITAS 3: Struktur <table> 3 kolom untuk grid 12 bulan agar rapi di Word (.docx/.doc) & A4
  const monthCards = kaldik.months.map((m) => {
    const wRows = m.weeks.map((w) => {
      const cells = w.days.map((d) => {
        const bg = d.events[0] ? (KALDIK_CATEGORY_META[d.events[0].category]?.hex || "#f1f5f9") : (d.inMonth ? "#ffffff" : "#f8fafc");
        return `<td style="border:1px solid #cbd5e1;padding:2px;text-align:center;font-size:8px;background:${bg};color:${d.inMonth ? "#0f172a" : "#94a3b8"};">${d.day}</td>`;
      }).join("");
      const tag = w.status === "non_effective" ? `<strong style="color:#b91c1c;">T</strong>` : w.status === "effective" ? `<strong style="color:#047857;">E</strong>` : "-";
      return `<tr>${cells}<td style="border:1px solid #cbd5e1;padding:2px;text-align:center;font-size:8px;">${tag}</td></tr>`;
    }).join("");
    return `
      <table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;">
        <thead>
          <tr style="background:#e2e8f0;font-size:9px;">
            <th colspan="8" style="padding:3px 4px;text-align:left;border:1px solid #94a3b8;">
              ${escapeHtml(m.monthName)} ${m.year} (S${m.semester}) &nbsp;|&nbsp; E:${m.effectiveWeeks} T:${m.nonEffectiveWeeks}
            </th>
          </tr>
          <tr style="background:#f1f5f9;font-size:8px;">
            <th style="border:1px solid #cbd5e1;padding:1px;">Sn</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Sl</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Rb</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Km</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Jm</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Sb</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">Mg</th>
            <th style="border:1px solid #cbd5e1;padding:1px;">St</th>
          </tr>
        </thead>
        <tbody>${wRows}</tbody>
      </table>
    `;
  });

  const monthGridRows = [];
  for (let i = 0; i < monthCards.length; i += 3) {
    const c1 = monthCards[i] || "";
    const c2 = monthCards[i + 1] || "";
    const c3 = monthCards[i + 2] || "";
    monthGridRows.push(`
      <tr>
        <td style="width:33.33%;vertical-align:top;padding:3px;border:none;">${c1}</td>
        <td style="width:33.33%;vertical-align:top;padding:3px;border:none;">${c2}</td>
        <td style="width:33.33%;vertical-align:top;padding:3px;border:none;">${c3}</td>
      </tr>
    `);
  }

  return `
    <h2>KALENDER PENDIDIKAN (KALDIK) &amp; PERHITUNGAN ALOKASI JP<small>${sekolahSafe} — Tahun Pelajaran ${escapeHtml(kaldik.tahunPelajaran)}</small></h2>
    <table>
      <tbody>
        <tr><th style="width:28%;">Satuan Pendidikan</th><td>${sekolahSafe}</td></tr>
        <tr><th>Tahun Pelajaran</th><td>${escapeHtml(kaldik.tahunPelajaran)}</td></tr>
        <tr><th>Mata Pelajaran / Fase / Kelas</th><td>${mapelSafe} / ${escapeHtml(fase)} / ${escapeHtml(kelas)}</td></tr>
        <tr><th>Hari Efektif per Minggu</th><td>${kaldik.effectiveDaysPerWeek} Hari Sekolah (${kaldik.effectiveDaysPerWeek === 6 ? "Senin–Sabtu" : "Senin–Jumat"})</td></tr>
        <tr><th>Alokasi JP per Minggu</th><td>${kaldik.jpPerWeek} JP / Minggu</td></tr>
      </tbody>
    </table>
    <h3>A. Rekapitulasi Minggu Efektif &amp; Alokasi JP Tahunan</h3>
    <table>
      <thead>
        <tr>
          <th>Bulan / Semester</th>
          <th style="text-align:center;">Jml Minggu</th>
          <th style="text-align:center;">Tidak Efektif (Penuh)</th>
          <th style="text-align:center;">Hari Parsial Ditandai</th>
          <th style="text-align:center;">Minggu Efektif</th>
          <th style="text-align:center;">Estimasi JP</th>
        </tr>
      </thead>
      <tbody>
        ${monthRows}
        <tr style="background:#eef2ff;font-weight:bold;">
          <td>Subtotal Semester 1 (Juli–Desember)</td>
          <td style="text-align:center;">${kaldik.sem1.totalWeeks}</td>
          <td style="text-align:center;">${kaldik.sem1.nonEffectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.sem1.partialMarkedDays}</td>
          <td style="text-align:center;">${kaldik.sem1.effectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.sem1.jp} JP</td>
        </tr>
        <tr style="background:#f5f3ff;font-weight:bold;">
          <td>Subtotal Semester 2 (Januari–Juni)</td>
          <td style="text-align:center;">${kaldik.sem2.totalWeeks}</td>
          <td style="text-align:center;">${kaldik.sem2.nonEffectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.sem2.partialMarkedDays}</td>
          <td style="text-align:center;">${kaldik.sem2.effectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.sem2.jp} JP</td>
        </tr>
        <tr style="background:#ecfdf5;font-weight:bold;">
          <td>TOTAL 1 TAHUN AJARAN</td>
          <td style="text-align:center;">${kaldik.annual.totalWeeks}</td>
          <td style="text-align:center;">${kaldik.annual.nonEffectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.annual.partialMarkedDays}</td>
          <td style="text-align:center;">${kaldik.annual.effectiveWeeks}</td>
          <td style="text-align:center;">${kaldik.annual.jp} JP</td>
        </tr>
      </tbody>
    </table>
    <h3>B. Grid Kalender 12 Bulan (E = Efektif, T = Tidak Efektif Penuh)</h3>
    <p style="font-size:9.5px;color:#475569;margin:4px 0 8px 0;">
      ${Object.values(KALDIK_CATEGORY_META)
        .map(
          (meta) =>
            `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px;font-size:9.5px;"><span style="width:10px;height:10px;background:${meta.hex};border:1px solid #94a3b8;display:inline-block;"></span>${escapeHtml(meta.label)}</span>`
        )
        .join("")}
      | <strong>Aturan lintas-bulan:</strong> ${escapeHtml(kaldik.crossMonthMode || "majority")} | <strong>Total minggu parsial:</strong> ${kaldik.annual.partialWeeks || 0} minggu (${kaldik.annual.partialMarkedDays} hari ditandai)
    </p>
    <table style="width:100%;table-layout:fixed;border-collapse:collapse;border:none;"><tbody>${monthGridRows.join("")}</tbody></table>
    <h3>C. Daftar Rentang Tanggal Kegiatan / Hari Penting Sekolah</h3>
    <table>
      <thead><tr><th style="width:40px;text-align:center;">No</th><th>Nama Kegiatan</th><th>Rentang Tanggal</th><th>Kategori</th></tr></thead>
      <tbody>${eventRows}</tbody>
    </table>
    ${aiConclusionHtml ? `<h3>D. Kesimpulan &amp; Rancangan Pembelajaran (Analisis AI)</h3><div>${aiConclusionHtml}</div>` : ""}
  `.trim();
}

function WibClock({ darkChrome, variant = "header" }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dateStr = now.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeStr = now
    .toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    .replace(/\./g, ":");

  if (variant === "footer") {
    return (
      <span>
        {dateStr} • <span className="font-mono tabular-nums">{timeStr} WIB</span>
      </span>
    );
  }

  return (
    <>
      <Clock className={`w-3.5 h-3.5 ${darkChrome ? "text-indigo-300" : "text-indigo-600"}`} />
      <span className="hidden md:inline">{dateStr}</span>
      <span className="hidden md:inline opacity-40">•</span>
      <span className="font-mono font-bold tabular-nums">{timeStr} WIB</span>
    </>
  );
}

function SiPerangkatWorkspace() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(hasFirebaseConfig);

  const [appBadge, setAppBadge] = useState(
    () => safeLocalGet("siperangkat_custom_badge") || DEFAULT_APP_BADGE
  );
  const [appTitle, setAppTitle] = useState(
    () => safeLocalGet("siperangkat_custom_title") || DEFAULT_APP_TITLE
  );
  const [appSubtitle, setAppSubtitle] = useState(
    () => safeLocalGet("siperangkat_custom_subtitle") || DEFAULT_APP_SUBTITLE
  );
  const [isEditingHeader, setIsEditingHeader] = useState(false);

  const [aiOrder, setAiOrder] = useState(() => safeLocalGet("ai_order") || "auto");
  const [geminiKey, setGeminiKey] = useState(() => safeLocalGet("gemini_api_key") || "");
  const [grokKey, setGrokKey] = useState(() => safeLocalGet("grok_api_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [darkChrome, setDarkChrome] = useState(() => { const v = safeLocalGet("siperangkat_dark_chrome", null); return v === null ? true : v === "1"; });
  const [focusMode, setFocusMode] = useState(() => safeLocalGet("siperangkat_focus_mode") === "1");
  const [activeSection, setActiveSection] = useState("overview"); // "overview" | "editor"
  const [navSearch, setNavSearch] = useState("");
  const kaldikManualDirtyRef = useRef(false);

  useEffect(() => {
    safeLocalSet("siperangkat_focus_mode", focusMode ? "1" : "0");
  }, [focusMode]);
  const [bentoOpen, setBentoOpen] = useState(() => safeLocalGet("siperangkat_bento_open") !== "0");
  const [testingKeyStatus, setTestingKeyStatus] = useState(null);

  const [namaSekolah, setNamaSekolah] = useState("");
  const [kotaSekolah, setKotaSekolah] = useState("");
  const [namaGuru, setNamaGuru] = useState("");
  const [nipGuru, setNipGuru] = useState("");
  const [namaKepsek, setNamaKepsek] = useState("");
  const [nipKepsek, setNipKepsek] = useState("");
  const [tahunPelajaran, setTahunPelajaran] = useState("2026/2027");
  const [fase, setFase] = useState("Fase B (Kelas 3–4)");
  const [kelas, setKelas] = useState("Kelas 4");
  const [semester, setSemester] = useState(SEMESTER_GANJIL);

  // Pembaruan #2: Input JP per Semester terpisah (Semester 1 & Semester 2)
  const [jpSemester1, setJpSemester1] = useState(DEFAULT_JP_SEM_1);
  const [jpSemester2, setJpSemester2] = useState(DEFAULT_JP_SEM_2);
  const [durasiPertemuan, setDurasiPertemuan] = useState(DEFAULT_FORMAT_PERTEMUAN);

  // State Modul 0: Kalender Pendidikan (Kaldik) — Fondasi JP Otomatis
  const [kaldikDaysPerWeek, setKaldikDaysPerWeek] = useState(5);
  const [kaldikJpPerWeek, setKaldikJpPerWeek] = useState(4);
  const [kaldikEvents, setKaldikEvents] = useState([
    {
      id: "ev_default_1",
      title: "MPLS & Penyesuaian Awal Tahun",
      startDate: "2026-07-13",
      endDate: "2026-07-17",
      category: "kegiatan",
    },
    {
      id: "ev_default_2",
      title: "Sumatif Tengah Semester (STS) Ganjil",
      startDate: "2026-09-21",
      endDate: "2026-09-25",
      category: "asesmen",
    },
    {
      id: "ev_default_3",
      title: "Libur Akhir Semester 1",
      startDate: "2026-12-21",
      endDate: "2027-01-01",
      category: "libur_semester",
    },
  ]);
  const [kaldikDraftEvent, setKaldikDraftEvent] = useState({
    title: "",
    startDate: "2026-08-17",
    endDate: "2026-08-17",
    category: "libur_nasional",
  });
  const [kaldikAiConclusionHtml, setKaldikAiConclusionHtml] = useState("");
  const [kaldikCrossMonthMode, setKaldikCrossMonthMode] = useState("majority");
  const [kaldikRegionLabel, setKaldikRegionLabel] = useState("");
  const [editingKaldikEventId, setEditingKaldikEventId] = useState(null);
  const kaldikImportInputRef = useRef(null);

  const [mataPelajaran, setMataPelajaran] = useState("");
  const [cp, setCp] = useState("");

  // Pembaruan #1: Ruang Lingkup Materi terpisah Semester 1 & Semester 2 (5 kolom per semester)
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

  const [tpSebelumnya, setTpSebelumnya] = useState("");
  const [manualTpInput, setManualTpInput] = useState("");
  const [jumlahTp, setJumlahTp] = useState("4");

  // Pembaruan #4: Pemilihan Level Kognitif SD & Pilihan KKO + 5 Input KKO Mandiri Guru
  const [selectedCognitiveLevels, setSelectedCognitiveLevels] = useState([
    "C1",
    "C2",
    "C3",
    "C4",
    "C5",
    "C6",
  ]);
  const [selectedSdKkos, setSelectedSdKkos] = useState([]);
  const [customKko1, setCustomKko1] = useState("");
  const [customKko2, setCustomKko2] = useState("");
  const [customKko3, setCustomKko3] = useState("");
  const [customKko4, setCustomKko4] = useState("");
  const [customKko5, setCustomKko5] = useState("");
  const [dimensiTerpilih, setDimensiTerpilih] = useState([
    "Penalaran Kritis",
    "Kolaborasi",
    "Komunikasi",
  ]);

  const [activeTab, setActiveTab] = useState("kaldik");
  const [supervisiDocs, setSupervisiDocs] = useState(EMPTY_DOCS);
  const [templateDocs, setTemplateDocs] = useState(EMPTY_DOCS);
  const [activeDocModeByTab, setActiveDocModeByTab] = useState(() => ({
    kaldik: "supervisi",
    tp: "supervisi",
    atp: "supervisi",
    prota: "supervisi",
    promes: "supervisi",
    kktp: "supervisi",
    rpm: "supervisi",
    lkpd: "supervisi",
    materi: "supervisi",
    banksoal: "supervisi",
    kisikisi: "supervisi",
    kartusoal: "supervisi",
    ringkasan_materi: "supervisi",
  }));
  // === STATE FITUR BARU: KISI-KISI, BANK SOAL & KARTU SOAL ===
  const [asesmenJenis, setAsesmenJenis] = useState("Sumatif Tengah Semester (STS)");
  const [asesmenDurasi, setAsesmenDurasi] = useState("90 Menit");
  const [asesmenJumlahPG, setAsesmenJumlahPG] = useState(15);
  const [asesmenOpsiPG, setAsesmenOpsiPG] = useState(4);
  const [asesmenJumlahIsian, setAsesmenJumlahIsian] = useState(5);
  const [asesmenJumlahUraian, setAsesmenJumlahUraian] = useState(5);
  const [asesmenIncludeKunci, setAsesmenIncludeKunci] = useState(true);
  const [asesmenProporsiKognitif, setAsesmenProporsiKognitif] = useState("30% LOTS / 40% MOTS / 30% HOTS");
  const [asesmenTanggal, setAsesmenTanggal] = useState("");
  const [bankSoalMateri, setBankSoalMateri] = useState(() => {
    try {
      const saved = localStorage.getItem("siperangkat_bank_soal_materi_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.warn("Gagal memuat draft bankSoalMateri:", err);
    }
    return Array(10).fill("");
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "siperangkat_bank_soal_materi_draft",
        JSON.stringify(bankSoalMateri || Array(10).fill(""))
      );
    } catch (err) {
      console.warn("Gagal menyimpan draft bankSoalMateri:", err);
    }
  }, [bankSoalMateri]);

  // PRIORITAS 1E: Sinkronisasi editorRef <-> supervisiDocs/templateDocs di copyReferenceToActiveTab
  const copyReferenceToActiveTab = (sourceTabId, sourceLabel, allowedTargetTabs) => {
    if (!allowedTargetTabs.includes(activeTab)) return;
    const sourceHtml =
      (supervisiDocs && supervisiDocs[sourceTabId]) ||
      (templateDocs && templateDocs[sourceTabId]) ||
      "";
    if (!sourceHtml.trim()) {
      notify("error", `Data ${sourceLabel} masih kosong. Silakan susun atau isi ${sourceLabel} terlebih dahulu.`);
      return;
    }

    const targetLabels = {
      banksoal: "Bank Soal",
      kisikisi: "Kisi-Kisi",
      kartusoal: "Kartu Soal",
      ringkasan_materi: "Ringkasan Materi",
    };
    const targetLabel = targetLabels[activeTab] || activeTab;
    const activeMode = activeDocModeByTab?.[activeTab] || "supervisi";
    const existingTargetHtml =
      activeMode === "template"
        ? (templateDocs && templateDocs[activeTab]) || ""
        : (supervisiDocs && supervisiDocs[activeTab]) || "";
    const referenceBlock = `<div class="sipa-ref-block" style="margin-top:16px;padding:10px 12px;border-left:4px solid #0f766e;background:#f8fafc;"><p style="margin:0 0 8px 0;font-weight:bold;color:#0f766e;">Referensi dari ${sourceLabel}</p>${sourceHtml}</div>`;

    let nextHtml = referenceBlock;
    let modeLabel = "disisipkan sebagai referensi di";
    if (existingTargetHtml.trim()) {
      const replaceExisting = window.confirm(
        `Tab ${targetLabel} sudah memiliki isi.\n\nKlik OK untuk MENGGANTI seluruh isi tab ${targetLabel} dengan referensi ${sourceLabel}.\nKlik Cancel untuk MENAMBAHKAN di bagian bawah tanpa menghapus isi yang ada.`
      );
      if (replaceExisting) {
        nextHtml = referenceBlock;
        modeLabel = "mengganti isi tab";
      } else {
        nextHtml = `${existingTargetHtml}\n${referenceBlock}`;
        modeLabel = "ditambahkan ke bagian bawah tab";
      }
    }

    if (activeMode === "template") {
      const nextTemplate = { ...templateDocs, [activeTab]: nextHtml };
      setTemplateDocs(nextTemplate);
      if (editorRef.current) editorRef.current.innerHTML = nextHtml;
      autoSaveCurrentProjectToLocal(supervisiDocs, nextTemplate);
    } else {
      const nextSupervisi = { ...supervisiDocs, [activeTab]: nextHtml };
      setSupervisiDocs(nextSupervisi);
      if (editorRef.current) editorRef.current.innerHTML = nextHtml;
      autoSaveCurrentProjectToLocal(nextSupervisi, templateDocs);
    }
    notify("success", `Data ${sourceLabel} berhasil ${modeLabel} ${targetLabel}.`);
  };

  const handleAmbilDariBankSoal = () => {
    copyReferenceToActiveTab("banksoal", "Bank Soal", ["kisikisi", "kartusoal", "ringkasan_materi"]);
  };

  const handleAmbilDariKisiKisi = () => {
    copyReferenceToActiveTab("kisikisi", "Kisi-Kisi", ["banksoal", "kartusoal", "ringkasan_materi"]);
  };

  const [schoolTemplates, setSchoolTemplates] = useState(EMPTY_TEMPLATES);
  const [templateFileNames, setTemplateFileNames] = useState(EMPTY_TEMPLATES);

  const [tpList, setTpList] = useState([]);
  const [selectedTpIndex, setSelectedTpIndex] = useState(0);
  const [arsipTpFase, setArsipTpFase] = useState(() => {
    try {
      const saved = safeLocalGet("siperangkat_arsip_tp_fase");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Pembaruan #5: Input TP Manual Semester 1 & Semester 2 khusus tab Prota
  const [protaTpSem1Input, setProtaTpSem1Input] = useState("");
  const [protaTpSem2Input, setProtaTpSem2Input] = useState("");

  // Pembaruan #3: Modal & Pengaturan Cetak Cover A4 dengan unggah logo sekolah
  const [showCoverModal, setShowCoverModal] = useState(false);

  // PRIORITAS 1: Pengaturan Tipografi, Margin & Blok Tanda Tangan Otomatis
  const [docFormatConfig, setDocFormatConfig] = useState(() => {
    const base = { ...LOCKED_DOC_FORMAT, includeSignature: true, signatureDate: "", signatureOverrides: {} };
    try {
      const saved = safeLocalGet("siperangkat_doc_format");
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...base,
          signatureDate: parsed.signatureDate || "",
          signatureOverrides: parsed.signatureOverrides || {},
          includeSignature: typeof parsed.includeSignature === "boolean" ? parsed.includeSignature : true,
        };
      }
    } catch {}
    return base;
  });

  function isSignatureEnabledForTab(tabId) {
    const ov = docFormatConfig.signatureOverrides || {};
    if (typeof ov[tabId] === "boolean") return ov[tabId];
    return !STUDENT_DOC_TABS.has(tabId);
  }

  // PRIORITAS 2: Toggle Tingkat Keringkasan & Gaya Bahasa Materi (SD/SMP/SMA)
  const [materiStyleConfig, setMateriStyleConfig] = useState(() => {
    try {
      const saved = safeLocalGet("siperangkat_materi_style");
      if (saved) return { ringkas: "standar", jenjangGaya: "auto", ...JSON.parse(saved) };
    } catch {}
    return {
      ringkas: "standar", // "ringkas" | "standar" | "lengkap"
      jenjangGaya: "auto", // "auto" | "sd" | "smp" | "sma"
    };
  });

  // Simpan otomatis konfigurasi tipografi & gaya materi
  useEffect(() => {
    try {
      safeLocalSet("siperangkat_doc_format", JSON.stringify(docFormatConfig));
    } catch {}
  }, [docFormatConfig]);

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_materi_style", JSON.stringify(materiStyleConfig));
    } catch {}
  }, [materiStyleConfig]);

  // Pengaturan Kop Surat Sekolah (Modular & Tahan Error)
  const [showKopModal, setShowKopModal] = useState(false);
  const [kopConfig, setKopConfig] = useState(() => {
    try {
      const saved = safeLocalGet("siperangkat_kop_config");
      if (saved) return { ...DEFAULT_KOP_CONFIG, ...JSON.parse(saved) };
    } catch {
      // Fallback aman jika JSON rusak
    }
    return DEFAULT_KOP_CONFIG;
  });

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_kop_config", JSON.stringify(kopConfig));
    } catch {
      // Abaikan jika kuota localStorage penuh
    }
  }, [kopConfig]);
  const [showSetupModal, setShowSetupModal] = useState(() => {
    try {
      const saved =
        safeLocalGet("siperangkat_v2_5_draft") ||
        safeLocalGet("siperangkat_v14_3_draft") ||
        safeLocalGet("siperangkat_v10_draft");
      if (!saved) return true;
      const p = JSON.parse(saved);
      return !(p?.mataPelajaran || p?.cp || p?.manualTpInput);
    } catch {
      return true;
    }
  });
  const [schoolLogoDataUrl, setSchoolLogoDataUrl] = useState(
    () => safeLocalGet("siperangkat_school_logo") || ""
  );
  const [coverTopHeader, setCoverTopHeader] = useState(
    "PEMERINTAH KABUPATEN / KOTA • DINAS PENDIDIKAN"
  );
  const [coverMainTitle, setCoverMainTitle] = useState(
    "PERANGKAT PEMBELAJARAN KURIKULUM MERDEKA"
  );
  const [coverSubList, setCoverSubList] = useState(
    "Tujuan Pembelajaran (TP) • Alur Tujuan Pembelajaran (ATP) • Program Tahunan (Prota) • Program Semester (Promes) • KKTP • Modul Ajar / RPM • LKPD • Materi Ajar"
  );

  const [promesScope, setPromesScope] = useState("sem1");
  const [pendekatanKktp, setPendekatanKktp] = useState("Rubrik Penilaian");
  const [modelPembelajaran, setModelPembelajaran] = useState("Problem-Based Learning (PBL)");
  const [jumlahPertemuan, setJumlahPertemuan] = useState("2 Pertemuan");

  const [lkpdType, setLkpdType] = useState("soal");
  const [levelLkpd, setLevelLkpd] = useState("Reguler / Standar Kelas");
  const [modeGambar3d, setModeGambar3d] = useState("hybrid");

  const [feedbackRevisi, setFeedbackRevisi] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const [currentProjectId, setCurrentProjectId] = useState(
    () => `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );
  const [localProjects, setLocalProjects] = useState(() => {
    try {
      const saved = safeLocalGet("siperangkat_saved_projects_v11");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // PRIORITAS 3: Multi-Profil (Identitas + Kop + Format Dokumen)
  const PROFILES_STORAGE_KEY = "siperangkat_profiles_v1";
  const ACTIVE_PROFILE_KEY = "siperangkat_active_profile_id";
  const [profiles, setProfiles] = useState(() => {
    try {
      const raw = safeLocalGet(PROFILES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeProfileId, setActiveProfileId] = useState(
    () => safeLocalGet(ACTIVE_PROFILE_KEY) || "default"
  );
  const [newProfileName, setNewProfileName] = useState("");
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState("");

  useEffect(() => {
    try {
      safeLocalSet(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // Abaikan jika kuota localStorage penuh
    }
  }, [profiles]);

  useEffect(() => {
    safeLocalSet(ACTIVE_PROFILE_KEY, activeProfileId);
  }, [activeProfileId]);
  const [historyList, setHistoryList] = useState([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const editorRef = useRef(null);
  const templateFileInputRef = useRef(null);
  const coverLogoInputRef = useRef(null);

  const currentDocMode = (activeDocModeByTab && activeDocModeByTab[activeTab]) || "supervisi";
  const currentDocHtml =
    currentDocMode === "template"
      ? (templateDocs && templateDocs[activeTab]) || ""
      : (supervisiDocs && supervisiDocs[activeTab]) || "";

  const activeTpEntries = React.useMemo(() => {
    try {
      const primaryTpHtml =
        activeDocModeByTab?.tp === "template"
          ? templateDocs?.tp || ""
          : supervisiDocs?.tp || "";
      const secondaryTpHtml =
        activeDocModeByTab?.tp === "template"
          ? supervisiDocs?.tp || ""
          : templateDocs?.tp || "";

      const fromPrimary = extractTpEntriesFromHtml(primaryTpHtml, semester);
      if (Array.isArray(fromPrimary) && fromPrimary.length > 0) {
        return fromPrimary;
      }

      const fromSecondary = extractTpEntriesFromHtml(secondaryTpHtml, semester);
      if (Array.isArray(fromSecondary) && fromSecondary.length > 0) {
        return fromSecondary;
      }

      const validStateTps = Array.isArray(tpList)
        ? tpList
            .map((t, idx) => {
              if (t && typeof t === "object" && typeof t.text === "string" && isValidTpText(t.text)) {
                return {
                  code: t.code || `TP.${idx + 1}`,
                  semester: normalizeSingleSemester(t.semester, SEMESTER_GANJIL),
                  fullText: t.fullText || t.text,
                  text: String(toDirectKkoSentence(t.text) || "").trim(),
                };
              }
              const str = typeof t === "string" ? t : "";
              if (!isValidTpText(str)) return null;
              return {
                code: `TP.${idx + 1}`,
                semester: normalizeSingleSemester(semester, SEMESTER_GANJIL),
                fullText: str,
                text: String(toDirectKkoSentence(str) || "").trim(),
              };
            })
            .filter(Boolean)
        : [];

      if (validStateTps.length > 0) {
        if (isAnnualSemester(semester) && validStateTps.length >= 2) {
          const hasBothSem =
            validStateTps.some((e) => e.semester === SEMESTER_GANJIL) &&
            validStateTps.some((e) => e.semester === SEMESTER_GENAP);
          if (!hasBothSem) {
            const half = Math.ceil(validStateTps.length / 2);
            return validStateTps.map((e, idx) => ({
              ...e,
              semester: idx < half ? SEMESTER_GANJIL : SEMESTER_GENAP,
            }));
          }
        }
        return validStateTps;
      }

      return parseManualTpEntries(manualTpInput, semester);
    } catch {
      return [];
    }
  }, [supervisiDocs?.tp, templateDocs?.tp, activeDocModeByTab?.tp, tpList, manualTpInput, semester]);

  const activeTpDropdownList = React.useMemo(
    () => activeTpEntries.map((item) => item.text).filter(Boolean),
    [activeTpEntries]
  );

  const notify = useCallback((type, text) => {
    setStatusMsg({ type, text });
  }, []);

  const kaldikResult = React.useMemo(
    () =>
      calculateKaldik({
        tahunPelajaran,
        effectiveDaysPerWeek: kaldikDaysPerWeek,
        events: kaldikEvents,
        jpPerWeek: kaldikJpPerWeek,
        crossMonthMode: kaldikCrossMonthMode,
      }),
    [tahunPelajaran, kaldikDaysPerWeek, kaldikEvents, kaldikJpPerWeek, kaldikCrossMonthMode]
  );

  function handleRemoveKaldikEvent(id) {
    setKaldikEvents((prev) => prev.filter((ev) => ev.id !== id));
    if (editingKaldikEventId === id) {
      setEditingKaldikEventId(null);
      setKaldikDraftEvent((prev) => ({ ...prev, title: "" }));
    }
  }

  function handleLoadNationalHolidays() {
    const presets = getNationalHolidaysForYear(tahunPelajaran);
    if (presets.length === 0) {
      notify("info", `Belum ada preset libur nasional untuk tahun pelajaran ${tahunPelajaran}.`);
      return;
    }
    const existingKeys = new Set(
      kaldikEvents.map((e) => `${(e.title || "").toLowerCase()}|${e.startDate}|${e.endDate}`)
    );
    const toAdd = presets
      .filter((p) => !existingKeys.has(`${p.title.toLowerCase()}|${p.startDate}|${p.endDate}`))
      .map((p, idx) => ({ ...p, id: `ev_nat_${Date.now()}_${idx}` }));

    if (toAdd.length === 0) {
      notify("info", "Semua preset libur nasional tahun ajaran ini sudah ada di daftar.");
      return;
    }
    setKaldikEvents((prev) => [...prev, ...toAdd]);
    notify("success", `${toAdd.length} hari libur nasional ditambahkan (anti-duplikat).`);
  }

  function handleStartEditKaldikEvent(ev) {
    setEditingKaldikEventId(ev.id);
    setKaldikDraftEvent({
      title: ev.title || "",
      startDate: ev.startDate || "",
      endDate: ev.endDate || "",
      category: ev.category || "kegiatan",
    });
  }

  function handleSaveKaldikEvent(e) {
    if (e && e.preventDefault) e.preventDefault();
    const title = (kaldikDraftEvent.title || "").trim();
    if (!title || !kaldikDraftEvent.startDate || !kaldikDraftEvent.endDate) {
      notify("error", "Lengkapi nama kegiatan, tanggal mulai, dan tanggal selesai.");
      return;
    }
    if (kaldikDraftEvent.endDate < kaldikDraftEvent.startDate) {
      notify("error", "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
      return;
    }
    if (editingKaldikEventId) {
      setKaldikEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingKaldikEventId ? { ...ev, ...kaldikDraftEvent, title } : ev
        )
      );
      setEditingKaldikEventId(null);
      notify("success", `Kegiatan "${title}" berhasil diperbarui.`);
    } else {
      setKaldikEvents((prev) => [
        ...prev,
        { ...kaldikDraftEvent, id: `ev_${Date.now()}`, title },
      ]);
      notify("success", `Kegiatan "${title}" ditambahkan ke Kalender Pendidikan.`);
    }
    setKaldikDraftEvent((prev) => ({ ...prev, title: "" }));
  }

  function handleExportKaldikPreset() {
    const payload = {
      version: 1,
      regionLabel: kaldikRegionLabel.trim() || namaSekolah.trim() || "Sekolah",
      tahunPelajaran,
      effectiveDaysPerWeek: kaldikDaysPerWeek,
      jpPerWeek: kaldikJpPerWeek,
      crossMonthMode: kaldikCrossMonthMode,
      events: kaldikEvents,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = (payload.regionLabel || "kaldik").replace(/[^a-zA-Z0-9_-]+/g, "_");
    a.download = `Kaldik_${safeName}_${tahunPelajaran.replace("/", "-")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    notify("success", "Preset Kaldik berhasil diekspor ke JSON.");
  }

  async function handleImportKaldikPreset(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.regionLabel !== undefined) setKaldikRegionLabel(String(parsed.regionLabel));
      if (parsed.tahunPelajaran) setTahunPelajaran(String(parsed.tahunPelajaran));
      if (parsed.effectiveDaysPerWeek) setKaldikDaysPerWeek(Number(parsed.effectiveDaysPerWeek) === 6 ? 6 : 5);
      if (parsed.jpPerWeek) setKaldikJpPerWeek(Math.max(1, Number(parsed.jpPerWeek) || 1));
      if (["majority", "monday", "per_month"].includes(parsed.crossMonthMode)) {
        setKaldikCrossMonthMode(parsed.crossMonthMode);
      }
      if (Array.isArray(parsed.events)) setKaldikEvents(parsed.events);
      notify("success", `Preset Kaldik "${file.name}" berhasil dimuat.`);
    } catch (err) {
      notify("error", `Gagal membaca file JSON Kaldik: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  }

  const GLOBAL_KALDIK_STORAGE_KEY = "siperangkat_global_kaldik_v1";

  function loadGlobalKaldik() {
    try {
      const raw = safeLocalGet(GLOBAL_KALDIK_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  function handleSaveAsGlobalKaldik() {
    const payload = {
      tahunPelajaran,
      kaldikDaysPerWeek,
      kaldikCrossMonthMode,
      kaldikRegionLabel,
      kaldikEvents,
      savedAt: new Date().toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    safeLocalSet(GLOBAL_KALDIK_STORAGE_KEY, JSON.stringify(payload));
    notify("success", "Kaldik berhasil dikunci sebagai Kaldik Global untuk semua kerjaan baru!");
  }

  function handleLoadFromGlobalKaldik() {
    const g = loadGlobalKaldik();
    if (!g) {
      notify("info", "Belum ada Kaldik Global yang tersimpan. Klik 'Simpan sbg Kaldik Global' terlebih dahulu.");
      return;
    }
    if (g.tahunPelajaran) setTahunPelajaran(g.tahunPelajaran);
    if (g.kaldikDaysPerWeek) setKaldikDaysPerWeek(Number(g.kaldikDaysPerWeek) === 6 ? 6 : 5);
    if (["majority", "monday", "per_month"].includes(g.kaldikCrossMonthMode)) {
      setKaldikCrossMonthMode(g.kaldikCrossMonthMode);
    }
    if (g.kaldikRegionLabel !== undefined) setKaldikRegionLabel(g.kaldikRegionLabel);
    if (Array.isArray(g.kaldikEvents)) setKaldikEvents(g.kaldikEvents);
    kaldikManualDirtyRef.current = false;
    notify("success", `Kaldik Global (${g.tahunPelajaran || tahunPelajaran}) berhasil dimuat ulang!`);
  }

  // PRIORITAS 2: Debounce pemanggilan buildKaldikDocumentHtml & hanya update jika HTML berubah
  useEffect(() => {
    if (!kaldikResult) return;
    if (activeTab !== "kaldik" && !supervisiDocs.kaldik) return;
    // Jangan menimpa otomatis jika guru sudah mengedit manual dokumen Kaldik di editor
    if (kaldikManualDirtyRef.current && supervisiDocs.kaldik) return;
    const timer = setTimeout(() => {
      const kaldikDocHtml = buildKaldikDocumentHtml(
        kaldikResult,
        kaldikEvents,
        { namaSekolah, kotaSekolah, mataPelajaran, fase, kelas, namaGuru, nipGuru, namaKepsek, nipKepsek },
        kaldikAiConclusionHtml
      );
      setSupervisiDocs((prev) =>
        prev.kaldik === kaldikDocHtml ? prev : { ...prev, kaldik: kaldikDocHtml }
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [
    kaldikResult,
    kaldikEvents,
    kaldikAiConclusionHtml,
    namaSekolah,
    kotaSekolah,
    mataPelajaran,
    fase,
    kelas,
    namaGuru,
    nipGuru,
    namaKepsek,
    nipKepsek,
    activeTab,
  ]);

  function handleApplyKaldikToJp(silent = false) {
    kaldikManualDirtyRef.current = false;
    const s1 = `${kaldikResult.sem1.jp} JP`;
    const s2 = `${kaldikResult.sem2.jp} JP`;
    setJpSemester1(s1);
    setJpSemester2(s2);
    const kaldikDocHtml = buildKaldikDocumentHtml(
      kaldikResult,
      kaldikEvents,
      { namaSekolah, kotaSekolah, mataPelajaran, fase, kelas, namaGuru, nipGuru, namaKepsek, nipKepsek },
      kaldikAiConclusionHtml
    );
    setSupervisiDocs((prev) => ({ ...prev, kaldik: kaldikDocHtml }));
    if (!silent) {
      notify("success", `Alokasi JP berhasil disinkronkan: Semester 1 = ${s1} (${kaldikResult.sem1.effectiveWeeks} mgg efektif), Semester 2 = ${s2} (${kaldikResult.sem2.effectiveWeeks} mgg efektif).`);
    }
  }

  // PRIORITAS 4: Sinkronisasi Langsung Kaldik -> Matriks Promes (1 Klik)
  function handleSyncKaldikToPromes(scope = promesScope) {
    const targetMonths =
      scope === "sem2"
        ? kaldikResult.months.filter((m) => m.semester === 2)
        : scope === "both"
        ? kaldikResult.months
        : kaldikResult.months.filter((m) => m.semester === 1);

    const jpPerWeek = kaldikResult.jpPerWeek || 4;

    const monthHeaderCols = targetMonths
      .map(
        (m) =>
          `<th colspan="${m.weeks.length}" style="text-align:center;font-size:9pt;">${escapeHtml(
            m.monthName
          )} ${m.year}<br/><small>(E:${m.effectiveWeeks} mgg | ${m.effectiveWeeks * jpPerWeek} JP)</small></th>`
      )
      .join("");

    const weekSubHeaderCols = targetMonths
      .flatMap((m) =>
        m.weeks.map(
          (w, i) =>
            `<th style="text-align:center;font-size:8pt;background:${
              w.status === "non_effective"
                ? "#fee2e2"
                : w.status === "effective"
                ? "#ecfdf5"
                : "#f1f5f9"
            };">M${i + 1}<br/>${w.status === "non_effective" ? "T" : w.status === "effective" ? "E" : "-"}</th>`
        )
      )
      .join("");

    const scopedTps = activeTpEntries.filter((tp) => {
      if (scope === "both") return true;
      const isS2 = normalizeSingleSemester(tp.semester) === SEMESTER_GENAP;
      return scope === "sem2" ? isS2 : !isS2;
    });

    const tpListToRender =
      scopedTps.length > 0
        ? scopedTps
        : [{ code: "TP.1", text: "(Belum ada TP aktif — isi di tab TP terlebih dahulu)", semester }];

    const totalEffectiveWeeks = targetMonths.reduce((s, m) => s + m.effectiveWeeks, 0);
    const totalJpScope = totalEffectiveWeeks * jpPerWeek;

    const effectiveWeekSlots = [];
    targetMonths.forEach((m, mIdx) => {
      m.weeks.forEach((w, wIdx) => {
        effectiveWeekSlots.push({ mIdx, wIdx, isEffective: w.status === "effective" });
      });
    });

    const onlyEffIndices = effectiveWeekSlots
      .map((slot, idx) => (slot.isEffective ? idx : -1))
      .filter((idx) => idx >= 0);

    const slotsPerTp = Math.max(1, Math.floor(onlyEffIndices.length / tpListToRender.length));

    const bodyRows = tpListToRender
      .map((tp, tpIdx) => {
        const start = tpIdx * slotsPerTp;
        const end =
          tpIdx === tpListToRender.length - 1 ? onlyEffIndices.length : start + slotsPerTp;
        const assignedSet = new Set(onlyEffIndices.slice(start, end));
        const tpJp = assignedSet.size * jpPerWeek;

        const cells = effectiveWeekSlots
          .map((slot, globalIdx) => {
            if (!slot.isEffective) {
              return `<td style="text-align:center;background:#fef2f2;color:#b91c1c;font-size:8pt;">✕</td>`;
            }
            if (assignedSet.has(globalIdx)) {
              return `<td style="text-align:center;background:#dcfce7;color:#166534;font-weight:bold;font-size:8pt;">${jpPerWeek}</td>`;
            }
            return `<td style="text-align:center;font-size:8pt;"></td>`;
          })
          .join("");

        return `<tr>
          <td style="text-align:center;font-weight:bold;">${escapeHtml(tp.code || `TP.${tpIdx + 1}`)}</td>
          <td>${escapeHtml(tp.text)}</td>
          <td style="text-align:center;font-weight:bold;">${tpJp} JP</td>
          ${cells}
        </tr>`;
      })
      .join("");

    const labelScope =
      scope === "both"
        ? "TAHUNAN (SEMESTER 1 & 2)"
        : scope === "sem2"
        ? "SEMESTER 2 (GENAP)"
        : "SEMESTER 1 (GANJIL)";

    const promesHtml = `
      <h2>MATRIKS PROGRAM SEMESTER (PROMES) — ${labelScope}
        <small>${escapeHtml(namaSekolah || "Satuan Pendidikan")} • ${escapeHtml(
      mataPelajaran || "Mata Pelajaran"
    )} (${escapeHtml(kelas)}) • TA ${escapeHtml(kaldikResult.tahunPelajaran)}</small>
      </h2>
      <p style="font-size:9.5pt;">
        <strong>Sinkronisasi Kaldik:</strong> ${totalEffectiveWeeks} Minggu Efektif × ${jpPerWeek} JP/minggu = <strong>${totalJpScope} JP</strong>.
        (Keterangan: <strong>E</strong> = Minggu Efektif, <strong>T / ✕</strong> = Libur / Tidak Efektif Penuh)
      </p>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <th rowspan="2" style="width:58px;text-align:center;">Kode</th>
            <th rowspan="2" style="min-width:180px;">Tujuan Pembelajaran (TP)</th>
            <th rowspan="2" style="width:58px;text-align:center;">Alokasi</th>
            ${monthHeaderCols}
          </tr>
          <tr>${weekSubHeaderCols}</tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr style="background:#eef2ff;font-weight:bold;">
            <td colspan="2" style="text-align:right;">TOTAL ALOKASI JP EFEKTIF</td>
            <td style="text-align:center;">${totalJpScope} JP</td>
            <td colspan="${effectiveWeekSlots.length}" style="text-align:left;font-size:8.5pt;">
              Tersinkronisasi otomatis dari Kalender Pendidikan (${kaldikResult.tahunPelajaran}).
            </td>
          </tr>
        </tbody>
      </table>
    `.trim();

    const nextSupervisi = { ...supervisiDocs, promes: promesHtml };
    setSupervisiDocs(nextSupervisi);
    setActiveDocModeByTab((prev) => ({ ...prev, promes: "supervisi" }));
    setActiveTab("promes");
    autoSaveCurrentProjectToLocal(nextSupervisi, templateDocs);
    notify(
      "success",
      `Matriks Promes ${labelScope} berhasil disinkronkan dari Kaldik (${totalEffectiveWeeks} mgg efektif / ${totalJpScope} JP).`
    );
  }

  async function handleGenerateKaldikAiAnalysis() {
    setIsGenerating(true);
    notify("info", "Mesin AI sedang menyimpulkan minggu efektif & merancang alokasi JP...");
    try {
      const prompt = `Anda adalah konsultan kurikulum SD (Kemendikdasmen). Susun KESIMPULAN & RANCANGAN ALOKASI JP dari data Kalender Pendidikan berikut dalam HTML rapi (tanpa markdown, tanpa tag <script>/<style>).

Identitas: ${namaSekolah || "SD"} | Tahun Ajaran: ${kaldikResult.tahunPelajaran} | Hari Efektif: ${kaldikResult.effectiveDaysPerWeek} hari/minggu | JP Mapel/Minggu: ${kaldikResult.jpPerWeek} JP.

Ringkasan Perhitungan:
- Semester 1 (Juli–Desember): Total ${kaldikResult.sem1.totalWeeks} minggu | Tidak Efektif Penuh: ${kaldikResult.sem1.nonEffectiveWeeks} minggu | Hari Parsial Ditandai: ${kaldikResult.sem1.partialMarkedDays} hari | Efektif: ${kaldikResult.sem1.effectiveWeeks} minggu | Estimasi JP: ${kaldikResult.sem1.jp} JP.
- Semester 2 (Januari–Juni): Total ${kaldikResult.sem2.totalWeeks} minggu | Tidak Efektif Penuh: ${kaldikResult.sem2.nonEffectiveWeeks} minggu | Hari Parsial Ditandai: ${kaldikResult.sem2.partialMarkedDays} hari | Efektif: ${kaldikResult.sem2.effectiveWeeks} minggu | Estimasi JP: ${kaldikResult.sem2.jp} JP.
- Total Tahunan: ${kaldikResult.annual.effectiveWeeks} minggu efektif (${kaldikResult.annual.jp} JP).

Daftar Kegiatan Sekolah:
${kaldikEvents.map((e) => `- ${e.title} (${e.startDate} s.d. ${e.endDate})`).join("\n") || "- Belum ada kegiatan diinput."}

Keluarkan 3 bagian ringkas dalam <h4> dan <p>/<ul>:
1. Ringkasan Minggu Efektif & Tidak Efektif (penjelasan libur 1 minggu penuh vs kegiatan parsial).
2. Rekomendasi Pembagian JP Semester 1 & 2 untuk menyusun TP, ATP, Prota, dan Promes.
3. Catatan Antisipasi jika ada minggu parsial yang memotong jam pelajaran.`;

      const { html, providerName } = await callAIWithFallback(prompt, {
        aiOrder,
        geminiKey,
        grokKey,
      });
      kaldikManualDirtyRef.current = false;
      setKaldikAiConclusionHtml(html);
      const kaldikDocHtml = buildKaldikDocumentHtml(
        kaldikResult,
        kaldikEvents,
        { namaSekolah, kotaSekolah, mataPelajaran, fase, kelas, namaGuru, nipGuru, namaKepsek, nipKepsek },
        html
      );
      setSupervisiDocs((prev) => ({ ...prev, kaldik: kaldikDocHtml }));
      setJpSemester1(`${kaldikResult.sem1.jp} JP`);
      setJpSemester2(`${kaldikResult.sem2.jp} JP`);
      notify("success", `Kesimpulan Kaldik selesai disusun oleh ${providerName} & JP otomatis disinkronkan!`);
    } catch (err) {
      notify("error", err.message || "Gagal menyusun kesimpulan Kaldik.");
    } finally {
      setIsGenerating(false);
    }
  }

  const safeSelectedTpIndex =
    activeTpEntries.length > 0 &&
    Number.isInteger(selectedTpIndex) &&
    selectedTpIndex >= 0 &&
    selectedTpIndex < activeTpEntries.length
      ? selectedTpIndex
      : 0;

  useEffect(() => {
    if (selectedTpIndex !== safeSelectedTpIndex) {
      setSelectedTpIndex(safeSelectedTpIndex);
    }
  }, [selectedTpIndex, safeSelectedTpIndex]);

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_saved_projects_v11", JSON.stringify(localProjects));
    } catch {
      // Abaikan jika quota penuh
    }
  }, [localProjects]);

  function getActiveAlokasiDisplay() {
    if (isAnnualSemester(semester)) {
      return formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan);
    }
    const jpVal =
      semester === SEMESTER_GENAP
        ? (jpSemester2 || DEFAULT_JP_SEM_2).trim()
        : (jpSemester1 || DEFAULT_JP_SEM_1).trim();
    const fmt = (durasiPertemuan || DEFAULT_FORMAT_PERTEMUAN).trim();
    return `${jpVal} (${fmt})`;
  }

  function handleSemesterChange(newSemester) {
    setSemester(newSemester);
    if (isAnnualSemester(newSemester)) {
      if (Number(jumlahTp) < 8) {
        setJumlahTp("8");
      }
      setPromesScope("both");
    } else {
      setPromesScope(newSemester === SEMESTER_GENAP ? "sem2" : "sem1");
    }
  }

  function buildProjectSnapshot(overrideSupervisi = null, overrideTemplate = null, overrideTpList = null) {
    const sDocs = { ...EMPTY_DOCS(), ...(overrideSupervisi || supervisiDocs) };
    const tDocs = { ...EMPTY_DOCS(), ...(overrideTemplate || templateDocs) };
    const activeTps = Array.isArray(overrideTpList) ? overrideTpList : activeTpDropdownList;
    const filledTabs = DOC_TABS.filter((t) => Boolean(sDocs[t.id] || tDocs[t.id])).map((t) => t.id);
    const titleLabel =
      (mataPelajaran || "").trim()
        ? `${mataPelajaran.trim()} — ${kelas} (${semester})`
        : (lingkupSem1_1 || "").trim()
        ? `${lingkupSem1_1.trim()} — ${kelas}`
        : `Perangkat ${kelas} (${semester})`;

    return {
      id: currentProjectId,
      title: titleLabel,
      updatedAt: new Date().toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      timestamp: Date.now(),
      filledTabs,
      namaSekolah,
      kotaSekolah,
      namaGuru,
      nipGuru,
      namaKepsek,
      nipKepsek,
      tahunPelajaran,
      fase,
      kelas,
      semester,
      promesScope,
      jpSemester1,
      jpSemester2,
      durasiPertemuan,
      kaldikDaysPerWeek,
      kaldikJpPerWeek,
      kaldikCrossMonthMode,
      kaldikRegionLabel,
      kaldikEvents,
      kaldikAiConclusionHtml,
      mataPelajaran,
      cp,
      lingkupSem1_1,
      lingkupSem1_2,
      lingkupSem1_3,
      lingkupSem1_4,
      lingkupSem1_5,
      lingkupSem2_1,
      lingkupSem2_2,
      lingkupSem2_3,
      lingkupSem2_4,
      lingkupSem2_5,
      tpSebelumnya,
      manualTpInput,
      protaTpSem1Input,
      protaTpSem2Input,
      jumlahTp,
      selectedCognitiveLevels: Array.isArray(selectedCognitiveLevels)
        ? [...selectedCognitiveLevels]
        : ["C1", "C2", "C3", "C4", "C5", "C6"],
      selectedSdKkos: Array.isArray(selectedSdKkos) ? [...selectedSdKkos] : [],
      customKko1,
      customKko2,
      customKko3,
      customKko4,
      customKko5,
      dimensiTerpilih: Array.isArray(dimensiTerpilih) ? [...dimensiTerpilih] : [],
      supervisiDocs: {
        ...sDocs,
        lkpd: stripHeavyBase64ForStorage(sDocs.lkpd),
      },
      templateDocs: {
        ...tDocs,
        lkpd: stripHeavyBase64ForStorage(tDocs.lkpd),
      },
      activeDocModeByTab: { ...activeDocModeByTab },
      tpList: Array.isArray(activeTps) ? [...activeTps] : [],
      selectedTpIndex: safeSelectedTpIndex,
      pendekatanKktp,
      modelPembelajaran,
      jumlahPertemuan,
      lkpdType,
      levelLkpd,
      modeGambar3d,
      // State Asesmen (Kisi-Kisi, Bank Soal, Kartu Soal, Ringkasan Materi)
      asesmenJenis,
      asesmenDurasi,
      asesmenJumlahPG,
      asesmenOpsiPG,
      asesmenJumlahIsian,
      asesmenJumlahUraian,
      asesmenIncludeKunci,
      asesmenProporsiKognitif,
      asesmenTanggal,
      bankSoalMateri: Array.isArray(bankSoalMateri) ? [...bankSoalMateri] : Array(10).fill(""),
    };
  }

  function autoSaveCurrentProjectToLocal(overrideSupervisi = null, overrideTemplate = null, overrideTpList = null) {
    try {
      const sDocs = { ...EMPTY_DOCS(), ...(overrideSupervisi || supervisiDocs) };
      const tDocs = { ...EMPTY_DOCS(), ...(overrideTemplate || templateDocs) };
      const hasAnyContent =
        DOC_TABS.some((t) => Boolean(sDocs[t.id] || tDocs[t.id])) ||
        Boolean((cp || "").trim() || (manualTpInput || "").trim() || (mataPelajaran || "").trim());

      if (!hasAnyContent) return;

      const snapshot = buildProjectSnapshot(sDocs, tDocs, overrideTpList);
      setLocalProjects((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        const filtered = safePrev.filter((p) => p && p.id !== snapshot.id);
        return [snapshot, ...filtered].slice(0, 40);
      });
      setLastAutoSavedAt(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch {
      // Proteksi penyimpanan lokal
    }
  }

  function handleLoadLocalProject(proj) {
    if (!proj) return;
    autoSaveCurrentProjectToLocal();

    setCurrentProjectId(proj.id || `proj_${Date.now()}`);
    if (proj.namaSekolah !== undefined) setNamaSekolah(proj.namaSekolah);
    if (proj.kotaSekolah !== undefined) setKotaSekolah(proj.kotaSekolah);
    if (proj.namaGuru !== undefined) setNamaGuru(proj.namaGuru);
    if (proj.nipGuru !== undefined) setNipGuru(proj.nipGuru);
    if (proj.namaKepsek !== undefined) setNamaKepsek(proj.namaKepsek);
    if (proj.nipKepsek !== undefined) setNipKepsek(proj.nipKepsek);
    if (proj.tahunPelajaran) setTahunPelajaran(proj.tahunPelajaran);
    if (proj.fase) setFase(proj.fase);
    if (proj.kelas) setKelas(proj.kelas);
    if (proj.semester) setSemester(proj.semester);
    if (proj.promesScope) setPromesScope(proj.promesScope);
    if (proj.jpSemester1 !== undefined) setJpSemester1(proj.jpSemester1);
    if (proj.jpSemester2 !== undefined) setJpSemester2(proj.jpSemester2);
    if (proj.durasiPertemuan !== undefined) setDurasiPertemuan(proj.durasiPertemuan);
    if (proj.kaldikDaysPerWeek !== undefined) setKaldikDaysPerWeek(proj.kaldikDaysPerWeek);
    if (proj.kaldikJpPerWeek !== undefined) setKaldikJpPerWeek(proj.kaldikJpPerWeek);
    if (proj.kaldikCrossMonthMode) setKaldikCrossMonthMode(proj.kaldikCrossMonthMode);
    if (proj.kaldikRegionLabel !== undefined) setKaldikRegionLabel(proj.kaldikRegionLabel);
    if (Array.isArray(proj.kaldikEvents)) setKaldikEvents(proj.kaldikEvents);
    if (proj.asesmenJenis !== undefined) setAsesmenJenis(proj.asesmenJenis);
    if (proj.asesmenDurasi !== undefined) setAsesmenDurasi(proj.asesmenDurasi);
    if (proj.asesmenJumlahPG !== undefined) setAsesmenJumlahPG(proj.asesmenJumlahPG);
    if (proj.asesmenOpsiPG !== undefined) setAsesmenOpsiPG(proj.asesmenOpsiPG);
    if (proj.asesmenJumlahIsian !== undefined) setAsesmenJumlahIsian(proj.asesmenJumlahIsian);
    if (proj.asesmenJumlahUraian !== undefined) setAsesmenJumlahUraian(proj.asesmenJumlahUraian);
    if (proj.asesmenIncludeKunci !== undefined) setAsesmenIncludeKunci(proj.asesmenIncludeKunci);
    if (proj.asesmenProporsiKognitif !== undefined) setAsesmenProporsiKognitif(proj.asesmenProporsiKognitif);
    if (proj.asesmenTanggal !== undefined) setAsesmenTanggal(proj.asesmenTanggal);
    if (Array.isArray(proj.bankSoalMateri) && proj.bankSoalMateri.length > 0) {
      setBankSoalMateri(proj.bankSoalMateri);
    } else {
      setBankSoalMateri(Array(10).fill(""));
    }
    if (proj.kaldikAiConclusionHtml !== undefined) setKaldikAiConclusionHtml(proj.kaldikAiConclusionHtml);
    if (proj.mataPelajaran !== undefined) setMataPelajaran(proj.mataPelajaran);
    if (proj.cp !== undefined) setCp(proj.cp);
    if (proj.lingkupSem1_1 !== undefined) setLingkupSem1_1(proj.lingkupSem1_1);
    if (proj.lingkupSem1_2 !== undefined) setLingkupSem1_2(proj.lingkupSem1_2);
    setLingkupSem1_3(proj.lingkupSem1_3 !== undefined ? proj.lingkupSem1_3 : "");
    setLingkupSem1_4(proj.lingkupSem1_4 !== undefined ? proj.lingkupSem1_4 : "");
    setLingkupSem1_5(proj.lingkupSem1_5 !== undefined ? proj.lingkupSem1_5 : "");
    if (proj.lingkupSem2_1 !== undefined) setLingkupSem2_1(proj.lingkupSem2_1);
    if (proj.lingkupSem2_2 !== undefined) setLingkupSem2_2(proj.lingkupSem2_2);
    setLingkupSem2_3(proj.lingkupSem2_3 !== undefined ? proj.lingkupSem2_3 : "");
    setLingkupSem2_4(proj.lingkupSem2_4 !== undefined ? proj.lingkupSem2_4 : "");
    setLingkupSem2_5(proj.lingkupSem2_5 !== undefined ? proj.lingkupSem2_5 : "");
    if (proj.tpSebelumnya !== undefined) setTpSebelumnya(proj.tpSebelumnya);
    if (proj.manualTpInput !== undefined) setManualTpInput(proj.manualTpInput);
    if (proj.protaTpSem1Input !== undefined) setProtaTpSem1Input(proj.protaTpSem1Input);
    if (proj.protaTpSem2Input !== undefined) setProtaTpSem2Input(proj.protaTpSem2Input);
    if (proj.jumlahTp) setJumlahTp(String(proj.jumlahTp));
    if (Array.isArray(proj.selectedCognitiveLevels) && proj.selectedCognitiveLevels.length > 0) {
      setSelectedCognitiveLevels(proj.selectedCognitiveLevels);
    }
    if (Array.isArray(proj.selectedSdKkos)) setSelectedSdKkos(proj.selectedSdKkos);
    else setSelectedSdKkos([]);
    if (proj.customKko1 !== undefined) setCustomKko1(proj.customKko1);
    if (proj.customKko2 !== undefined) setCustomKko2(proj.customKko2);
    if (proj.customKko3 !== undefined) setCustomKko3(proj.customKko3);
    if (proj.customKko4 !== undefined) setCustomKko4(proj.customKko4);
    if (proj.customKko5 !== undefined) setCustomKko5(proj.customKko5);
    if (Array.isArray(proj.dimensiTerpilih)) setDimensiTerpilih(proj.dimensiTerpilih);
    if (proj.supervisiDocs) setSupervisiDocs({ ...EMPTY_DOCS(), ...proj.supervisiDocs });
    if (proj.templateDocs) setTemplateDocs({ ...EMPTY_DOCS(), ...proj.templateDocs });
    if (proj.activeDocModeByTab) {
      setActiveDocModeByTab((prev) => ({ ...prev, ...proj.activeDocModeByTab }));
    }
    if (Array.isArray(proj.tpList)) setTpList(proj.tpList);
    if (typeof proj.selectedTpIndex === "number") setSelectedTpIndex(proj.selectedTpIndex);
    if (proj.pendekatanKktp) setPendekatanKktp(proj.pendekatanKktp);
    if (proj.modelPembelajaran) setModelPembelajaran(proj.modelPembelajaran);
    if (proj.jumlahPertemuan) setJumlahPertemuan(proj.jumlahPertemuan);
    if (proj.lkpdType) setLkpdType(proj.lkpdType);
    if (proj.levelLkpd) setLevelLkpd(proj.levelLkpd);
    if (proj.modeGambar3d) setModeGambar3d(proj.modeGambar3d);

    setShowHistoryDrawer(false);
    notify("success", `Pekerjaan "${proj.title}" berhasil dibuka kembali!`);
  }

  function handleDeleteLocalProject(id) {
    if (!window.confirm("Hapus pekerjaan tersimpan ini dari daftar?")) return;
    setLocalProjects((prev) => prev.filter((p) => p.id !== id));
    notify("info", "Pekerjaan tersimpan telah dihapus.");
  }

  // PRIORITAS 3: Fungsi Simpan, Muat, dan Hapus Multi-Profil
  function buildProfilePayload(profileName) {
    return {
      id: `prof_${Date.now()}`,
      name: (profileName || "").trim() || `${namaSekolah || "Sekolah"} — ${namaGuru || "Guru"}`,
      updatedAt: new Date().toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      identitas: {
        namaSekolah,
        kotaSekolah,
        namaGuru,
        nipGuru,
        namaKepsek,
        nipKepsek,
        tahunPelajaran,
        fase,
        kelas,
        jpSemester1,
        jpSemester2,
        durasiPertemuan,
      },
      kopConfig,
      docFormatConfig,
      materiStyleConfig,
    };
  }

  function handleSaveAsProfile() {
    const label = (newProfileName || "").trim();
    const payload = buildProfilePayload(label);
    setProfiles((prev) => {
      const existsIdx = prev.findIndex((p) => p.name.toLowerCase() === payload.name.toLowerCase());
      if (existsIdx >= 0) {
        const updated = [...prev];
        updated[existsIdx] = { ...payload, id: prev[existsIdx].id };
        return updated;
      }
      return [payload, ...prev].slice(0, 15);
    });
    setActiveProfileId(payload.id);
    setNewProfileName("");
    notify("success", `Profil "${payload.name}" berhasil disimpan ke browser.`);
  }

  function handleApplyProfile(profile) {
    if (!profile) return;
    const id = profile.identitas || {};
    if (id.namaSekolah !== undefined) setNamaSekolah(id.namaSekolah);
    if (id.kotaSekolah !== undefined) setKotaSekolah(id.kotaSekolah);
    if (id.namaGuru !== undefined) setNamaGuru(id.namaGuru);
    if (id.nipGuru !== undefined) setNipGuru(id.nipGuru);
    if (id.namaKepsek !== undefined) setNamaKepsek(id.namaKepsek);
    if (id.nipKepsek !== undefined) setNipKepsek(id.nipKepsek);
    if (id.tahunPelajaran) setTahunPelajaran(id.tahunPelajaran);
    if (id.fase) setFase(id.fase);
    if (id.kelas) setKelas(id.kelas);
    if (id.jpSemester1) setJpSemester1(id.jpSemester1);
    if (id.jpSemester2) setJpSemester2(id.jpSemester2);
    if (id.durasiPertemuan) setDurasiPertemuan(id.durasiPertemuan);

    if (profile.kopConfig) setKopConfig(profile.kopConfig);
    if (profile.docFormatConfig) setDocFormatConfig(profile.docFormatConfig);
    if (profile.materiStyleConfig) setMateriStyleConfig(profile.materiStyleConfig);

    setActiveProfileId(profile.id);
    notify("success", `Profil "${profile.name}" aktif (Identitas + Kop + Format).`);
  }

  function handleDeleteProfile(id) {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) setActiveProfileId("default");
    notify("info", "Profil dihapus dari penyimpanan lokal.");
  }

  // PRIORITAS 4: Ekspor Cepat Konfigurasi & Materi Bank Soal ke JSON
  function handleExportBankSoalConfig() {
    const payload = {
      mataPelajaran,
      kelas,
      semester,
      asesmenJenis,
      asesmenDurasi,
      asesmenJumlahPG,
      asesmenOpsiPG,
      asesmenJumlahIsian,
      asesmenJumlahUraian,
      asesmenProporsiKognitif,
      bankSoalMateri,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BankSoal_${(mataPelajaran || "Mapel").replace(/[^a-zA-Z0-9_-]+/g, "_")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    notify("success", "Konfigurasi & materi Bank Soal berhasil diekspor ke JSON.");
  }

  useEffect(() => {
    safeLocalSet("siperangkat_dark_chrome", darkChrome ? "1" : "0");
    safeLocalSet("siperangkat_bento_open", bentoOpen ? "1" : "0");
  }, [darkChrome, bentoOpen]);

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_custom_badge", appBadge);
      safeLocalSet("siperangkat_custom_title", appTitle);
      safeLocalSet("siperangkat_custom_subtitle", appSubtitle);
    } catch {
      // Abaikan
    }
  }, [appBadge, appTitle, appSubtitle]);

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_arsip_tp_fase", JSON.stringify(arsipTpFase));
    } catch {
      // Abaikan
    }
  }, [arsipTpFase]);

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        fetchHistory(currentUser.uid);
      } else {
        setHistoryList([]);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      const savedDraft =
        safeLocalGet("siperangkat_v2_5_draft") ||
        safeLocalGet("siperangkat_v14_3_draft") ||
        safeLocalGet("siperangkat_v10_draft");
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.namaSekolah !== undefined) setNamaSekolah(parsed.namaSekolah);
        if (parsed.kotaSekolah !== undefined) setKotaSekolah(parsed.kotaSekolah);
        if (parsed.namaGuru !== undefined) setNamaGuru(parsed.namaGuru);
        if (parsed.nipGuru !== undefined) setNipGuru(parsed.nipGuru);
        if (parsed.namaKepsek !== undefined) setNamaKepsek(parsed.namaKepsek);
        if (parsed.nipKepsek !== undefined) setNipKepsek(parsed.nipKepsek);
        if (parsed.tahunPelajaran) setTahunPelajaran(parsed.tahunPelajaran);
        if (parsed.fase) setFase(parsed.fase);
        if (parsed.kelas) setKelas(parsed.kelas);
        if (parsed.semester) setSemester(parsed.semester);
        if (parsed.promesScope) {
          setPromesScope(parsed.promesScope);
        } else if (parsed.semester) {
          setPromesScope(
            isAnnualSemester(parsed.semester)
              ? "both"
              : parsed.semester === SEMESTER_GENAP
              ? "sem2"
              : "sem1"
          );
        }
        if (parsed.jpSemester1 !== undefined) setJpSemester1(parsed.jpSemester1);
        if (parsed.jpSemester2 !== undefined) setJpSemester2(parsed.jpSemester2);
        if (parsed.durasiPertemuan !== undefined) setDurasiPertemuan(parsed.durasiPertemuan);
        if (parsed.kaldikDaysPerWeek !== undefined) setKaldikDaysPerWeek(parsed.kaldikDaysPerWeek);
        if (parsed.kaldikJpPerWeek !== undefined) setKaldikJpPerWeek(parsed.kaldikJpPerWeek);
        if (parsed.kaldikCrossMonthMode) setKaldikCrossMonthMode(parsed.kaldikCrossMonthMode);
        if (parsed.kaldikRegionLabel !== undefined) setKaldikRegionLabel(parsed.kaldikRegionLabel);
        if (Array.isArray(parsed.kaldikEvents)) setKaldikEvents(parsed.kaldikEvents);
        if (parsed.kaldikAiConclusionHtml !== undefined) setKaldikAiConclusionHtml(parsed.kaldikAiConclusionHtml);
        if (parsed.mataPelajaran !== undefined) setMataPelajaran(parsed.mataPelajaran);
        if (parsed.cp !== undefined) setCp(parsed.cp);

        if (parsed.lingkupSem1_1 !== undefined) setLingkupSem1_1(parsed.lingkupSem1_1);
        else if (parsed.ruangLingkup1 !== undefined) setLingkupSem1_1(parsed.ruangLingkup1);

        if (parsed.lingkupSem1_2 !== undefined) setLingkupSem1_2(parsed.lingkupSem1_2);
        else if (parsed.ruangLingkup2 !== undefined) setLingkupSem1_2(parsed.ruangLingkup2);

        if (parsed.lingkupSem1_3 !== undefined) setLingkupSem1_3(parsed.lingkupSem1_3);
        if (parsed.lingkupSem1_4 !== undefined) setLingkupSem1_4(parsed.lingkupSem1_4);
        if (parsed.lingkupSem1_5 !== undefined) setLingkupSem1_5(parsed.lingkupSem1_5);

        if (parsed.lingkupSem2_1 !== undefined) setLingkupSem2_1(parsed.lingkupSem2_1);
        else if (parsed.ruangLingkup3 !== undefined) setLingkupSem2_1(parsed.ruangLingkup3);

        if (parsed.lingkupSem2_2 !== undefined) setLingkupSem2_2(parsed.lingkupSem2_2);
        else if (parsed.ruangLingkup4 !== undefined) setLingkupSem2_2(parsed.ruangLingkup4);

        if (parsed.lingkupSem2_3 !== undefined) setLingkupSem2_3(parsed.lingkupSem2_3);
        if (parsed.lingkupSem2_4 !== undefined) setLingkupSem2_4(parsed.lingkupSem2_4);
        if (parsed.lingkupSem2_5 !== undefined) setLingkupSem2_5(parsed.lingkupSem2_5);

        if (parsed.tpSebelumnya !== undefined) setTpSebelumnya(parsed.tpSebelumnya);
        if (parsed.manualTpInput !== undefined) setManualTpInput(parsed.manualTpInput);
        if (parsed.protaTpSem1Input !== undefined) setProtaTpSem1Input(parsed.protaTpSem1Input);
        if (parsed.protaTpSem2Input !== undefined) setProtaTpSem2Input(parsed.protaTpSem2Input);
        if (parsed.jumlahTp) {
          setJumlahTp(
            JUMLAH_TP_OPTIONS.includes(String(parsed.jumlahTp)) ? String(parsed.jumlahTp) : "4"
          );
        }
        if (Array.isArray(parsed.selectedCognitiveLevels) && parsed.selectedCognitiveLevels.length > 0) {
          setSelectedCognitiveLevels(parsed.selectedCognitiveLevels);
        }
        if (Array.isArray(parsed.selectedSdKkos)) setSelectedSdKkos(parsed.selectedSdKkos);
        if (parsed.customKko1 !== undefined) setCustomKko1(parsed.customKko1);
        if (parsed.customKko2 !== undefined) setCustomKko2(parsed.customKko2);
        if (parsed.customKko3 !== undefined) setCustomKko3(parsed.customKko3);
        if (parsed.customKko4 !== undefined) setCustomKko4(parsed.customKko4);
        if (parsed.customKko5 !== undefined) setCustomKko5(parsed.customKko5);
        if (Array.isArray(parsed.dimensiTerpilih)) setDimensiTerpilih(parsed.dimensiTerpilih);
        if (parsed.supervisiDocs) setSupervisiDocs({ ...EMPTY_DOCS(), ...parsed.supervisiDocs });
        if (parsed.templateDocs) setTemplateDocs({ ...EMPTY_DOCS(), ...parsed.templateDocs });
        if (parsed.activeDocModeByTab) {
          setActiveDocModeByTab((prev) => ({ ...prev, ...parsed.activeDocModeByTab }));
        }
        if (parsed.schoolTemplates) {
          setSchoolTemplates({ ...EMPTY_TEMPLATES(), ...parsed.schoolTemplates });
        }
        if (parsed.templateFileNames) {
          setTemplateFileNames({ ...EMPTY_TEMPLATES(), ...parsed.templateFileNames });
        }
        if (parsed.asesmenJenis !== undefined) setAsesmenJenis(parsed.asesmenJenis);
        if (parsed.asesmenDurasi !== undefined) setAsesmenDurasi(parsed.asesmenDurasi);
        if (parsed.asesmenJumlahPG !== undefined) setAsesmenJumlahPG(parsed.asesmenJumlahPG);
        if (parsed.asesmenOpsiPG !== undefined) setAsesmenOpsiPG(parsed.asesmenOpsiPG);
        if (parsed.asesmenJumlahIsian !== undefined) setAsesmenJumlahIsian(parsed.asesmenJumlahIsian);
        if (parsed.asesmenJumlahUraian !== undefined) setAsesmenJumlahUraian(parsed.asesmenJumlahUraian);
        if (parsed.asesmenIncludeKunci !== undefined) setAsesmenIncludeKunci(parsed.asesmenIncludeKunci);
        if (parsed.asesmenProporsiKognitif !== undefined) setAsesmenProporsiKognitif(parsed.asesmenProporsiKognitif);
        if (parsed.asesmenTanggal !== undefined) setAsesmenTanggal(parsed.asesmenTanggal);
        if (Array.isArray(parsed.bankSoalMateri) && parsed.bankSoalMateri.length > 0) {
          setBankSoalMateri(parsed.bankSoalMateri);
        }

        const restoredSem = parsed.semester || SEMESTER_GANJIL;
        const restoredSupervisiTp = parsed.supervisiDocs?.tp || "";
        const restoredTemplateTp = parsed.templateDocs?.tp || "";
        const reExtracted =
          extractTpListFromHtml(restoredSupervisiTp, restoredSem).length > 0
            ? extractTpListFromHtml(restoredSupervisiTp, restoredSem)
            : extractTpListFromHtml(restoredTemplateTp, restoredSem);

        if (reExtracted.length > 0) {
          setTpList(reExtracted.map((item) => toDirectKkoSentence(item)));
        } else if (Array.isArray(parsed.tpList)) {
          setTpList(
            parsed.tpList
              .filter((item) => isValidTpText(item))
              .map((item) => toDirectKkoSentence(item))
          );
        }

        if (typeof parsed.selectedTpIndex === "number") setSelectedTpIndex(parsed.selectedTpIndex);
        if (parsed.pendekatanKktp) setPendekatanKktp(parsed.pendekatanKktp);
        if (parsed.modelPembelajaran) setModelPembelajaran(parsed.modelPembelajaran);
        if (parsed.jumlahPertemuan) {
          setJumlahPertemuan(
            JUMLAH_PERTEMUAN_OPTIONS.includes(parsed.jumlahPertemuan)
              ? parsed.jumlahPertemuan
              : "2 Pertemuan"
          );
        }
        if (parsed.lkpdType) setLkpdType(parsed.lkpdType);
        if (parsed.levelLkpd) setLevelLkpd(parsed.levelLkpd);
        if (parsed.modeGambar3d) setModeGambar3d(parsed.modeGambar3d);
      }
    } catch {
      // Abaikan error storage
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const lightweightSupervisi = {
        ...supervisiDocs,
        lkpd: stripHeavyBase64ForStorage(supervisiDocs.lkpd),
      };
      const lightweightTemplate = {
        ...templateDocs,
        lkpd: stripHeavyBase64ForStorage(templateDocs.lkpd),
      };

      safeLocalSet(
        "siperangkat_v2_5_draft",
        JSON.stringify({
          namaSekolah,
          kotaSekolah,
          namaGuru,
          nipGuru,
          namaKepsek,
          nipKepsek,
          tahunPelajaran,
          fase,
          kelas,
          semester,
          promesScope,
          jpSemester1,
          jpSemester2,
          durasiPertemuan,
          kaldikDaysPerWeek,
          kaldikJpPerWeek,
          kaldikCrossMonthMode,
          kaldikRegionLabel,
          kaldikEvents,
          kaldikAiConclusionHtml,
          mataPelajaran,
          cp,
          lingkupSem1_1,
          lingkupSem1_2,
          lingkupSem1_3,
          lingkupSem1_4,
          lingkupSem1_5,
          lingkupSem2_1,
          lingkupSem2_2,
          lingkupSem2_3,
          lingkupSem2_4,
          lingkupSem2_5,
          tpSebelumnya,
          manualTpInput,
          protaTpSem1Input,
          protaTpSem2Input,
          jumlahTp,
          selectedCognitiveLevels,
          selectedSdKkos,
          customKko1,
          customKko2,
          customKko3,
          customKko4,
          customKko5,
          dimensiTerpilih,
          supervisiDocs: lightweightSupervisi,
          templateDocs: lightweightTemplate,
          activeDocModeByTab,
          schoolTemplates,
          templateFileNames,
          tpList,
          selectedTpIndex: safeSelectedTpIndex,
          pendekatanKktp,
          modelPembelajaran,
          jumlahPertemuan,
          lkpdType,
          levelLkpd,
          modeGambar3d,
          asesmenJenis,
          asesmenDurasi,
          asesmenJumlahPG,
          asesmenOpsiPG,
          asesmenJumlahIsian,
          asesmenJumlahUraian,
          asesmenIncludeKunci,
          asesmenProporsiKognitif,
          asesmenTanggal,
          bankSoalMateri: Array.isArray(bankSoalMateri) ? [...bankSoalMateri] : Array(10).fill(""),
        })
      );
      } catch {
        // Abaikan bila quota penuh
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [
    namaSekolah,
    kotaSekolah,
    namaGuru,
    nipGuru,
    namaKepsek,
    nipKepsek,
    tahunPelajaran,
    fase,
    kelas,
    semester,
    promesScope,
    jpSemester1,
    jpSemester2,
    durasiPertemuan,
    kaldikDaysPerWeek,
    kaldikJpPerWeek,
    kaldikCrossMonthMode,
    kaldikRegionLabel,
    kaldikEvents,
    kaldikAiConclusionHtml,
    mataPelajaran,
    cp,
    lingkupSem1_1,
    lingkupSem1_2,
    lingkupSem1_3,
    lingkupSem1_4,
    lingkupSem1_5,
    lingkupSem2_1,
    lingkupSem2_2,
    lingkupSem2_3,
    lingkupSem2_4,
    lingkupSem2_5,
    tpSebelumnya,
    manualTpInput,
    protaTpSem1Input,
    protaTpSem2Input,
    jumlahTp,
    selectedCognitiveLevels,
    selectedSdKkos,
    customKko1,
    customKko2,
    customKko3,
    customKko4,
    customKko5,
    dimensiTerpilih,
    supervisiDocs,
    templateDocs,
    activeDocModeByTab,
    schoolTemplates,
    templateFileNames,
    tpList,
    safeSelectedTpIndex,
    pendekatanKktp,
    modelPembelajaran,
    jumlahPertemuan,
    lkpdType,
    levelLkpd,
    modeGambar3d,
    asesmenJenis,
    asesmenDurasi,
    asesmenJumlahPG,
    asesmenOpsiPG,
    asesmenJumlahIsian,
    asesmenJumlahUraian,
    asesmenIncludeKunci,
    asesmenProporsiKognitif,
    asesmenTanggal,
    bankSoalMateri,
  ]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (currentDocHtml || "")) {
      editorRef.current.innerHTML = currentDocHtml || "";
    }
  }, [activeTab, currentDocMode, currentDocHtml]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && showSetupModal) {
        setShowSetupModal(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSetupModal]);



  async function handleLoginGoogle() {
    if (!hasFirebaseConfig || !auth || !googleProvider) {
      notify("error", "Konfigurasi Firebase belum aktif di lingkungan aplikasi ini.");
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
      notify("success", "Berhasil masuk dengan akun Google.");
    } catch (err) {
      notify("error", `Gagal login Google: ${err.message}`);
    }
  }

  async function handleLogout() {
    if (!auth) return;
    try {
      await signOut(auth);
      notify("success", "Anda telah keluar dari akun.");
    } catch (err) {
      notify("error", `Gagal keluar: ${err.message}`);
    }
  }

  function handleSaveApiKeys(e) {
    e.preventDefault();
    safeLocalSet("ai_order", aiOrder);
    safeLocalSet("gemini_api_key", geminiKey.trim());
    safeLocalSet("grok_api_key", grokKey.trim());
    setTestingKeyStatus(null);
    setShowKeyModal(false);
    notify("success", "Pengaturan API Key AI berhasil disimpan.");
  }

  async function handleTestApiConnection() {
    setTestingKeyStatus({ type: "loading", text: "Menguji koneksi ke mesin AI..." });
    try {
      const res = await callAIWithFallback(
        "Balas hanya dengan satu kalimat singkat: Koneksi API AI berhasil.",
        { aiOrder, geminiKey, grokKey }
      );
      setTestingKeyStatus({
        type: "success",
        text: `Berhasil terhubung ke ${res.providerName}!`,
      });
    } catch (err) {
      setTestingKeyStatus({
        type: "error",
        text: `Koneksi gagal: ${err.message}`,
      });
    }
  }

  function handleExportProjectJson() {
    try {
      const snapshot = buildProjectSnapshot(supervisiDocs, templateDocs, tpList);
      const payload = {
        app: "SiPerangkat AI",
        exportVersion: 1,
        exportedAt: new Date().toISOString(),
        project: snapshot,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeMapel = (mataPelajaran || "Perangkat").replace(/[^a-zA-Z0-9_-]+/g, "_");
      const safeKelas = (kelas || "Kelas").replace(/[^a-zA-Z0-9_-]+/g, "_");
      const safeThn = (tahunPelajaran || "TP").replace(/[^a-zA-Z0-9_-]+/g, "-");
      a.download = `SiPerangkat_${safeMapel}_${safeKelas}_${safeThn}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify("success", "Seluruh data perangkat berhasil diekspor ke file .json.");
    } catch (err) {
      notify("error", `Gagal mengekspor JSON: ${err.message}`);
    }
  }

  async function handleImportProjectJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const proj = parsed && parsed.project ? parsed.project : parsed;
      if (!proj || typeof proj !== "object") {
        throw new Error("Format file JSON tidak dikenali.");
      }
      handleLoadLocalProject(proj);
      notify("success", `Data perangkat dari "${file.name}" berhasil diimpor.`);
    } catch (err) {
      notify("error", `Gagal mengimpor file JSON: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  }

  function handleResetWorkspace() {
    const confirmed = window.confirm(
      "Simpan otomatis pekerjaan saat ini ke daftar Tersimpan, lalu buka lembar kerja baru untuk mata pelajaran berikutnya? (Pekerjaan lama tetap bisa dibuka lagi kapan saja melalui menu Tersimpan)"
    );
    if (!confirmed) return;
    autoSaveCurrentProjectToLocal();
    setCurrentProjectId(`proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    setMataPelajaran("");
    setCp("");
    setLingkupSem1_1("");
    setLingkupSem1_2("");
    setLingkupSem1_3("");
    setLingkupSem1_4("");
    setLingkupSem1_5("");
    setLingkupSem2_1("");
    setLingkupSem2_2("");
    setLingkupSem2_3("");
    setLingkupSem2_4("");
    setLingkupSem2_5("");
    setTpSebelumnya("");
    setManualTpInput("");
    setProtaTpSem1Input("");
    setProtaTpSem2Input("");
    setSelectedCognitiveLevels(["C1", "C2", "C3", "C4", "C5", "C6"]);
    setSelectedSdKkos([]);
    setCustomKko1("");
    setCustomKko2("");
    setCustomKko3("");
    setCustomKko4("");
    setCustomKko5("");
    setTpList([]);
    setSelectedTpIndex(0);
    setSupervisiDocs(EMPTY_DOCS());
    setTemplateDocs(EMPTY_DOCS());
    setKaldikAiConclusionHtml("");
    setAsesmenJenis("Sumatif Tengah Semester (STS)");
    setAsesmenDurasi("90 Menit");
    setAsesmenJumlahPG(15);
    setAsesmenOpsiPG(4);
    setAsesmenJumlahIsian(5);
    setAsesmenJumlahUraian(5);
    setAsesmenIncludeKunci(true);
    setAsesmenProporsiKognitif("30% LOTS / 40% MOTS / 30% HOTS");
    setAsesmenTanggal("");
    setBankSoalMateri(Array(10).fill(""));
    kaldikManualDirtyRef.current = false;
    setActiveTab("kaldik");
    setFeedbackRevisi("");
    // Pertahankan Kaldik Global saat memulai mata pelajaran / proyek baru
    const globalKaldik = loadGlobalKaldik();
    if (globalKaldik) {
      if (globalKaldik.tahunPelajaran) setTahunPelajaran(globalKaldik.tahunPelajaran);
      if (globalKaldik.kaldikDaysPerWeek) {
        setKaldikDaysPerWeek(Number(globalKaldik.kaldikDaysPerWeek) === 6 ? 6 : 5);
      }
      if (["majority", "monday", "per_month"].includes(globalKaldik.kaldikCrossMonthMode)) {
        setKaldikCrossMonthMode(globalKaldik.kaldikCrossMonthMode);
      }
      if (globalKaldik.kaldikRegionLabel !== undefined) {
        setKaldikRegionLabel(globalKaldik.kaldikRegionLabel);
      }
      if (Array.isArray(globalKaldik.kaldikEvents)) {
        setKaldikEvents(globalKaldik.kaldikEvents);
      }
    }
    setShowSetupModal(true);
    notify(
      "success",
      "Pekerjaan sebelumnya sudah otomatis diamankan di menu 'Tersimpan', dan lembar kerja baru siap digunakan!"
    );
  }

  function handleSaveCurrentTpToArchive() {
    const currentEntries = getResolvedTpEntries();
    if (currentEntries.length === 0) {
      notify("error", "Belum ada daftar TP aktif untuk disimpan ke Arsip TP Fase.");
      return;
    }
    const existingTexts = new Set(arsipTpFase.map((item) => item.text.toLowerCase()));
    const newEntries = currentEntries
      .map((entry) => ({
        text: toDirectKkoSentence(entry.text),
        sem: entry.semester || normalizeSingleSemester(semester, SEMESTER_GANJIL),
      }))
      .filter((item) => item.text && !existingTexts.has(item.text.toLowerCase()))
      .map((item, idx) => ({
        id: `${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        text: item.text,
        label: `${kelas} • ${item.sem}${mataPelajaran ? ` (${mataPelajaran})` : ""}`,
      }));

    if (newEntries.length === 0) {
      notify("info", "Seluruh TP aktif tersebut sudah ada di dalam Arsip TP Fase.");
      return;
    }

    setArsipTpFase((prev) => [...prev, ...newEntries]);
    notify(
      "success",
      `${newEntries.length} butir TP disimpan ke Arsip TP Fase dan otomatis menjadi filter anti-pengulangan untuk kelas/semester berikutnya!`
    );
  }

  function handleRemoveArchiveItem(id) {
    setArsipTpFase((prev) => prev.filter((item) => item.id !== id));
  }

  function handleClearArchive() {
    if (!window.confirm("Kosongkan seluruh daftar Arsip TP Fase?")) return;
    setArsipTpFase([]);
    notify("info", "Arsip TP Fase telah dikosongkan.");
  }

  function handleApplyManualTp() {
    const parsedEntries = parseManualTpEntries(manualTpInput, semester);
    if (parsedEntries.length === 0) {
      notify("error", "Tuliskan minimal satu baris Tujuan Pembelajaran (TP) pada kotak TP Manual.");
      return;
    }

    const annual = isAnnualSemester(semester);
    const kkoDirectList = parsedEntries.map((item) => item.text);
    setTpList(kkoDirectList);
    setSelectedTpIndex(0);

    const dimensiLabel = escapeHtml(
      dimensiTerpilih.length > 0
        ? dimensiTerpilih.join(", ")
        : "Penalaran Kritis, Kolaborasi, Komunikasi"
    );
    const sekolahSafe = escapeHtml(namaSekolah.trim() || "Satuan Pendidikan");
    const tahunSafe = escapeHtml(tahunPelajaran || "2026/2027");
    const sigYear = escapeHtml(getSignatureYearLabel(tahunPelajaran));
    const mapelSafe = escapeHtml(mataPelajaran.trim() || "-");
    const faseSafe = escapeHtml(fase);
    const kelasSafe = escapeHtml(kelas);
    const semesterIdentitasSafe = escapeHtml(
      annual ? `${SEMESTER_GANJIL} & ${SEMESTER_GENAP}` : semester
    );
    const alokasiSafe = escapeHtml(getActiveAlokasiDisplay());
    const kotaSafe = escapeHtml(kotaSekolah.trim() || "....................");

    const sem1LingkupDefault = escapeHtml(
      [lingkupSem1_1, lingkupSem1_2, lingkupSem1_3, lingkupSem1_4, lingkupSem1_5].filter(Boolean).join("; ") ||
        mataPelajaran.trim() ||
        "Ruang Lingkup Semester 1"
    );
    const sem2LingkupDefault = escapeHtml(
      [lingkupSem2_1, lingkupSem2_2, lingkupSem2_3, lingkupSem2_4, lingkupSem2_5].filter(Boolean).join("; ") ||
        sem1LingkupDefault
    );

    const kepsekName = escapeHtml(
      namaKepsek.trim() || "......................................................"
    );
    const kepsekNip = nipKepsek.trim()
      ? `NIP/NUPTK. ${escapeHtml(nipKepsek.trim())}`
      : "NIP/NUPTK. ........................................";
    const guruName = escapeHtml(
      namaGuru.trim() || "......................................................"
    );
    const guruNip = nipGuru.trim()
      ? `NIP/NUPTK. ${escapeHtml(nipGuru.trim())}`
      : "NIP/NUPTK. ........................................";

    const sem1Count = parsedEntries.filter((e) => e.semester === SEMESTER_GANJIL).length;
    const sem2Count = parsedEntries.filter((e) => e.semester === SEMESTER_GENAP).length;

    const rowsHtml = parsedEntries
      .map((entry, i) => {
        const rowLingkup =
          entry.semester === SEMESTER_GENAP ? sem2LingkupDefault : sem1LingkupDefault;
        return `
        <tr>
          ${annual ? `<td><strong>${escapeHtml(entry.semester)}</strong></td>` : ""}
          <td><strong>TP.${i + 1}</strong></td>
          <td>${rowLingkup}</td>
          <td>Sesuai Rumusan TP</td>
          <td>${escapeHtml(entry.fullText)}</td>
          <td>${escapeHtml(entry.text)}</td>
          <td>${dimensiLabel}</td>
        </tr>`;
      })
      .join("");

    const summaryNoteHtml = annual
      ? `<p style="background:#eef2ff;border:1px solid #c7d2fe;padding:6px 10px;border-radius:6px;font-weight:bold;margin-top:6px;">Rekapitulasi Distribusi Tahunan: ${sem1Count} Butir TP (${SEMESTER_GANJIL} — ${escapeHtml(jpSemester1)}) + ${sem2Count} Butir TP (${SEMESTER_GENAP} — ${escapeHtml(jpSemester2)}) = Total ${parsedEntries.length} Butir TP</p>`
      : "";

    const manualTpDocHtml = `
      <h2>DAFTAR TUJUAN PEMBELAJARAN (TP) MANUAL${annual ? " — PROGRAM TAHUNAN (2 SEMESTER)" : ""}<small>Tahun Pelajaran ${tahunSafe} — ${sekolahSafe}</small></h2>
      <table>
        <tbody>
          <tr>
            <th style="width:28%">Kode Dokumen</th>
            <td style="width:72%">TP-${escapeHtml(kelas.replace(/\s+/g, ""))}-${tahunSafe}</td>
          </tr>
          <tr>
            <th>Penyusun &amp; NIP</th>
            <td>${guruName} (${guruNip})</td>
          </tr>
          <tr>
            <th>Satuan Pendidikan</th>
            <td>${sekolahSafe}</td>
          </tr>
          <tr>
            <th>Tahun Pelajaran</th>
            <td>${tahunSafe}</td>
          </tr>
          <tr>
            <th>Mata Pelajaran</th>
            <td>${mapelSafe}</td>
          </tr>
          <tr>
            <th>Fase / Kelas / Semester</th>
            <td>${faseSafe} / ${kelasSafe} / ${semesterIdentitasSafe}</td>
          </tr>
          <tr>
            <th>Alokasi Waktu</th>
            <td>${alokasiSafe}</td>
          </tr>
          <tr>
            <th>Dimensi Profil Lulusan</th>
            <td>${dimensiLabel}</td>
          </tr>
        </tbody>
      </table>
      <h3>Matriks Tujuan Pembelajaran (TP) Input Manual Guru</h3>
      <table>
        <thead>
          <tr>
            ${annual ? `<th style="width:13%">Semester</th>` : ""}
            <th style="width:8%">Kode TP</th>
            <th style="width:${annual ? "13%" : "15%"}">Lingkup Materi</th>
            <th style="width:${annual ? "12%" : "13%"}">Kompetensi (KKO)</th>
            <th style="width:${annual ? "20%" : "23%"}">Rumusan TP Lengkap</th>
            <th style="width:${annual ? "20%" : "25%"}">TP Ringkas (Dimulai Langsung KKO)</th>
            <th style="width:${annual ? "14%" : "16%"}">Dimensi Profil Lulusan</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>${summaryNoteHtml}
      <table style="margin-top:20px;">
        <tbody>
          <tr>
            <td style="width:50%;border:none;">Mengetahui,<br/>Kepala ${sekolahSafe}<br/><br/><br/><br/><strong><u>${kepsekName}</u></strong><br/>${kepsekNip}</td>
            <td style="width:50%;border:none;">${kotaSafe}, .................... ${sigYear}<br/>Guru Mata Pelajaran<br/><br/><br/><br/><strong><u>${guruName}</u></strong><br/>${guruNip}</td>
          </tr>
        </tbody>
      </table>
    `.trim();

    const nextSupervisi = { ...supervisiDocs, tp: manualTpDocHtml };
    setSupervisiDocs(nextSupervisi);
    setActiveDocModeByTab((prev) => ({ ...prev, tp: "supervisi" }));
    setShowSetupModal(false);
    autoSaveCurrentProjectToLocal(nextSupervisi, templateDocs, kkoDirectList);
    notify(
      "success",
      annual
        ? `${parsedEntries.length} butir TP manual otomatis dibagi (${sem1Count} TP Semester 1 + ${sem2Count} TP Semester 2) & tersimpan!`
        : `${parsedEntries.length} butir TP manual berhasil diterapkan & otomatis tersimpan!`
    );
  }

  function toggleDimensi(dim) {
    setDimensiTerpilih((prev) =>
      prev.includes(dim) ? prev.filter((item) => item !== dim) : [...prev, dim]
    );
  }

  function toggleCognitiveLevel(levelCode) {
    setSelectedCognitiveLevels((prev) => {
      const exists = prev.includes(levelCode);
      if (exists && prev.length === 1) {
        return prev;
      }
      const next = exists ? prev.filter((c) => c !== levelCode) : [...prev, levelCode];
      const order = ["C1", "C2", "C3", "C4", "C5", "C6"];
      return order.filter((c) => next.includes(c));
    });
  }

  function applyCognitivePreset(levelsArray) {
    setSelectedCognitiveLevels([...levelsArray]);
  }

  function toggleSdKko(kkoWord) {
    setSelectedSdKkos((prev) =>
      prev.includes(kkoWord) ? prev.filter((item) => item !== kkoWord) : [...prev, kkoWord]
    );
  }

  function setModeForCurrentTab(mode) {
    setActiveDocModeByTab((prev) => ({ ...prev, [activeTab]: mode }));
  }

  async function handleTemplateFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      notify("info", `Membaca file templat baku "${file.name}"...`);
      const extractedText = await extractTextFromUploadedFile(file);
      if (!extractedText) {
        notify("error", "Isi file templat kosong atau tidak terbaca.");
        return;
      }
      setSchoolTemplates((prev) => ({ ...prev, [activeTab]: extractedText }));
      setTemplateFileNames((prev) => ({ ...prev, [activeTab]: file.name }));
      notify(
        "success",
        `Templat baku untuk ${activeTab.toUpperCase()} (${file.name}) berhasil disimpan.`
      );
    } catch (err) {
      notify("error", `Gagal membaca file templat: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  }

  function handleClearCurrentTemplate() {
    setSchoolTemplates((prev) => ({ ...prev, [activeTab]: "" }));
    setTemplateFileNames((prev) => ({ ...prev, [activeTab]: "" }));
    notify("info", `Templat baku ${activeTab.toUpperCase()} dihapus.`);
  }

  function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("error", "Ukuran file logo maksimal 2 MB agar ringan disimpan.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setSchoolLogoDataUrl(dataUrl);
      safeLocalSet("siperangkat_school_logo", dataUrl);
      notify("success", "Logo sekolah berhasil diunggah untuk sampul A4.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handlePrintCoverA4() {
    const win = window.open("", "_blank");
    if (!win) {
      notify("error", "Izinkan pop-up browser untuk mencetak Cover A4.");
      return;
    }

    const safeTopHeader = escapeHtml(coverTopHeader || "");
    const safeMainTitle = escapeHtml(coverMainTitle || "PERANGKAT PEMBELAJARAN");
    const safeSubList = escapeHtml(coverSubList || "");
    const safeSekolah = escapeHtml(namaSekolah || "SATUAN PENDIDIKAN");
    const safeKota = escapeHtml(kotaSekolah || "KABUPATEN / KOTA");
    const safeMapel = escapeHtml(mataPelajaran || "Mata Pelajaran");
    const safeFase = escapeHtml(fase);
    const safeKelas = escapeHtml(kelas);
    const safeSemester = escapeHtml(semester);
    const safeTahun = escapeHtml(tahunPelajaran || "2026/2027");
    const safeGuru = escapeHtml(namaGuru || "........................................");
    const safeNip = escapeHtml(nipGuru || "........................................");

    const logoMarkup = schoolLogoDataUrl
      ? `<img src="${schoolLogoDataUrl}" alt="Logo Sekolah" style="max-height:135px;max-width:135px;object-fit:contain;margin:0 auto;display:block;" />`
      : `<div style="width:120px;height:120px;border:2px dashed #94a3b8;border-radius:16px;margin:0 auto;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:11pt;font-weight:bold;">LOGO SEKOLAH</div>`;

    win.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Cover Perangkat Pembelajaran A4 — ${safeMapel}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    font-family: "Times New Roman", Georgia, serif;
    color: #0f172a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .a4-sheet {
    width: 210mm;
    height: 297mm;
    padding: 16mm;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .outer-frame {
    width: 100%;
    height: 100%;
    border: 4px double #1e3a8a;
    border-radius: 12px;
    padding: 14mm 14mm 12mm 14mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: center;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 28%, #ffffff 78%, #f1f5f9 100%);
  }
  .top-org {
    font-size: 12pt;
    font-weight: bold;
    letter-spacing: 1px;
    color: #1e3a8a;
    text-transform: uppercase;
    border-bottom: 2px solid #cbd5e1;
    padding-bottom: 8px;
  }
  .cover-title {
    font-size: 21pt;
    font-weight: bold;
    line-height: 1.28;
    color: #0f172a;
    text-transform: uppercase;
    margin: 10px 0 8px 0;
  }
  .cover-sub {
    font-size: 10.5pt;
    line-height: 1.45;
    color: #334155;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 8px;
    padding: 8px 12px;
  }
  .meta-box {
    width: 88%;
    margin: 0 auto;
    border-collapse: collapse;
    text-align: left;
    font-size: 12pt;
  }
  .meta-box td {
    padding: 7px 10px;
    border-bottom: 1px solid #cbd5e1;
  }
  .meta-box td.lbl {
    width: 38%;
    font-weight: bold;
    color: #1e3a8a;
  }
  .author-box {
    background: #f8fafc;
    border: 1.5px solid #94a3b8;
    border-radius: 10px;
    padding: 12px 16px;
    width: 82%;
    margin: 0 auto;
  }
  .footer-school {
    border-top: 3px solid #1e3a8a;
    padding-top: 10px;
  }
  .school-name {
    font-size: 15pt;
    font-weight: bold;
    text-transform: uppercase;
    color: #1e3a8a;
  }
  .year-label {
    font-size: 12.5pt;
    font-weight: bold;
    margin-top: 4px;
    color: #0f172a;
  }
</style>
</head>
<body>
  <div class="a4-sheet">
    <div class="outer-frame">
      <div>
        <div class="top-org">${safeTopHeader}</div>
        <div class="cover-title">${safeMainTitle}</div>
        <div class="cover-sub">${safeSubList}</div>
      </div>

      <div style="margin: 8px 0;">
        ${logoMarkup}
      </div>

      <table class="meta-box">
        <tr><td class="lbl">Mata Pelajaran</td><td>: <strong>${safeMapel}</strong></td></tr>
        <tr><td class="lbl">Fase / Kelas</td><td>: ${safeFase} / ${safeKelas}</td></tr>
        <tr><td class="lbl">Semester</td><td>: ${safeSemester}</td></tr>
        <tr><td class="lbl">Alokasi Waktu</td><td>: Sem 1 (${escapeHtml(jpSemester1 || DEFAULT_JP_SEM_1)}) • Sem 2 (${escapeHtml(jpSemester2 || DEFAULT_JP_SEM_2)})</td></tr>
      </table>

      <div class="author-box">
        <div style="font-size:10.5pt;color:#475569;margin-bottom:4px;">Disusun Oleh:</div>
        <div style="font-size:13pt;font-weight:bold;text-decoration:underline;">${safeGuru}</div>
        <div style="font-size:11pt;margin-top:2px;">NIP/NUPTK. ${safeNip}</div>
      </div>

      <div class="footer-school">
        <div class="school-name">${safeSekolah}</div>
        <div style="font-size:11pt;color:#334155;margin-top:2px;">${safeKota}</div>
        <div class="year-label">TAHUN PELAJARAN ${safeTahun}</div>
      </div>
    </div>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`);
    win.document.close();
  }

  function handleEditorBlur() {
    if (!editorRef.current) return;
    const editedHtml = editorRef.current.innerHTML;
    if (currentDocMode === "template") {
      const updated = { ...templateDocs, [activeTab]: editedHtml };
      setTemplateDocs(updated);
      let nextTps = tpList;
      if (activeTab === "tp") {
        const parsed = extractTpListFromHtml(editedHtml, semester);
        if (parsed.length > 0) {
          nextTps = parsed;
          setTpList(parsed);
          setSelectedTpIndex((idx) => (idx < parsed.length ? idx : 0));
        }
      }
      autoSaveCurrentProjectToLocal(supervisiDocs, updated, nextTps);
    } else {
      if (activeTab === "kaldik" && editedHtml !== supervisiDocs.kaldik) {
        kaldikManualDirtyRef.current = true;
      }
      const updated = { ...supervisiDocs, [activeTab]: editedHtml };
      setSupervisiDocs(updated);
      let nextTps = tpList;
      if (activeTab === "tp") {
        const parsed = extractTpListFromHtml(editedHtml, semester);
        if (parsed.length > 0) {
          nextTps = parsed;
          setTpList(parsed);
          setSelectedTpIndex((idx) => (idx < parsed.length ? idx : 0));
        }
      }
      autoSaveCurrentProjectToLocal(updated, templateDocs, nextTps);
    }
  }

  function getResolvedTpEntries() {
    if (Array.isArray(activeTpEntries) && activeTpEntries.length > 0) {
      return activeTpEntries;
    }
    const activeTpHtml =
      activeDocModeByTab.tp === "template"
        ? templateDocs.tp || supervisiDocs.tp
        : supervisiDocs.tp || templateDocs.tp;
    const fromHtml = extractTpEntriesFromHtml(activeTpHtml, semester);
    if (fromHtml.length > 0) return fromHtml;
    if (Array.isArray(tpList) && tpList.length > 0) {
      const valid = tpList.filter((t) => isValidTpText(t));
      const half = Math.ceil(valid.length / 2);
      return valid.map((t, idx) => ({
        code: `TP.${idx + 1}`,
        semester: isAnnualSemester(semester)
          ? idx < half
            ? SEMESTER_GANJIL
            : SEMESTER_GENAP
          : normalizeSingleSemester(semester, SEMESTER_GANJIL),
        fullText: t,
        text: toDirectKkoSentence(t),
      }));
    }
    return parseManualTpEntries(manualTpInput, semester);
  }

  function formatTpEntriesForPrompt(entries) {
    if (!entries || entries.length === 0) return "";
    return entries
      .map(
        (item, idx) =>
          `  ${item.code || `TP.${idx + 1}`} [${item.semester || SEMESTER_GANJIL}]: ${toDirectKkoSentence(item.text)}`
      )
      .join("\n");
  }

  function buildCommonContext(forTabId = activeTab) {
    const lingkupSem1List = [lingkupSem1_1, lingkupSem1_2, lingkupSem1_3, lingkupSem1_4, lingkupSem1_5].map((s) => s.trim()).filter(Boolean);
    const lingkupSem2List = [lingkupSem2_1, lingkupSem2_2, lingkupSem2_3, lingkupSem2_4, lingkupSem2_5].map((s) => s.trim()).filter(Boolean);

    const dimensiLabel =
      dimensiTerpilih.length > 0
        ? dimensiTerpilih.join(", ")
        : "Penalaran Kritis, Kolaborasi, Komunikasi";

    const nipGuruText = nipGuru.trim()
      ? `NIP/NUPTK. ${nipGuru.trim()}`
      : "NIP/NUPTK. ........................................";
    const kepsekNamaText =
      namaKepsek.trim() || "......................................................";
    const nipKepsekText = nipKepsek.trim()
      ? `NIP/NUPTK. ${nipKepsek.trim()}`
      : "NIP/NUPTK. ........................................";

    const annual = isAnnualSemester(semester);
    const semesterLabel = annual ? `${SEMESTER_GANJIL} & ${SEMESTER_GENAP} (Tahunan)` : semester;
    const alokasiDisplay = getActiveAlokasiDisplay();

    const resolvedEntries =
      forTabId === "tp"
        ? parseManualTpEntries(manualTpInput, semester)
        : getResolvedTpEntries();

    const tpContextSection =
      resolvedEntries.length > 0
        ? `\n- Daftar Tujuan Pembelajaran (TP) Aktif beserta Pembagian Semesternya:\n${formatTpEntriesForPrompt(resolvedEntries)}`
        : "";

    const combinedForbiddenTp = [
      tpSebelumnya.trim(),
      arsipTpFase.length > 0
        ? arsipTpFase.map((item, idx) => `[Arsip ${idx + 1} - ${item.label}] ${item.text}`).join("; ")
        : "",
    ]
      .filter(Boolean)
      .join(" | ");

    return `
IDENTITAS ADMINISTRATIF DOKUMEN & KURIKULUM:
- Satuan Pendidikan: ${namaSekolah || "Satuan Pendidikan"}
- Kota / Kabupaten Sekolah: ${kotaSekolah || "...................."}
- Tahun Pelajaran: ${tahunPelajaran || "2026/2027"}
- Guru Penyusun: ${namaGuru || "Guru Mata Pelajaran"} (${nipGuruText})
- Kepala Satuan Pendidikan: ${kepsekNamaText} (${nipKepsekText})
- Mata Pelajaran: ${mataPelajaran || "Mata Pelajaran"}
- Fase / Kelas / Semester: ${fase} / ${kelas} / ${semesterLabel}
- Alokasi Waktu Aktif: ${alokasiDisplay}
- Rincian JP per Semester: Semester 1 (Ganjil) = ${jpSemester1 || DEFAULT_JP_SEM_1} | Semester 2 (Genap) = ${jpSemester2 || DEFAULT_JP_SEM_2} (Format Pertemuan: ${durasiPertemuan || DEFAULT_FORMAT_PERTEMUAN})
- Ruang Lingkup Materi Semester 1 (Ganjil): ${lingkupSem1List.length > 0 ? lingkupSem1List.join("; ") : "Sesuai Capaian Pembelajaran Semester 1"}
- Ruang Lingkup Materi Semester 2 (Genap): ${lingkupSem2List.length > 0 ? lingkupSem2List.join("; ") : "Sesuai Capaian Pembelajaran Semester 2"}
- Level Kognitif Target Siswa SD (Taksonomi Bloom Revisi): ${selectedCognitiveLevels.join(", ")}
- Pilihan KKO SD & Input KKO Mandiri Guru yang Diprioritaskan: ${(() => {
      const customList = [customKko1, customKko2, customKko3, customKko4, customKko5]
        .map((s) => s.trim())
        .filter(Boolean);
      const allChosen = [...selectedSdKkos, ...customList];
      return allChosen.length > 0 ? allChosen.join(", ") : "Otomatis menyesuaikan level kognitif SD terpilih";
    })()}
- Daftar TP & Materi Kelas/Semester Sebelumnya (WAJIB DIHINDARI — JANGAN DIULANG BAIK REDAKSI MAUPUN MAKNA SERUPA): ${combinedForbiddenTp || "Tidak ada"}
- Dimensi Profil Lulusan: ${dimensiLabel}
- Capaian Pembelajaran (CP) Fase:
"${cp.trim() || "Mengacu pada daftar Tujuan Pembelajaran (TP) yang ditetapkan guru"}"${tpContextSection}
`.trim();
  }

  function buildSignatureBlock() {
    const kepsekName =
      namaKepsek.trim() || "......................................................";
    const kepsekNip = nipKepsek.trim()
      ? `NIP/NUPTK. ${nipKepsek.trim()}`
      : "NIP/NUPTK. ........................................";
    const guruName =
      namaGuru.trim() || "......................................................";
    const guruNip = nipGuru.trim()
      ? `NIP/NUPTK. ${nipGuru.trim()}`
      : "NIP/NUPTK. ........................................";
    const kotaText = kotaSekolah.trim() || "....................";
    const sigYear = getSignatureYearLabel(tahunPelajaran);

    return `
BLOK LEMBAR PENGESAHAN WAJIB (Sajikan dalam tabel 2 kolom tanpa garis tepi tebal pada bagian paling akhir dokumen):
- Kolom Kiri: Mengetahui,<br/>Kepala ${namaSekolah || "Satuan Pendidikan"}<br/><br/><br/><br/><strong><u>${kepsekName}</u></strong><br/>${kepsekNip}
- Kolom Kanan: ${kotaText}, .................... ${sigYear}<br/>Guru Mata Pelajaran<br/><br/><br/><br/><strong><u>${guruName}</u></strong><br/>${guruNip}`;
  }

  function buildSignatureHtml(tabId = activeTab) {
    if (!isSignatureEnabledForTab(tabId)) return "";
    const kepsekName = namaKepsek.trim() || "......................................................";
    const kepsekNip = nipKepsek.trim()
      ? `NIP/NUPTK. ${nipKepsek.trim()}`
      : "NIP/NUPTK. ........................................";
    const guruName = namaGuru.trim() || "......................................................";
    const guruNip = nipGuru.trim()
      ? `NIP/NUPTK. ${nipGuru.trim()}`
      : "NIP/NUPTK. ........................................";
    const kotaText = kotaSekolah.trim() || "....................";
    const sigYear = getSignatureYearLabel(tahunPelajaran);
    const tglText = (docFormatConfig.signatureDate || "").trim() || `.................... ${sigYear}`;

    return `<table class="sipa-signature-table" style="width:100%;border:none;border-collapse:collapse;margin-top:24pt;font-family:${LOCKED_DOC_FORMAT.fontFamily};font-size:${LOCKED_DOC_FORMAT.fontSize}pt;line-height:${LOCKED_DOC_FORMAT.lineHeight};">
  <tbody>
    <tr>
      <td style="width:50%;border:none;padding:4px 8px;vertical-align:top;text-align:center;">
        Mengetahui,<br/>Kepala ${namaSekolah || "Satuan Pendidikan"}
        <br/><br/><br/><br/>
        <strong><u>${kepsekName}</u></strong><br/>
        ${kepsekNip}
      </td>
      <td style="width:50%;border:none;padding:4px 8px;vertical-align:top;text-align:center;">
        ${kotaText}, ${tglText}<br/>Guru Mata Pelajaran
        <br/><br/><br/><br/>
        <strong><u>${guruName}</u></strong><br/>
        ${guruNip}
      </td>
    </tr>
  </tbody>
</table>`;
  }

  function buildMateriStyleInstruction() {
    const ringkasMap = {
      ringkas: "RINGKAS & PADAT: Gunakan poin-poin inti, kalimat singkat, langsung ke substansi tanpa penjelasan bertele-tele.",
      standar: "STANDAR PROPORSIONAL: Sajikan penjelasan yang jelas, terstruktur, dan seimbang untuk keperluan administrasi sekolah.",
      lengkap: "LENGKAP & MENDALAM: Uraikan secara komprehensif dengan contoh konkret, langkah rinci, dan catatan guru yang detail.",
    };
    const gayaMap = {
      auto: "Sesuaikan gaya bahasa secara otomatis dengan jenjang dan fase kelas yang dipilih.",
      sd: "GAYA BAHASA SD: Ramah anak, konkret, sederhana, kalimat pendek, mudah dipahami siswa Sekolah Dasar.",
      smp: "GAYA BAHASA SMP: Komunikatif, kontekstual, mendorong nalar kritis dan eksplorasi remaja.",
      sma: "GAYA BAHASA SMA/SMK: Akademis, analitis, sistematis, dan menggunakan istilah keilmuan yang tepat.",
    };
    return `\nINSTRUKSI GAYA & KERINGKASAN MATERI:\n- Tingkat Keringkasan: ${ringkasMap[materiStyleConfig.ringkas] || ringkasMap.standar}\n- Gaya Bahasa Jenjang: ${gayaMap[materiStyleConfig.jenjangGaya] || gayaMap.auto}\n`;
  }

  function buildSupervisiPrompt(tabId, commonCtx) {
    const antiDupRule = `ATURAN KERAS (ANTI GANDA — WAJIB DIPATUHI):
- JANGAN membuat judul dokumen utama di awal (seperti "MODUL AJAR", "PROGRAM SEMESTER", "TAHUN PELAJARAN", atau nama sekolah di atas) karena Judul Otomatis dibuat oleh aplikasi.
- JANGAN membuat blok tanda tangan, tempat/tanggal, "Mengetahui,", "Kepala Sekolah", "Guru Mata Pelajaran", NIP/NUPTK, maupun nama pejabat di akhir dokumen karena Blok Tanda Tangan dibuat terpisah oleh aplikasi.
- Langsung mulai dari isi utama dokumen (tabel identitas / bagian A / konten inti).`;
    commonCtx = `${commonCtx}\n\n${antiDupRule}`;
    const isStudentDoc = tabId === "lkpd";
    const styleGuide = buildMateriStyleInstruction();
    const annual = isAnnualSemester(semester);
    const alokasiDisplay = getActiveAlokasiDisplay();
    const activeLevelsDetail = LEVEL_KOGNITIF_LIST.filter((item) =>
      selectedCognitiveLevels.includes(item.code)
    );
    const levelsSummaryLabel =
      activeLevelsDetail.length > 0
        ? activeLevelsDetail.map((l) => `${l.code} (${l.name} — ${l.band})`).join(", ")
        : "C1–C6 Berjenjang (Mengingat hingga Mencipta)";
    const levelsKkoGuidance =
      activeLevelsDetail.length > 0
        ? activeLevelsDetail.map((l) => `${l.code} (${l.name}): ${l.kkoHint}`).join(" | ")
        : LEVEL_KOGNITIF_LIST.map((l) => `${l.code} (${l.name}): ${l.kkoHint}`).join(" | ");

    const gayaBahasaInstruksi = isStudentDoc
      ? `- Gaya Bahasa LKPD Siswa (Ramah Anak / Sesuai Usia Peserta Didik ${kelas} / ${fase}):
  * Gunakan bahasa Indonesia yang baku, hangat, sopan, jelas, dan komunikatif sesuai tingkat usia peserta didik pada ${kelas} (${fase}) sehingga siswa mudah memahami petunjuk maupun soal tanpa bingung.
  * Hindari istilah teoretis/akademik yang berat di lembar kerja siswa; gunakan instruksi konkret seperti "Amati gambar berikut", "Diskusikan bersama teman kelompokmu", "Tuliskan jawabanmu pada tabel di bawah ini".
  * Khusus bagian Pedoman Penskoran & Rubrik Guru di paling bawah, gunakan bahasa administrasi sekolah yang ringkas, jelas, dan mudah dipakai guru menilai.`
      : `- Gaya Bahasa Administrasi Sekolah (Baku, Lugas, Operasional & Siap Praktik di Kelas):
  * Gunakan bahasa Indonesia baku sesuai kaidah EYD V yang lugas, jernih, komunikatif, dan operasional — mudah dibaca guru, kepala sekolah, maupun pengawas sekolah tanpa kalimat berbelit-belit.
  * Gunakan kalimat aktif dengan panjang efektif (10–20 kata per butir langkah) serta hindari istilah teoretis/filosofis yang berat; ganti dengan kata kerja nyata yang langsung terbayang aktivitasnya di kelas (misalnya: mengamati, mendiskusikan, membandingkan, mempraktikkan, memecahkan masalah, menyimpulkan).`;

    const personaInstruksi = `
PERAN & STANDAR REGULASI PEMERINTAH (KEMENDIKDASMEN / BSKAP):
Anda bertindak sebagai Guru & Penyusun Perangkat Pembelajaran Sekolah yang menyusun dokumen administrasi pembelajaran resmi selaras kebijakan Kurikulum Merdeka Kemendikdasmen:
1. Standar Proses Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah (Permendikbudristek No. 16 Tahun 2022)
2. Standar Penilaian Pendidikan pada PAUD, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah (Permendikbudristek No. 21 Tahun 2022)
3. Kurikulum pada PAUD, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah (Permendikbudristek No. 12 Tahun 2024)
4. Keputusan Kepala BSKAP tentang Capaian Pembelajaran terbaru, Panduan Pembelajaran dan Asesmen (PPA), serta Pembelajaran Mendalam (Deep Learning).
${gayaBahasaInstruksi}
- Prinsip Kelengkapan Mutlak: Jangan pernah memotong tabel di tengah jalan, jangan menggunakan singkatan seperti "dst." atau "..." untuk menggantikan isi baris tabel yang seharusnya dijabarkan lengkap.
- Format Tata Letak: Kode HTML bersih berbasis tabel terstruktur, heading tegas, dan mudah dicetak/diekspor ke Word.
- Terminologi Wajib: Gunakan istilah resmi **Dimensi Profil Lulusan**, siklus pengalaman belajar **Memahami – Mengaplikasikan – Merefleksikan**, serta 3 prinsip Pembelajaran Mendalam (**Berkesadaran, Bermakna, Menggembirakan**).
- Keluarkan HANYA kode HTML murni tanpa blok markdown \`\`\`html, tanpa komentar pengantar, dan tanpa tag <script> atau <style>.

${commonCtx}
`.trim();

    const sigBlock = ""; // Dikosongkan agar tidak duplikat dengan blok tanda tangan otomatis aplikasi
    const effectiveEntries = getResolvedTpEntries();

    if (tabId === "tp") {
      const manualEntries = parseManualTpEntries(manualTpInput, semester);
      const manualLinesCount = manualEntries.length;
      const requestedCount = Number(jumlahTp) || (annual ? 8 : 4);
      const targetCount = manualLinesCount > 0 ? manualLinesCount : requestedCount;
      const sem1Target = Math.ceil(targetCount / 2);
      const sem2Target = targetCount - sem1Target;

      const manualRule =
        manualLinesCount > 0
          ? `wajib mempertahankan seluruh ${manualLinesCount} butir TP Manual beserta pembagian semesternya yang dicantumkan Guru di atas`
          : `ABAIKAN jumlah TP dari percobaan sebelumnya jika berbeda; hasil akhir tabel B WAJIB berjumlah TEPAT ${targetCount} baris (TP.1 sampai TP.${targetCount} saja — dilarang keras membuat TP.${targetCount + 1} atau lebih)`;

      const semesterIdentitasVal = annual
        ? `${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}`
        : escapeHtml(semester);

      const customKkoList = [customKko1, customKko2, customKko3, customKko4, customKko5]
        .map((s) => s.trim())
        .filter(Boolean);
      const priorityKkoList = [...selectedSdKkos, ...customKkoList];
      const priorityKkoClause =
        priorityKkoList.length > 0
          ? ` WAJIB memprioritaskan dan menggunakan Kata Kerja Operasional (KKO) spesifik pilihan/inputan guru berikut ini dalam perumusan TP: **[${priorityKkoList.join(", ")}]** (lengkapi dengan KKO jenjang SD yang sesuai bila jumlah TP lebih banyak dari daftar KKO pilihan).`
          : "";

      const kkoVarietyRule = `WAJIB menyusun seluruh butir TP agar disesuaikan dengan **tingkat perkembangan kognitif anak usia Sekolah Dasar (SD)** dan selaras dengan **Level Kognitif yang dipilih guru: [${levelsSummaryLabel}]**.${priorityKkoClause} Distribusikan butir TP secara proporsional pada level-level kognitif terpilih tersebut (berjenjang dari tingkat dasar ke tingkat lebih tinggi jika dipilih lebih dari satu level), cantumkan kode level kognitifnya (misal: ${selectedCognitiveLevels.join("/")}) pada kolom Kompetensi, serta gunakan Kata Kerja Operasional (KKO) ramah usia anak SD (${levelsKkoGuidance}). Setiap kalimat pada kolom "TP Ringkas (Dimulai Langsung KKO)" HARUS dimulai langsung dari KKO tersebut tanpa awalan "Peserta didik mampu".`;

      const matriksSectionInstruksi = annual
        ? `4. <h3>B. Matriks Penurunan CP &amp; Rumusan Tujuan Pembelajaran (TP) — Struktur Tahunan (Semester 1 &amp; 2)</h3>:
   ATURAN JUMLAH, VARIASI KKO & PEMBAGIAN SEMESTER MUTLAK:
   - Rumuskan TEPAT ${targetCount} butir TP lengkap dari TP.1 sampai TP.${targetCount} (${manualRule}; hindari total seluruh materi/TP yang tercantum pada Daftar TP Sebelumnya/Arsip TP Fase).
   - ${kkoVarietyRule}
   - Bagi secara berurutan dan proporsional untuk 1 tahun ajaran sesuai Ruang Lingkup masing-masing semester:
     * **${SEMESTER_GANJIL}** (${jpSemester1}): TP.1 sampai dengan TP.${sem1Target} (${sem1Target} butir TP — mengacu Ruang Lingkup Materi Semester 1).
     * **${SEMESTER_GENAP}** (${jpSemester2}): TP.${sem1Target + 1} sampai dengan TP.${targetCount} (${sem2Target} butir TP — mengacu Ruang Lingkup Materi Semester 2).
   - Sajikan dalam tabel **7 kolom** dengan <thead> dan <tbody> dan urutan kolom PERSIS sebagai berikut:
     1. <strong>Semester</strong> (tulis jelas "${SEMESTER_GANJIL}" untuk TP.1–TP.${sem1Target} dan "${SEMESTER_GENAP}" untuk TP.${sem1Target + 1}–TP.${targetCount})
     2. <strong>Kode TP</strong> (TP.1 s.d. TP.${targetCount})
     3. <strong>Lingkup Materi</strong>
     4. <strong>Kompetensi (KKO)</strong>
     5. <strong>Rumusan TP Lengkap</strong> (rumusan lengkap operasional memuat subjek peserta didik + kompetensi + lingkup materi)
     6. <strong>TP Ringkas (Dimulai Langsung KKO)</strong> (WAJIB ditulis ringkas-operasional dan kalimatnya LANGSUNG DIMULAI DARI KATA KERJA OPERASIONAL / KKO di awal kalimat tanpa awalan "Peserta didik mampu/dapat...")
     7. <strong>Dimensi Profil Lulusan</strong>
   - Tabel B HANYA boleh berisi baris daftar TP (TP.1 sampai TP.${targetCount}). Tulis ringkasan distribusi tahunan sebagai paragraf &lt;p&gt; terpisah tepat di bawah penutup tabel: <p><strong>Total Distribusi Tahunan: ${sem1Target} TP (${SEMESTER_GANJIL}, ${escapeHtml(jpSemester1)}) + ${sem2Target} TP (${SEMESTER_GENAP}, ${escapeHtml(jpSemester2)}) = ${targetCount} Butir TP</strong></p>.`
        : `4. <h3>B. Matriks Penurunan CP &amp; Rumusan Tujuan Pembelajaran (TP)</h3>:
   ATURAN JUMLAH & VARIASI KKO MUTLAK:
   - Rumuskan TEPAT ${targetCount} butir TP lengkap dari TP.1 sampai TP.${targetCount} (${manualRule}; gunakan Ruang Lingkup Materi ${semester === SEMESTER_GENAP ? "Semester 2 (Genap)" : "Semester 1 (Ganjil)"}; hindari total seluruh materi/TP yang tercantum pada Daftar TP Sebelumnya/Arsip TP Fase).
   - ${kkoVarietyRule}
   - Sajikan dalam tabel 6 kolom dengan <thead> dan <tbody>:
     - Kode TP (TP.1 s.d. TP.${targetCount})
     - Lingkup Materi / Topik Esensial
     - Kompetensi & Level Kognitif (KKO)
     - Rumusan Tujuan Pembelajaran (TP) — rumusan lengkap operasional memuat subjek peserta didik + kompetensi + lingkup materi
     - Tujuan Pembelajaran (Ringkas, Dimulai Langsung KKO) — WAJIB ditulis ringkas-operasional dan kalimatnya LANGSUNG DIMULAI DARI KATA KERJA OPERASIONAL (KKO) di awal kalimat tanpa awalan "Peserta didik mampu/dapat..."
     - Dimensi Profil Lulusan & Fokus Pengalaman Belajar`;

      return `${personaInstruksi}

SUSUN DOKUMEN LENGKAP: ANALISIS CAPAIAN PEMBELAJARAN & PERUMUSAN TUJUAN PEMBELAJARAN (TP)${annual ? " — PROGRAM TAHUNAN (SEMESTER 1 & 2)" : ""}
Struktur Wajib:
1. Judul Utama:
   <h2>ANALISIS CAPAIAN PEMBELAJARAN &amp; TUJUAN PEMBELAJARAN (TP)${annual ? " (TAHUNAN)" : ""}<small>Tahun Pelajaran ${tahunPelajaran} — Standar Supervisi Kemendikdasmen &amp; Pembelajaran Mendalam</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">TP-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${semesterIdentitasVal}</td>
       </tr>
       <tr>
         <th>Alokasi Waktu</th>
         <td>${escapeHtml(alokasiDisplay)}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Landasan Regulasi &amp; Pemetaan Capaian Pembelajaran (CP) Fase Acuan</h3>:
   Cantumkan dasar regulasi Kurikulum Merdeka Kemendikdasmen & Keputusan Kepala BSKAP tentang CP, lalu sajikan tabel 3 kolom (Elemen CP | Deskripsi Capaian Pembelajaran | Kompetensi Inti & Konten Esensial).
${matriksSectionInstruksi}
5. <h3>C. Matriks Integrasi Prinsip Pembelajaran Mendalam</h3>:
   Jabarkan seluruh ${targetCount} TP dalam tabel 3 kolom (Kode TP | Penerapan Prinsip Berkesadaran &amp; Bermakna | Penerapan Prinsip Menggembirakan).`;
    }

    if (tabId === "atp") {
      const tpRef =
        effectiveEntries.length > 0
          ? formatTpEntriesForPrompt(effectiveEntries)
          : supervisiDocs.tp || "Turunkan secara berjenjang dari CP di atas";
      const semesterIdentitasVal = annual
        ? `${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}`
        : escapeHtml(semester);

      const annualAtpRule = annual
        ? `
   - Karena mode **Semester 1 & 2 (Tahunan)** aktif, pastikan seluruh TP dari **${SEMESTER_GANJIL}** (total ${jpSemester1}) dipetakan terlebih dahulu secara berurutan, diikuti seluruh TP dari **${SEMESTER_GENAP}** (total ${jpSemester2}).
   - Sertakan penanda semester yang jelas (kolom <strong>Semester</strong> di posisi paling kiri tabel ATP sehingga menjadi 7 kolom).
   - Hitung alokasi JP setiap TP secara cermat dan cantumkan **3 baris rekapitulasi** di bagian paling bawah tabel:
     1. <strong>Subtotal Alokasi Waktu ${SEMESTER_GANJIL}</strong> (tepat sama dengan ${jpSemester1})
     2. <strong>Subtotal Alokasi Waktu ${SEMESTER_GENAP}</strong> (tepat sama dengan ${jpSemester2})
     3. <strong>Total Alokasi Waktu Setahun (${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP})</strong>`
        : `
   - Hitung secara cermat dan cantumkan baris rekapitulasi <strong>Total Alokasi Waktu</strong> di baris paling bawah tabel yang tepat sama dengan ${alokasiDisplay}.`;

      return `${personaInstruksi}

DAFTAR TP ACUAN YANG WAJIB MASUK SEMUA KE DALAM ATP:
${tpRef}

SUSUN DOKUMEN LENGKAP: ALUR TUJUAN PEMBELAJARAN (ATP)${annual ? " — PROGRAM TAHUNAN (SEMESTER 1 & 2)" : ""}
Struktur Wajib:
1. Judul Utama:
   <h2>ALUR TUJUAN PEMBELAJARAN (ATP)${annual ? " (TAHUNAN)" : ""}<small>Tahun Pelajaran ${tahunPelajaran} — Standar Supervisi Kemendikdasmen &amp; Pembelajaran Mendalam</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">ATP-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${semesterIdentitasVal}</td>
       </tr>
       <tr>
         <th>Total Alokasi Waktu</th>
         <td>${escapeHtml(alokasiDisplay)}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Rasional Pengurutan Alur &amp; Acuan Regulasi</h3>:
   Jelaskan prinsip pengurutan TP (dari konkret ke abstrak / dari dasar ke kompleks / prosedural) sesuai Panduan Pembelajaran dan Asesmen (PPA) & Permendikbudristek No. 16 Tahun 2022.
4. <h3>B. Matriks Alur Tujuan Pembelajaran (ATP)</h3>:
   Pastikan SEMUA TP pada daftar acuan di atas masuk tanpa satu pun terlewat dalam tabel lengkap dengan <thead> dan <tbody>:
   - ${annual ? "Semester (Semester 1 (Ganjil) / Semester 2 (Genap)) &amp; " : ""}Urutan Alur / Kode TP
   - Rumusan Tujuan Pembelajaran (TP)
   - Materi Pokok & Konteks Kehidupan Nyata
   - Alur Pengalaman Belajar Deep Learning (1. Memahami, 2. Mengaplikasikan, 3. Merefleksikan)
   - Rencana Asesmen (Awal, Formatif, Sumatif) & Dimensi Profil Lulusan
   - Alokasi Waktu (JP)${annualAtpRule}`;
    }

    if (tabId === "prota") {
      const manualProtaSem1 = parseManualTpEntries(protaTpSem1Input, SEMESTER_GANJIL).map(
        (item, idx) => ({
          ...item,
          code: `TP.${idx + 1}`,
          semester: SEMESTER_GANJIL,
        })
      );
      const manualProtaSem2 = parseManualTpEntries(protaTpSem2Input, SEMESTER_GENAP).map(
        (item, idx) => ({
          ...item,
          code: `TP.${manualProtaSem1.length + idx + 1}`,
          semester: SEMESTER_GENAP,
        })
      );
      const hasManualProtaTp = manualProtaSem1.length > 0 || manualProtaSem2.length > 0;

      const combinedProtaEntries = hasManualProtaTp
        ? [
            ...(manualProtaSem1.length > 0
              ? manualProtaSem1
              : effectiveEntries.filter((e) => e.semester === SEMESTER_GANJIL)),
            ...(manualProtaSem2.length > 0
              ? manualProtaSem2
              : effectiveEntries.filter((e) => e.semester === SEMESTER_GENAP)),
          ]
        : effectiveEntries;

      const tpRef =
        combinedProtaEntries.length > 0
          ? formatTpEntriesForPrompt(combinedProtaEntries)
          : supervisiDocs.tp || "Turunkan secara berjenjang dari CP di atas";

      const atpContext = summarizeHtmlText(supervisiDocs.atp || templateDocs.atp, 2000);
      const hasBothSemestersInTp =
        combinedProtaEntries.some((e) => e.semester === SEMESTER_GANJIL) &&
        combinedProtaEntries.some((e) => e.semester === SEMESTER_GENAP);

      const arsipRef =
        arsipTpFase.length > 0
          ? arsipTpFase.map((item) => `- [${item.label}] ${item.text}`).join("\n")
          : "Tidak ada data arsip semester lain.";

      const distribusiInstruction =
        hasManualProtaTp || annual || hasBothSemestersInTp
          ? `ATURAN SINKRONISASI 1-BANDING-1 MUTLAK:
   - Daftar TP acuan di atas SUDAH mencakup daftar TP Semester 1 (${jpSemester1}) dan Semester 2 (${jpSemester2}).
   - WAJIB memasukkan seluruh TP Semester 1 dan Semester 2 di atas secara **1-banding-1 (sama persis kode TP, pembagian semester, dan rumusannya)** tanpa menghilangkan satu pun butir TP!
   - Cantumkan baris rekapitulasi <strong>Subtotal JP ${SEMESTER_GANJIL} (${escapeHtml(jpSemester1)})</strong>, <strong>Subtotal JP ${SEMESTER_GENAP} (${escapeHtml(jpSemester2)})</strong>, dan <strong>Jumlah Total JP Setahun</strong> di bagian bawah tabel.`
          : `Pastikan seluruh TP aktif masuk lengkap pada ${semester}, dan lengkapi semester pasangannya menggunakan Arsip TP Fase (bila tersedia) atau kelanjutan ruang lingkup materi Semester 2 (${[lingkupSem2_1, lingkupSem2_2, lingkupSem2_3, lingkupSem2_4, lingkupSem2_5].filter(Boolean).join("; ") || "sesuai CP"}), lalu cantumkan baris rekapitulasi <strong>Subtotal JP ${SEMESTER_GANJIL} (${escapeHtml(jpSemester1)})</strong>, <strong>Subtotal JP ${SEMESTER_GENAP} (${escapeHtml(jpSemester2)})</strong>, dan <strong>Jumlah Total JP Setahun</strong> di paling bawah tabel.`;

      return `${personaInstruksi}

DAFTAR TP ACUAN UNTUK PROTA (SEMESTER 1 & SEMESTER 2):
${tpRef}
KONTEKS ATP SEBELUMNYA (JIKA ADA): ${atpContext || "Selaraskan urutan dan alokasi JP tiap TP"}
ARSIP TP SEMESTER LAIN (JIKA ADA):
${arsipRef}

SUSUN DOKUMEN LENGKAP: PROGRAM TAHUNAN (PROTA)
Struktur Wajib:
1. Judul Utama:
   <h2>PROGRAM TAHUNAN (PROTA)<small>Tahun Pelajaran ${tahunPelajaran} — ${namaSekolah || "Satuan Pendidikan"}</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">PROTA-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas</th>
         <td>${fase} / ${kelas} (${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP})</td>
       </tr>
       <tr>
         <th>Alokasi Waktu</th>
         <td>${escapeHtml(formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan))}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Perhitungan Minggu Efektif &amp; Alokasi Jam Pelajaran (JP) Setahun</h3>:
   Gunakan ANGKA & KETERANGAN PERSIS dari inputan Kaldik berikut (dilarang mengarang ulang angka minggu atau JP):
   ${buildKaldikSummaryForPrompt(kaldikResult, kaldikEvents, "full")}
   Sajikan tabel rekapitulasi kalender akademik untuk Semester 1 (Ganjil: Juli–Desember = ${kaldikResult.sem1.jp} JP) dan Semester 2 (Genap: Januari–Juni = ${kaldikResult.sem2.jp} JP) serta baris Total Setahun (${kaldikResult.annual.jp} JP) dengan kolom: Semester | Jumlah Minggu Kalender | Minggu Tidak Efektif (MPLS, STS, SAS/SAT, Jeda & Libur) | Minggu Efektif Belajar | Total Jam Pelajaran (JP) Efektif.
4. <h3>B. Matriks Distribusi Program Tahunan (Semester 1 &amp; Semester 2)</h3>:
   Sajikan tabel 6 kolom lengkap dengan <thead> dan <tbody>:
   - Semester (${SEMESTER_GANJIL} & ${SEMESTER_GENAP})
   - Kode TP
   - Rumusan Tujuan Pembelajaran (TP)
   - Ruang Lingkup Materi / Pokok Bahasan
   - Alokasi Waktu (JP)
   - Keterangan / Perkiraan Bulan Pelaksanaan
   ${distribusiInstruction}`;
    }

    if (tabId === "promes") {
      const atpContext = summarizeHtmlText(supervisiDocs.atp || templateDocs.atp, 2000);
      const protaContext = summarizeHtmlText(supervisiDocs.prota || templateDocs.prota, 1500);

      const effectiveScope =
        promesScope || (annual ? "both" : semester === SEMESTER_GENAP ? "sem2" : "sem1");

      const manualProtaSem1 = parseManualTpEntries(protaTpSem1Input, SEMESTER_GANJIL);
      const manualProtaSem2 = parseManualTpEntries(protaTpSem2Input, SEMESTER_GENAP);

      const sem1Entries =
        effectiveEntries.filter((e) => e.semester === SEMESTER_GANJIL).length > 0
          ? effectiveEntries.filter((e) => e.semester === SEMESTER_GANJIL)
          : manualProtaSem1;
      const sem2Entries =
        effectiveEntries.filter((e) => e.semester === SEMESTER_GENAP).length > 0
          ? effectiveEntries.filter((e) => e.semester === SEMESTER_GENAP)
          : manualProtaSem2;

      if (effectiveScope === "both") {
        const tpSem1Ref =
          sem1Entries.length > 0
            ? formatTpEntriesForPrompt(sem1Entries)
            : formatTpEntriesForPrompt(effectiveEntries);
        const tpSem2Ref =
          sem2Entries.length > 0
            ? formatTpEntriesForPrompt(sem2Entries)
            : "Lanjutkan TP Semester 2 sesuai ruang lingkup Semester 2";

        return `${personaInstruksi}

DAFTAR TP SEMESTER 1 (GANJIL — JULI–DESEMBER | ALOKASI ${jpSemester1}):
${tpSem1Ref}

DAFTAR TP SEMESTER 2 (GENAP — JANUARI–JUNI | ALOKASI ${jpSemester2}):
${tpSem2Ref}

KONTEKS ATP SEBELUMNYA (JIKA ADA): ${atpContext || "Selaraskan urutan alur dan alokasi JP"}
KONTEKS PROTA SEBELUMNYA (JIKA ADA): ${protaContext || "Selaraskan distribusi alokasi JP semester"}

SUSUN DOKUMEN LENGKAP: PROGRAM SEMESTER (PROMES) LENGKAP 2 SEMESTER (JULI–JUNI)
Struktur Wajib:
1. Judul Utama:
   <h2>PROGRAM SEMESTER (PROMES) LENGKAP 2 SEMESTER<small>${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP} — Tahun Pelajaran ${tahunPelajaran} — ${namaSekolah || "Satuan Pendidikan"}</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">PROMES-TAHUNAN-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}</td>
       </tr>
       <tr>
         <th>Alokasi Waktu</th>
         <td>${escapeHtml(formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan))}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>BAGIAN I: PROGRAM SEMESTER 1 (GANJIL — JULI s.d. DESEMBER ${tahunPelajaran.split("/")[0] || "2026"})</h3>:
   Gunakan ANGKA, RINCIAN BULAN, & KEGIATAN PERSIS dari inputan Kaldik berikut (dilarang mengarang ulang angka minggu atau JP):
   ${buildKaldikSummaryForPrompt(kaldikResult, kaldikEvents, "sem1")}
   - Sub-tabel I.A: Rincian Minggu Efektif & Alokasi Waktu (Juli–Desember) beserta baris <strong>Total Minggu Efektif & Total JP Semester 1 (${escapeHtml(jpSemester1)})</strong>${parseInt(String(jpSemester1).replace(/\D/g, ""), 10) !== kaldikResult.sem1.jp ? ` — gunakan target aktif <strong>${escapeHtml(jpSemester1)}</strong> secara konsisten (catatan: kalkulasi Kaldik saat ini ${kaldikResult.sem1.jp} JP)` : ""}.
   - Sub-tabel I.B: Matriks Sebaran Program Semester 1 (Juli–Desember) yang memetakan SELURUH TP Semester 1 ke pekan ke-1 s.d. pekan ke-4/5 tiap bulan lengkap dengan jadwal STS, SAS, Cadangan/Pengayaan, dan baris <strong>Total JP Semester 1 (${escapeHtml(jpSemester1)})</strong>.
4. <h3>BAGIAN II: PROGRAM SEMESTER 2 (GENAP — JANUARI s.d. JUNI ${tahunPelajaran.split("/")[1] || "2027"})</h3>:
   Gunakan ANGKA, RINCIAN BULAN, & KEGIATAN Semester 2 PERSIS dari inputan Kaldik berikut:
   ${buildKaldikSummaryForPrompt(kaldikResult, kaldikEvents, "sem2")}
   - Sub-tabel II.A: Rincian Minggu Efektif & Alokasi Waktu (Januari–Juni) beserta baris <strong>Total Minggu Efektif & Total JP Semester 2 (${escapeHtml(jpSemester2)})</strong>${parseInt(String(jpSemester2).replace(/\D/g, ""), 10) !== kaldikResult.sem2.jp ? ` — gunakan target aktif <strong>${escapeHtml(jpSemester2)}</strong> secara konsisten (catatan: kalkulasi Kaldik saat ini ${kaldikResult.sem2.jp} JP)` : ""}.
   - Sub-tabel II.B: Matriks Sebaran Program Semester 2 (Januari–Juni) yang memetakan SELURUH TP Semester 2 ke pekan ke-1 s.d. pekan ke-4/5 tiap bulan lengkap dengan jadwal STS, SAT/UKK, Cadangan/Pengayaan, serta baris <strong>Total JP Semester 2 (${escapeHtml(jpSemester2)})</strong> dan <strong>Rekapitulasi Total JP Setahun</strong>.`;
      }

      const isGenap = effectiveScope === "sem2";
      const targetSemLabel = isGenap ? SEMESTER_GENAP : SEMESTER_GANJIL;
      const targetSemJp = isGenap ? jpSemester2 || DEFAULT_JP_SEM_2 : jpSemester1 || DEFAULT_JP_SEM_1;
      const scopedEntries = isGenap
        ? sem2Entries.length > 0
          ? sem2Entries
          : effectiveEntries
        : sem1Entries.length > 0
        ? sem1Entries
        : effectiveEntries;

      const tpRef =
        scopedEntries.length > 0
          ? formatTpEntriesForPrompt(scopedEntries)
          : supervisiDocs.tp || "Turunkan secara berjenjang dari CP di atas";

      const bulanList = isGenap
        ? "Januari, Februari, Maret, April, Mei, Juni"
        : "Juli, Agustus, September, Oktober, November, Desember";

      return `${personaInstruksi}

DAFTAR TP ACUAN YANG WAJIB MASUK SEMUA KE DALAM PROMES (${targetSemLabel}):
${tpRef}
KONTEKS ATP SEBELUMNYA (JIKA ADA): ${atpContext || "Selaraskan urutan alur dan alokasi JP"}
KONTEKS PROTA SEBELUMNYA (JIKA ADA): ${protaContext || "Selaraskan distribusi alokasi JP semester"}

SUSUN DOKUMEN LENGKAP: PROGRAM SEMESTER (PROMES) — ${targetSemLabel}
Struktur Wajib:
1. Judul Utama:
   <h2>PROGRAM SEMESTER (PROMES)<small>${targetSemLabel} Tahun Pelajaran ${tahunPelajaran} — ${namaSekolah || "Satuan Pendidikan"}</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">PROMES-${isGenap ? "S2" : "S1"}-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${targetSemLabel}</td>
       </tr>
       <tr>
         <th>Alokasi Waktu Semester</th>
         <td>${escapeHtml(targetSemJp)} (${escapeHtml(durasiPertemuan)})</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Rincian Minggu Efektif &amp; Alokasi Waktu (${bulanList})</h3>:
   Gunakan ANGKA, RINCIAN BULAN, & KEGIATAN PERSIS dari inputan Kaldik berikut (dilarang mengarang ulang angka minggu atau JP):
   ${buildKaldikSummaryForPrompt(kaldikResult, kaldikEvents, effectiveScope)}
   Sajikan tabel 5 kolom (Bulan | Jumlah Minggu | Minggu Tidak Efektif &amp; Keterangan | Minggu Efektif | Jumlah JP Efektif) untuk seluruh bulan pada ${targetSemLabel} (${bulanList}) beserta baris <strong>Total Minggu Efektif &amp; Total JP (${escapeHtml(targetSemJp)})</strong> di bagian bawah.
4. <h3>B. Matriks Sebaran Program Semester (${targetSemLabel})</h3>:
   Pastikan SEMUA TP pada daftar acuan di atas masuk tanpa satu pun terlewat dalam tabel matriks distribusi bulanan yang rapi dengan <thead> dan <tbody>:
   - Kolom No / Kode TP
   - Kolom Rumusan Tujuan Pembelajaran (TP) &amp; Materi Pokok
   - Kolom Alokasi JP
   - Kolom Sebaran Bulan (${bulanList}) yang dibagi menjadi kolom pekan ke-1 sampai pekan ke-4/5 pada tiap bulan, diisi distribusi angka JP per pekan secara proporsional serta penandaan jadwal <strong>Sumatif Tengah Semester (STS)</strong>, <strong>Sumatif Akhir Semester (SAS/SAT)</strong>, dan <strong>Cadangan / Pengayaan &amp; Remedial</strong>.
   - Cantumkan baris rekapitulasi <strong>Total Alokasi Waktu (${escapeHtml(targetSemJp)})</strong> di paling bawah tabel.`;
    }

    if (tabId === "kktp") {
      const tpRef =
        effectiveEntries.length > 0
          ? formatTpEntriesForPrompt(effectiveEntries)
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      const semesterIdentitasVal = annual
        ? `${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}`
        : escapeHtml(semester);

      const isRubrik = pendekatanKktp === "Rubrik Penilaian";
      const isDeskripsi = pendekatanKktp === "Deskripsi Kriteria";

      const pendekatanSpecificRule = isRubrik
        ? `
ATURAN PENDEKATAN 1 — RUBRIK PENILAIAN (FORMAT KHUSUS RUBRIK 4 TINGKAT — BUKAN DESKRIPSI KRITERIA & BUKAN INTERVAL NILAI):
- DILARANG menggunakan tabel interval persentase (0–40%, 41–65%, 66–85%, 86–100%) atau kolom centang Terpenuhi/Belum Terpenuhi sebagai format utama.
- Untuk SETIAP TP pada daftar acuan, buat judul <h4>TP.x: [Rumusan TP]</h4> diikuti tabel rubrik **5 kolom**:
  | Aspek / Indikator Penilaian | Baru Berkembang (Skor 1) | Layak (Skor 2) | Cakap / Batas Tuntas (Skor 3) | Mahir (Skor 4) |
- Jabarkan secara spesifik deskripsi kualitas kerja/jawaban siswa pada setiap tingkat (Baru Berkembang, Layak, Cakap, Mahir) sesuai materi TP tersebut.
- Tetapkan aturan ketercapaian berbasis **level rubrik**: Peserta didik dinyatakan mencapai TP apabila memperoleh minimal kategori **Cakap (Skor 3)** pada semua aspek (atau minimal 2 aspek Cakap dan 1 aspek Layak sesuai kesepakatan satuan pendidikan).`
        : isDeskripsi
        ? `
ATURAN PENDEKATAN 2 — DESKRIPSI KRITERIA (FORMAT KHUSUS CHECKLIST INDIKATOR — BUKAN RUBRIK SKOR 1–4 & BUKAN INTERVAL PERSENTASE):
- DILARANG menggunakan skor skala 1–4 (Baru Berkembang/Layak/Cakap/Mahir) ataupun rentang persentase nilai (0–40%, 41–65%, 66–85%, 86–100%).
- Untuk SETIAP TP pada daftar acuan, buat judul <h4>TP.x: [Rumusan TP]</h4> diikuti tabel deskripsi kriteria **4 kolom**:
  | No. | Kriteria / Indikator Ketercapaian Konkret | Terpenuhi (✓) | Belum Terpenuhi (✓) |
- Susun 3 sampai 5 indikator perilaku/unjuk kerja yang teramati langsung pada setiap TP.
- Tetapkan aturan ketercapaian berbasis **kecukupan kriteria**: Peserta didik dinyatakan tuntas/mencapai TP apabila **seluruh indikator kriteria terpenuhi (✓)**; apabila masih ada indikator yang belum terpenuhi, guru memberikan intervensi spesifik hanya pada indikator tersebut.`
        : `
ATURAN PENDEKATAN 3 — INTERVAL NILAI (FORMAT KHUSUS RENTANG PERSENTASE SKOR — BUKAN RUBRIK 4 TINGKAT & BUKAN CHECKLIST DESKRIPSI):
- DILARANG menggunakan skala kualitatif 4 tingkat (Baru Berkembang/Layak/Cakap/Mahir) maupun format checklist Terpenuhi/Belum Terpenuhi sebagai instrumen utama.
- Awali Bagian A dengan **Tabel Acuan 4 Interval Nilai Resmi PPA Kemendikdasmen**:
  | Interval Nilai (%) | Status Ketercapaian | Tindak Lanjut Pedagogik |
  - 0% – 40% : Belum mencapai ketuntasan — Remedial di seluruh bagian
  - 41% – 65% : Belum mencapai ketuntasan — Remedial di bagian yang diperlukan
  - 66% – 85% : Sudah mencapai ketuntasan — Tidak perlu remedial (Batas Minimal Tuntas = 66%)
  - 86% – 100% : Sudah mencapai ketuntasan — Perlu pengayaan atau tantangan lebih
- Untuk SETIAP TP pada daftar acuan, buat judul <h4>TP.x: [Rumusan TP]</h4> diikuti tabel pemetaan instrumen & bobot skor (**4 kolom**: Butir Indikator / Soal Asesmen | Bentuk Instrumen | Skor Maksimal | Bobot Persentase (%)), dilengkapi **Rumus Perhitungan Nilai Akhir TP = (Skor Diperoleh ÷ Skor Maksimal) × 100%** dan batas tuntas minimal **66%**.`;

      const annualKktpExtra = annual
        ? `
- Karena mode **Semester 1 & 2 (Tahunan)** aktif, urutkan penjabaran KKTP mulai dari seluruh TP **${SEMESTER_GANJIL}** lalu dilanjutkan seluruh TP **${SEMESTER_GENAP}**, cantumkan label semester pada judul <h4> setiap TP, dan sertakan tabel ringkas **Rekapitulasi Pemetaan KKTP & Alokasi JP Tahunan** di akhir Bagian A.`
        : "";

      return `${personaInstruksi}

DAFTAR TP YANG WAJIB DINILAI SEMUA DALAM KKTP:
${tpRef}

SUSUN DOKUMEN LENGKAP: KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)${annual ? " — PROGRAM TAHUNAN (SEMESTER 1 & 2)" : ""}
Pendekatan Resmi Terpilih: ${pendekatanKktp} (Mengacu Permendikbudristek No. 21 Tahun 2022 tentang Standar Penilaian & Panduan Pembelajaran dan Asesmen / PPA — tanpa KKM angka tunggal).
${pendekatanSpecificRule}

Struktur Wajib:
1. Judul Utama:
   <h2>KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)${annual ? " (TAHUNAN)" : ""}<small>Tahun Pelajaran ${tahunPelajaran} — Pendekatan: ${pendekatanKktp} (Permendikbudristek No. 21/2022 &amp; PPA)</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">KKTP-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${semesterIdentitasVal}</td>
       </tr>
       <tr>
         <th>Pendekatan KKTP</th>
         <td>${pendekatanKktp}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Penjabaran Kriteria Ketercapaian (Pendekatan: ${escapeHtml(pendekatanKktp)})</h3>:
   Jabarkan kriteria ketercapaian untuk SETIAP TP pada daftar acuan di atas sesuai aturan pendekatan terpilih.${annualKktpExtra}
4. <h3>B. Program Tindak Lanjut Pedagogik (${escapeHtml(pendekatanKktp)})</h3>:
   Sajikan tabel operasional tindak lanjut (remedial dan pengayaan) yang merujuk langsung pada hasil pengukuran menggunakan pendekatan **${escapeHtml(pendekatanKktp)}**.
5. <h3>C. Instrumen Penilaian Diri (Self-Assessment) &amp; Penilaian Antarteman (Assessment as Learning)</h3>:
   Tabel checklist operasional bagi peserta didik untuk merefleksikan ketercapaian belajarnya sendiri sesuai Permendikbudristek No. 21/2022.`;
    }

    if (tabId === "rpm") {
      const selectedEntry = effectiveEntries[safeSelectedTpIndex] || effectiveEntries[0];
      const tpTarget = selectedEntry?.text || "Tujuan Pembelajaran sesuai CP";
      const specificSemester =
        selectedEntry?.semester ||
        (annual ? SEMESTER_GANJIL : normalizeSingleSemester(semester, SEMESTER_GANJIL));
      const totalPertemuanNum = parseInt(jumlahPertemuan, 10) || 2;
      const atpContext = summarizeHtmlText(supervisiDocs.atp || templateDocs.atp, 1800);
      const kktpContext = summarizeHtmlText(supervisiDocs.kktp || templateDocs.kktp, 1800);

      return `${personaInstruksi}

TP FOKUS RPM (WAJIB DICANTUMKAN PERSIS SESUAI KALIMAT OPERASIONAL INI): ${toDirectKkoSentence(tpTarget)}
SEMESTER SPESIFIK DARI TP YANG DIPILIH: ${specificSemester}
MODEL PEMBELAJARAN: ${modelPembelajaran}
JUMLAH PERTEMUAN WAJIB: ${jumlahPertemuan} (Pertemuan 1 sampai dengan Pertemuan ${totalPertemuanNum})
KONTEKS ATP SEBELUMNYA (JIKA ADA): ${atpContext || "Selaraskan alokasi waktu dan tahapan belajar"}
KONTEKS KKTP SEBELUMNYA (JIKA ADA): ${kktpContext || "Selaraskan asesmen dengan pendekatan KKTP terpilih"}

SUSUN DOKUMEN LENGKAP: RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR
Struktur Wajib:
1. Judul Utama:
   <h2>RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR<small>${specificSemester} Tahun Pelajaran ${tahunPelajaran} — Standar Supervisi Kemendikdasmen</small></h2>
2. <h3>A. Informasi Umum Modul</h3> (2 kolom, 11 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Modul</th>
         <td style="width:72%">RPM-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${specificSemester}</td>
       </tr>
       <tr>
         <th>Materi Pokok</th>
         <td>[Isi materi pokok yang spesifik sesuai TP fokus]</td>
       </tr>
       <tr>
         <th>Alokasi Waktu</th>
         <td>[Hitung total JP &amp; rincian pertemuan untuk ${jumlahPertemuan} selaras dengan ${alokasiDisplay}]</td>
       </tr>
       <tr>
         <th>Model Pembelajaran</th>
         <td>${modelPembelajaran}</td>
       </tr>
       <tr>
         <th>Sarana &amp; Prasarana</th>
         <td>[Isi sarana, alat, media, &amp; sumber belajar konkret yang digunakan]</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>B. Komponen I: Identifikasi &amp; Asesmen Awal (Diagnostik Kognitif &amp; Non-Kognitif)</h3>:
   - Sub-tabel 1: Karakteristik Peserta Didik, Kompetensi Prasyarat, dan <strong>Instrumen Asesmen Awal (Diagnostik)</strong> (3 pertanyaan/tugas pemantik awal beserta kunci/indikator jawaban).
   - Sub-tabel 2: <strong>Pemetaan Hasil Asesmen Awal &amp; Strategi Pembelajaran Berdiferensiasi</strong> (3 baris wajib: Kelompok <strong>Perlu Bimbingan</strong>, Kelompok <strong>Reguler / Cakap</strong>, dan Kelompok <strong>Mahir / Pengayaan</strong>, masing-masing dijabarkan diferensiasi <strong>Konten, Proses, dan Produk</strong>-nya).
   - Daftar Tujuan Pembelajaran Harian yang terukur untuk masing-masing pertemuan (Pertemuan 1 s.d. Pertemuan ${totalPertemuanNum}).
4. <h3>C. Komponen II: Desain Pembelajaran (4 Kerangka Deep Learning)</h3>:
   Tabel 2 kolom (1. Praktik Pedagogis &amp; Strategi Berdiferensiasi, 2. Kemitraan Pembelajaran, 3. Lingkungan Pembelajaran, 4. Pemanfaatan Digital &amp; Media Konkret).
5. <h3>D. Komponen III: Pengalaman Belajar (Langkah Pembelajaran Rinci per Pertemuan)</h3>:
   WAJIB menjabarkan secara terpisah, lengkap, dan berurutan mulai dari <h4>Pertemuan 1</h4> hingga <h4>Pertemuan ${totalPertemuanNum}</h4>. Setiap pertemuan disajikan dalam tabel 3 kolom (Tahap &amp; Alokasi Waktu | Rincian Kegiatan Guru &amp; Peserta Didik | Prinsip Deep Learning &amp; Diferensiasi) dengan alur lengkap Pendahuluan, Inti (<strong>Memahami</strong>, <strong>Mengaplikasikan</strong>, <strong>Merefleksikan</strong> — sintaks ${modelPembelajaran}), dan Penutup.
6. <h3>E. Komponen IV: Asesmen Pembelajaran (Awal, Formatif &amp; Sumatif)</h3>:
   Tabel Rencana Asesmen lengkap meliputi Asesmen Awal, Formatif, dan Sumatif beserta contoh soal/tugas sumatif dan rubrik penilaian.
7. <h3>F. Refleksi Guru (Evaluasi Pelaksanaan Pembelajaran)</h3>:
   Tabel 4 pertanyaan reflektif wajib bagi guru sesuai PPA.`;
    }

    if (tabId === "materi") {
      const tpRef =
        effectiveEntries.length > 0
          ? formatTpEntriesForPrompt(effectiveEntries)
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      const rpmContext = summarizeHtmlText(supervisiDocs.rpm || templateDocs.rpm, 2000);
      const semesterIdentitasVal = annual
        ? `${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}`
        : escapeHtml(semester);

      return `${personaInstruksi}

DAFTAR TP ACUAN:
${tpRef}
KONTEKS RPM / MODUL AJAR (JIKA ADA): ${rpmContext || "Selaraskan dengan materi pokok & tahapan belajar"}

SUSUN DOKUMEN LENGKAP: MATERI PEMBELAJARAN, GLOSARIUM & DAFTAR PUSTAKA
Struktur Wajib:
1. Judul Utama:
   <h2>MATERI PEMBELAJARAN, GLOSARIUM &amp; DAFTAR PUSTAKA<small>${mataPelajaran || "Mata Pelajaran"} — ${kelas} (${fase}) | Tahun Pelajaran ${tahunPelajaran}</small></h2>
2. Tabel Identitas Dokumen (2 kolom, 8 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Kode Dokumen</th>
         <td style="width:72%">MTR-${kelas.replace(/\s+/g, "")}-${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Penyusun &amp; NIP</th>
         <td>${namaGuru.trim() || "Guru Mata Pelajaran"} (${nipGuru.trim() ? `NIP/NUPTK. ${nipGuru.trim()}` : "NIP/NUPTK. ........................................"})</td>
       </tr>
       <tr>
         <th>Satuan Pendidikan</th>
         <td>${namaSekolah.trim() || "Satuan Pendidikan"}</td>
       </tr>
       <tr>
         <th>Tahun Pelajaran</th>
         <td>${tahunPelajaran || "2026/2027"}</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Fase / Kelas / Semester</th>
         <td>${fase} / ${kelas} / ${semesterIdentitasVal}</td>
       </tr>
       <tr>
         <th>Alokasi Waktu</th>
         <td>${escapeHtml(alokasiDisplay)}</td>
       </tr>
       <tr>
         <th>Dimensi Profil Lulusan</th>
         <td>${dimensiTerpilih.length > 0 ? dimensiTerpilih.join(", ") : "Penalaran Kritis, Kolaborasi, Komunikasi"}</td>
       </tr>
     </tbody>
   </table>
3. <h3>A. Uraian Materi Pembelajaran</h3>:
   - Uraikan materi pembelajaran secara sistematis dan lengkap untuk setiap topik / Tujuan Pembelajaran (TP) di atas dengan bahasa yang baku, komunikatif, dan sesuai tingkat usia peserta didik ${kelas} (${fase}).
   - Untuk setiap sub-topik/TP, sajikan: (1) Penjelasan Konsep Inti, (2) Contoh Penerapan Konkret dalam Kehidupan Sehari-hari, dan (3) Tabel Ringkasan Poin Penting & Pertanyaan Pemantik Diskusi.
4. <h3>B. Glosarium</h3>:
   - Sajikan tabel 3 kolom (<strong>No.</strong> | <strong>Istilah / Kata Kunci</strong> | <strong>Pengertian Operasional &amp; Contoh Konteks</strong>) yang memuat minimal 10–15 istilah penting dari materi pembelajaran di atas secara jelas dan mudah dipahami siswa maupun guru.
5. <h3>C. Daftar Pustaka</h3>:
   - Sajikan daftar pustaka lengkap dan terstruktur dalam 3 kelompok (atau tabel 3 kolom: <strong>No.</strong> | <strong>Kategori Sumber</strong> | <strong>Referensi Pustaka Baku</strong>) meliputi:
     1. Dokumen Regulasi & Kurikulum Kemendikdasmen / BSKAP (Permendikbudristek No. 16/2022, No. 21/2022, No. 12/2024, Keputusan Kepala BSKAP tentang Capaian Pembelajaran, Panduan Pembelajaran dan Asesmen).
     2. Buku Panduan Guru & Buku Siswa Resmi Kemendikbudristek / Kemendikdasmen sesuai mata pelajaran dan kelas/fase.
     3. Sumber Pendukung & Media Pembelajaran Kontekstual yang relevan.`;
    }

    if (tabId === "kisikisi") {
      const tpRef =
        effectiveEntries.length > 0
          ? formatTpEntriesForPrompt(effectiveEntries)
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      const totalSoal = Number(asesmenJumlahPG) + Number(asesmenJumlahIsian) + Number(asesmenJumlahUraian);
      const semesterIdentitasVal = annual
        ? `${SEMESTER_GANJIL} &amp; ${SEMESTER_GENAP}`
        : escapeHtml(semester);

      return `${personaInstruksi}

DAFTAR TP ACUAN:
${tpRef}

KONFIGURASI ASESMEN:
- Jenis Asesmen: ${asesmenJenis}
- Alokasi Waktu: ${asesmenDurasi}
- Jumlah Total Soal: ${totalSoal} butir (PG: ${asesmenJumlahPG} butir [${asesmenOpsiPG} opsi A-${asesmenOpsiPG === 5 ? "E" : "D"}], Isian Singkat: ${asesmenJumlahIsian} butir, Uraian/Esai: ${asesmenJumlahUraian} butir)
- Proporsi Level Kognitif (Taksonomi Bloom): ${asesmenProporsiKognitif}
- Hari/Tanggal Pelaksanaan: ${asesmenTanggal || "(isi titik-titik)"}

TUGAS ANDA:
Susun dokumen **KISI-KISI PENULISAN SOAL** dalam format HTML murni siap cetak A4 & ekspor Word (.docx) dengan struktur wajib:
1. **Judul Resmi**: KISI-KISI PENULISAN SOAL ${asesmenJenis.toUpperCase()}
2. **Tabel Identitas Dokumen** (Satuan Pendidikan, Mata Pelajaran, Kelas/Fase, Semester: ${semesterIdentitasVal}, Tahun Pelajaran, Kurikulum, Jumlah Soal: ${totalSoal}, Bentuk Soal, Alokasi Waktu: ${asesmenDurasi}).
3. **Tabel Matriks Kisi-Kisi 8 Kolom** lengkap untuk seluruh ${totalSoal} butir soal:
   No. | Tujuan Pembelajaran (TP) | Lingkup Materi / Pokok Bahasan | Indikator Soal (Format ABCD / KKO terukur) | Level Kognitif (LOTS/MOTS/HOTS) | Bentuk Soal | Nomor Soal | Bobot / Skor Maksimal
4. **Tabel Rekapitulasi Sebaran Level Kognitif** (LOTS C1–C2, MOTS C3, HOTS C4–C6 beserta jumlah soal & persentase).

${commonCtx}
Keluarkan HANYA kode HTML murni yang rapi tanpa tag <script> atau <style>.`;
    }

    if (tabId === "banksoal") {
      const tpRef =
        effectiveEntries.length > 0
          ? formatTpEntriesForPrompt(effectiveEntries)
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      const kisiRef = summarizeHtmlText(supervisiDocs.kisikisi || templateDocs.kisikisi, 3500);
      const totalSoal = Number(asesmenJumlahPG) + Number(asesmenJumlahIsian) + Number(asesmenJumlahUraian);
      const materiTerisi = (bankSoalMateri || [])
        .map((m, i) => ({ no: i + 1, isi: String(m || "").trim() }))
        .filter((m) => m.isi.length > 0);
      const materiRef =
        materiTerisi.length > 0
          ? materiTerisi.map((m) => `${m.no}. ${m.isi}`).join("\n")
          : "";

      return `${personaInstruksi}

DAFTAR TP ACUAN:
${tpRef}
${materiRef ? `
DAFTAR MATERI ACUAN BANK SOAL (WAJIB JADIKAN ACUAN UTAMA DALAM PEMBUATAN BUTIR SOAL):
${materiRef}
` : ""}

REFERENSI KISI-KISI (SINKRONKAN 100% NOMOR SOAL, INDIKATOR & LEVEL KOGNITIF):
${kisiRef || "Susun selaras dengan TP dan komposisi soal di bawah."}

KONFIGURASI NASKAH SOAL:
- Jenis Asesmen: ${asesmenJenis}
- Alokasi Waktu: ${asesmenDurasi}
- Hari/Tanggal: ${asesmenTanggal || "........................"}
- Komposisi: PG ${asesmenJumlahPG} butir (${asesmenOpsiPG} opsi A-${asesmenOpsiPG === 5 ? "E" : "D"}), Isian Singkat ${asesmenJumlahIsian} butir, Uraian/Esai ${asesmenJumlahUraian} butir (Total ${totalSoal} soal).
- Proporsi Level Kognitif: ${asesmenProporsiKognitif}
- Sertakan Kunci Jawaban & Pedoman Penskoran: ${asesmenIncludeKunci ? "YA (letakkan di halaman baru terpisah dengan style page-break-before: always)" : "TIDAK"}

TUGAS ANDA:
Susun **NASKAH SOAL SISWA** siap cetak dalam HTML murni:
1. **Judul**: NASKAH SOAL ${asesmenJenis.toUpperCase()}
2. **Kotak Identitas Siswa** rapi dalam tabel (Nama, Kelas, No. Absen, Hari/Tanggal, Nilai).
3. **Petunjuk Umum Pengerjaan**.
4. **Bagian A — Pilihan Ganda** (gunakan stimulus/bacaan kontekstual untuk soal HOTS).
5. **Bagian B — Isian Singkat**.
6. **Bagian C — Uraian / Esai**.
${asesmenIncludeKunci ? `7. **Halaman Baru (<div style="page-break-before: always;">)** — **KUNCI JAWABAN & PEDOMAN PENSKORAN**:
   - Tabel Kunci Jawaban PG & Isian Singkat
   - Pembahasan & Rubrik Skor Uraian/Esai
   - Rumus Nilai Akhir: Nilai = (Skor Perolehan / Skor Maksimal) × 100` : ""}

${commonCtx}
Keluarkan HANYA kode HTML murni yang rapi tanpa tag <script> atau <style>.`;
    }

    if (tabId === "ringkasan_materi") {
      const bankRef = summarizeHtmlText(supervisiDocs.banksoal || templateDocs.banksoal, 6000);
      const materiAcuanRef = (Array.isArray(bankSoalMateri) ? bankSoalMateri.filter(Boolean).join("; ") : "").trim();

      return `${personaInstruksi}

REFERENSI NASKAH BANK SOAL (UTAMA):
${bankRef || "Belum ada naskah Bank Soal yang tersimpan. Gunakan Daftar Materi Acuan jika tersedia."}

DAFTAR MATERI ACUAN BANK SOAL (PENDUKUNG):
${materiAcuanRef || "Selaraskan dengan Tujuan Pembelajaran (TP) dan konteks mata pelajaran."}

TUGAS ANDA:
Susun **Ringkasan Materi Pembelajaran (Siap Cetak untuk Peserta Didik)** yang dirangkum langsung dari seluruh butir soal pada Bank Soal di atas.
Struktur dokumen HTML wajib rapi, jelas, dan mudah dipelajari siswa:
1. **Judul & Identitas Dokumen** (Mata Pelajaran, Kelas/Fase, Semester, Tahun Ajaran).
2. **Peta Konsep / Gambaran Umum Materi** yang tercakup dalam soal.
3. **Uraian Ringkas Materi per Topik/Indikator** — rangkum konsep kunci, definisi, fakta penting, rumus/kaidah, dan contoh relevan yang langsung menjawab/mendasari setiap butir soal di Bank Soal (tanpa menyalin kunci jawaban mentah secara langsung, melainkan menjelaskan *konsepnya* agar siswa bisa belajar).
4. **Poin Penting / Ingat Kembali (Tips Belajar)** dalam bentuk daftar ringkas.
5. **Istilah Penting (Glosarium Mini)** dari materi soal (jika relevan).

Gunakan tabel, kotak sorotan (callout), dan poin-poin rapi agar nyaman dibaca dan dicetak.
${commonCtx}
Keluarkan HANYA kode HTML murni yang rapi tanpa tag <script> atau <style>.`;
    }

    if (tabId === "kartusoal") {
      const kisiRef = summarizeHtmlText(supervisiDocs.kisikisi || templateDocs.kisikisi, 3000);
      const bankRef = summarizeHtmlText(supervisiDocs.banksoal || templateDocs.banksoal, 3500);
      const totalSoal = Number(asesmenJumlahPG) + Number(asesmenJumlahIsian) + Number(asesmenJumlahUraian);

      return `${personaInstruksi}

REFERENSI KISI-KISI:
${kisiRef || "Selaraskan dengan TP dan konfigurasi asesmen."}

REFERENSI BANK SOAL:
${bankRef || "Susun rumusan butir soal dan kunci jawaban lengkap per nomor."}

KONFIGURASI:
- Jenis Asesmen: ${asesmenJenis}
- Total Soal: ${totalSoal} butir (PG ${asesmenJumlahPG}, Isian ${asesmenJumlahIsian}, Uraian ${asesmenJumlahUraian})

TUGAS ANDA:
Susun **KARTU SOAL RESMI PER BUTIR** dalam HTML murni siap cetak.
Setiap kartu soal harus dibungkus dalam tabel berbingkai rapi dengan style \`page-break-inside: avoid; margin-bottom: 16px;\` memuat:
- Header: Satuan Pendidikan, Mata Pelajaran, Kelas/Semester, Penyusun, Tahun Pelajaran
- Metadata: Tujuan Pembelajaran (TP), Lingkup Materi, Indikator Soal, Level Kognitif, Bentuk Soal, Nomor Soal
- Isi: Rumusan Butir Soal lengkap (termasuk opsi jika PG), Kunci Jawaban / Pedoman Penskoran, serta kolom Catatan Telaah / Keterangan.

${commonCtx}
Keluarkan HANYA kode HTML murni yang rapi tanpa tag <script> atau <style>.`;
    }

    const selectedEntry = effectiveEntries[safeSelectedTpIndex] || effectiveEntries[0];
    const tpTarget = selectedEntry?.text || "Tujuan Pembelajaran sesuai CP";
    const specificSemester =
      selectedEntry?.semester ||
      (annual ? SEMESTER_GANJIL : normalizeSingleSemester(semester, SEMESTER_GANJIL));
    const rpmContext = summarizeHtmlText(supervisiDocs.rpm || templateDocs.rpm, 2800);
    const kktpContext = summarizeHtmlText(supervisiDocs.kktp || templateDocs.kktp, 1800);

    let jenisInstruksi = "";
    if (lkpdType === "ilustrasi3d") {
      jenisInstruksi = `
JENIS LKPD TERPILIH: **LKPD GAMBAR ILUSTRASI 3D & VISUAL INTERAKTIF**
- Wajib menyertakan **2 blok visual 3D** dengan format khusus berikut:
  <div class="lkpd-illustration-box" data-3d-prompt="Concrete English 3D educational scene description matching the lesson topic" data-3d-caption="Gambar 1: Judul Ilustrasi 3D">
    <!-- Sekaligus sertakan SVG Isometrik 3D kaya detail (menggunakan <defs><linearGradient> 3 sisi terang-sedang-gelap, balok/objek isometrik 3D berlapis) di dalam div ini sebagai tampilan vektor 3D tajam -->
  </div>
- Pastikan SVG di dalamnya benar-benar bergaya **Isometrik 3D** (punya sisi atas terang, sisi kiri sedang, sisi kanan gelap, bayangan bawah oval elips semi-transparan, serta sudut pandang perspektif 3D — BUKAN gambar garis datar 2D biasa).
- Sediakan tabel pengamatan visual 3D, aktivitas melabeli bagian objek 3D, mencocokkan adegan 3D dengan konsep, serta ruang sketsa perspektif siswa.`;
    } else if (lkpdType === "soal") {
      jenisInstruksi = `
JENIS LKPD TERPILIH: **LKPD TULISAN SOAL & LATIHAN TERSTRUKTUR (MEMAHAMI – MENGAPLIKASIKAN – MEREFLEKSIKAN)**
- Sajikan wacana/stimulus bacaan kontekstual yang menarik di awal lembar kerja.
- Susun butir-butir soal latihan bertingkat dalam tabel kerja siswa yang rapi dan menyediakan ruang jawaban luas:
  - Bagian A (Memahami): 5 soal identifikasi konsep / menjodohkan / melengkapi tabel konsep dasar.
  - Bagian B (Mengaplikasikan): 4 soal analisis situasi nyata / studi kasus / pemecahan masalah.
  - Bagian C (Merefleksikan): 2 pertanyaan refleksi pemahaman diri dan penerapan nilai karakter dalam kehidupan sehari-hari.`;
    } else {
      jenisInstruksi = `
JENIS LKPD TERPILIH: **LKPD BERBASIS PROJEK (PROJECT-BASED LEARNING / PjBL)**
- Susun panduan projek kolaboratif yang operasional dan mudah dikerjakan siswa:
  - Bagian A: Tantangan & Pertanyaan Mendasar Projek (konteks masalah nyata di sekolah/rumah).
  - Bagian B: Tabel Perencanaan Projek (Nama Kelompok, Pembagian Tugas Anggota, Daftar Alat & Bahan, serta Linimasa Langkah Kerja Tahap demi Tahap).
  - Bagian C: Lembar Pencatatan Hasil Pengamatan / Uji Coba Produk & Laporan Singkat.
  - Bagian D: Lembar Refleksi Kelompok & Presentasi Karya.`;
    }

    return `${personaInstruksi}

KONTEKS KETERHUBUNGAN PERANGKAT SEBELUMNYA (WAJIB SELARAS):
- Tujuan Pembelajaran (TP) Acuan (WAJIB DICANTUMKAN PERSIS SESUAI KALIMAT OPERASIONAL INI): ${toDirectKkoSentence(tpTarget)}
- Semester Spesifik dari TP yang Dipilih: ${specificSemester}
- Tingkat Diferensiasi LKPD: ${levelLkpd}
- Ringkasan Skenario RPM Sebelumnya (Jika Ada): ${rpmContext || "Selaraskan dengan pendekatan Pembelajaran Mendalam"}
- Ringkasan Indikator KKTP Sebelumnya (Jika Ada): ${kktpContext || "Gunakan rubrik skala 4 (Baru Berkembang, Layak, Cakap, Mahir)"}

${jenisInstruksi}

SUSUN DOKUMEN LENGKAP: **LEMBAR KERJA PESERTA DIDIK (LKPD) SIAP CETAK**
Struktur Wajib:
1. Kop Lembar Kerja Siswa:
   <h2>LEMBAR KERJA PESERTA DIDIK (LKPD)<small>${namaSekolah || "Satuan Pendidikan"} — ${mataPelajaran || "Mata Pelajaran"} (${kelas} / ${specificSemester} — TP ${tahunPelajaran})</small></h2>
2. **Tabel Identitas Pengerjaan Siswa** (2 kolom, 7 baris baku):
   <table>
     <tbody>
       <tr>
         <th style="width:28%">Nama Lengkap / Kelompok</th>
         <td style="width:72%">................................................................................</td>
       </tr>
       <tr>
         <th>Kelas / Semester / No. Absen</th>
         <td>${kelas} / ${specificSemester} / ....................</td>
       </tr>
       <tr>
         <th>Hari / Tanggal</th>
         <td>................................................................................</td>
       </tr>
       <tr>
         <th>Mata Pelajaran</th>
         <td>${mataPelajaran.trim() || "Mata Pelajaran"}</td>
       </tr>
       <tr>
         <th>Topik / Materi Pokok</th>
         <td>[Isi topik / materi pokok yang spesifik sesuai TP fokus]</td>
       </tr>
       <tr>
         <th>Tujuan Pembelajaran</th>
         <td>${toDirectKkoSentence(tpTarget)}</td>
       </tr>
       <tr>
         <th>Petunjuk Belajar Siswa</th>
         <td>[Tulis 3–4 poin petunjuk pengerjaan singkat yang ramah anak sesuai usia siswa]</td>
       </tr>
     </tbody>
   </table>
3. **Isi Utama Aktivitas LKPD** sesuai jenis terpilih di atas, dibagi jelas mengikuti siklus **Tahap 1: Memahami**, **Tahap 2: Mengaplikasikan**, dan **Tahap 3: Merefleksikan**, lengkap dengan ruang/tabel jawaban siswa yang siap dicetak, serta **Kotak Penilaian Diri Siswa (*Self-Assessment*)** di akhir lembar siswa.
4. **Halaman / Bagian Khusus Guru (Di Bagian Paling Bawah dengan Garis Pemisah)**:
   - <h3>PEDOMAN PENSKORAN, KUNCI JAWABAN &amp; RUBRIK PENILAIAN LKPD (UNTUK GURU)</h3>
   - Kunci jawaban lengkap / contoh produk yang diharapkan untuk semua nomor soal/aktivitas.
   - Tabel Rubrik Penilaian Skala 4 yang selaras dengan KKTP (${levelLkpd}) beserta rumus perhitungan nilai akhir siswa.`;
  }

  function buildTemplatePrompt(tabId, commonCtx) {
    const antiDupRule = `ATURAN KERAS (ANTI GANDA — WAJIB DIPATUHI):
- JANGAN membuat judul dokumen utama di awal (seperti "MODUL AJAR", "PROGRAM SEMESTER", "TAHUN PELAJARAN", atau nama sekolah di atas) karena Judul Otomatis dibuat oleh aplikasi.
- JANGAN membuat blok tanda tangan, tempat/tanggal, "Mengetahui,", "Kepala Sekolah", "Guru Mata Pelajaran", NIP/NUPTK, maupun nama pejabat di akhir dokumen karena Blok Tanda Tangan dibuat terpisah oleh aplikasi.
- Langsung mulai dari isi utama dokumen (tabel identitas / bagian A / konten inti).`;
    commonCtx = `${commonCtx}\n\n${antiDupRule}`;
    const styleGuide = buildMateriStyleInstruction();
    const rawTemplate = schoolTemplates[tabId] || "";
    const fileLabel = templateFileNames[tabId] || `Templat_${tabId.toUpperCase()}`;
    const effectiveEntries = getResolvedTpEntries();
    const tpRef =
      effectiveEntries.length > 0
        ? formatTpEntriesForPrompt(effectiveEntries)
        : summarizeHtmlText(supervisiDocs.tp || templateDocs.tp, 1800) || "Turunkan dari CP";

    const selectedEntry = effectiveEntries[safeSelectedTpIndex] || effectiveEntries[0];
    const specificSemesterNote =
      (tabId === "rpm" || tabId === "lkpd") && selectedEntry
        ? `\nTP Fokus Terpilih: ${selectedEntry.code} (${selectedEntry.semester}): ${selectedEntry.text}`
        : "";

    const extra3dInstruction =
      tabId === "lkpd" && lkpdType === "ilustrasi3d"
        ? `
Tambahkan juga 2 blok ilustrasi 3D pada bagian aktivitas visual LKPD dengan format:
<div class="lkpd-illustration-box" data-3d-prompt="Concrete English 3D educational scene description matching the lesson topic" data-3d-caption="Gambar 1: Judul Ilustrasi 3D">
  ${buildFallbackIso3DSvg("Ilustrasi 3D")}
</div>`
        : "";

    const extraMateriInstruction =
      tabId === "materi"
        ? "\nPastikan seluruh bagian (1) Uraian Materi Pembelajaran, (2) Glosarium Istilah Kunci, dan (3) Daftar Pustaka Baku tertuang lengkap mengikuti struktur templat."
        : "";

    return `
PERAN & TUGAS:
Anda bertugas mengisi dan menyusun dokumen **${tabId.toUpperCase()}** dengan mengikuti **secara ketat struktur, urutan bagian, nama kolom/tabel, istilah, dan format baku dari file templat sekolah** berikut ini, sambil mengisi seluruh isinya secara lengkap menggunakan data kurikulum & TP yang tersedia.
- Gunakan bahasa Indonesia baku yang lugas, jernih, operasional, dan mudah langsung dipraktikkan guru di kelas (untuk LKPD siswa, gunakan bahasa yang komunikatif dan ramah sesuai usia peserta didik ${kelas}).
- Jangan menghapus atau mengganti struktur/bagian/kolom baku yang diminta oleh templat sekolah.
- Jangan meringkas atau memotong isi baris tabel.
- Keluarkan HANYA kode HTML murni yang rapi dan siap cetak/diunduh ke Word (tanpa tag <script> atau <style>).
${extra3dInstruction}${extraMateriInstruction}

${commonCtx}

DATA TP & KONTEKS PEMBELAJARAN ACUAN:
${tpRef}${specificSemesterNote}
Jumlah Butir TP: ${jumlahTp} Butir TP | Model Pembelajaran: ${modelPembelajaran} | Jumlah Pertemuan: ${jumlahPertemuan} | Pendekatan KKTP: ${pendekatanKktp}

ISI FILE TEMPLAT BAKU SEKOLAH (${fileLabel}):
"""
${rawTemplate.slice(0, 12000)}
"""
`.trim();
  }

  async function handleGenerate(targetMode, isRevision = false) {
    if (activeTab === "kaldik") {
      await handleGenerateKaldikAiAnalysis();
      return;
    }
    const hasManualTp = parseManualTpLines(manualTpInput).length > 0;
    if (!cp.trim() && !hasManualTp && activeTab === "tp") {
      notify(
        "error",
        "Harap isi teks Capaian Pembelajaran (CP) atau masukkan TP Manual terlebih dahulu."
      );
      return;
    }

    if (targetMode === "template" && !(schoolTemplates[activeTab] || "").trim()) {
      notify(
        "error",
        `Templat baku untuk ${activeTab.toUpperCase()} belum diunggah. Silakan unggah file templatnya terlebih dahulu.`
      );
      templateFileInputRef.current?.click();
      return;
    }

    setIsGenerating(true);
    setActiveDocModeByTab((prev) => ({ ...prev, [activeTab]: targetMode }));

    try {
      const commonCtx = buildCommonContext(activeTab);
      let prompt =
        targetMode === "template"
          ? buildTemplatePrompt(activeTab, commonCtx)
          : buildSupervisiPrompt(activeTab, commonCtx);

      const previousHtml =
        targetMode === "template" ? templateDocs[activeTab] : supervisiDocs[activeTab];

      if (isRevision && feedbackRevisi.trim() && previousHtml) {
        prompt += `\n\nINSTRUKSI REVISI DARI GURU/PENGAWAS:\nDokumen sebelumnya:\n${previousHtml}\n\nPermintaan penyempurnaan: "${feedbackRevisi.trim()}"\nPerbarui dokumen di atas dengan tetap mempertahankan bahasa yang baku, lugas, operasional, dan mudah dipraktikkan di kelas (serta ramah anak khusus LKPD siswa), tanpa merusak kerapian tabel maupun memotong bagian lain.`;
      }

      notify(
        "info",
        `Menyusun ${activeTab.toUpperCase()} (${
          targetMode === "template" ? "Sesuai Templat Baku" : "Standar Pemerintah / Kemendikdasmen"
        })...`
      );

      let { html, providerName } = await callAIWithFallback(prompt, {
        aiOrder,
        geminiKey,
        grokKey,
      });

      let extra3dInfo = "";
      if (activeTab === "lkpd" && lkpdType === "ilustrasi3d") {
        notify("info", "Merender Ilustrasi 3D untuk LKPD...");
        const hydrated = await hydrate3DIllustrations(html, modeGambar3d, geminiKey);
        html = hydrated.html;
        extra3dInfo =
          hydrated.renderedCount > 0
            ? ` + ${hydrated.renderedCount} Render Ilustrasi 3D AI`
            : " (menggunakan Vektor Isometrik 3D)";
      }

      if (targetMode === "template") {
        const nextTemplate = { ...templateDocs, [activeTab]: html };
        setTemplateDocs(nextTemplate);
        let nextTps = tpList;
        if (activeTab === "tp") {
          const parsed = extractTpListFromHtml(html, semester);
          if (parsed.length > 0) {
            nextTps = parsed;
            setTpList(parsed);
            setSelectedTpIndex(0);
          }
        }
        autoSaveCurrentProjectToLocal(supervisiDocs, nextTemplate, nextTps);
      } else {
        const nextSupervisi = { ...supervisiDocs, [activeTab]: html };
        setSupervisiDocs(nextSupervisi);
        let nextTps = tpList;
        if (activeTab === "tp") {
          const parsed = extractTpListFromHtml(html, semester);
          if (parsed.length > 0) {
            nextTps = parsed;
            setTpList(parsed);
            setSelectedTpIndex(0);
          }
        }
        autoSaveCurrentProjectToLocal(nextSupervisi, templateDocs, nextTps);
      }

      if (isRevision) setFeedbackRevisi("");
      setShowSetupModal(false);

      if (user && db) {
        try {
          await addDoc(collection(db, "perangkat_pembelajaran"), {
            uid: user.uid,
            docType: activeTab,
            docMode: targetMode,
            title: `${activeTab.toUpperCase()} (${
              targetMode === "template" ? "Templat Baku" : "Standar Supervisi"
            }) — ${mataPelajaran || fase}`,
            namaSekolah,
            kotaSekolah,
            namaGuru,
            nipGuru,
            namaKepsek,
            nipKepsek,
            tahunPelajaran,
            fase,
            kelas,
            semester,
            mataPelajaran,
            htmlContent: stripHeavyBase64ForStorage(html),
            createdAt: serverTimestamp(),
          });
          await fetchHistory(user.uid);
        } catch {
          // Dokumen tetap tampil meski riwayat cloud gagal disimpan
        }
      }

      notify(
        "success",
        `Dokumen ${activeTab.toUpperCase()} (${
          targetMode === "template" ? "Templat Baku" : "Standar Pemerintah / Kemendikdasmen"
        }) selesai disusun oleh ${providerName}${extra3dInfo}!`
      );
    } catch (err) {
      notify("error", err.message || "Terjadi kesalahan saat menyusun dokumen.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function fetchHistory(uid) {
    if (!db) return;
    setLoadingHistory(true);
    try {
      const q = query(collection(db, "perangkat_pembelajaran"), where("uid", "==", uid));
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setHistoryList(items);
    } catch {
      // Abaikan bila gagal memuat riwayat
    } finally {
      setLoadingHistory(false);
    }
  }

  function handleLoadHistoryItem(item) {
    const tab =
      item.docType && Object.prototype.hasOwnProperty.call(EMPTY_DOCS(), item.docType)
        ? item.docType
        : "tp";
    const mode = item.docMode === "template" ? "template" : "supervisi";
    const safeHtml = sanitizeGeneratedHtml(item.htmlContent || "");
    const itemSem = item.semester || semester;
    setActiveTab(tab);
    setActiveDocModeByTab((prev) => ({ ...prev, [tab]: mode }));
    if (mode === "template") {
      setTemplateDocs((prev) => ({ ...prev, [tab]: safeHtml }));
      if (tab === "tp") {
        const parsed = extractTpListFromHtml(safeHtml, itemSem);
        if (parsed.length > 0) {
          setTpList(parsed);
          setSelectedTpIndex(0);
        }
      }
    } else {
      setSupervisiDocs((prev) => ({ ...prev, [tab]: safeHtml }));
      if (tab === "tp") {
        const parsed = extractTpListFromHtml(safeHtml, itemSem);
        if (parsed.length > 0) {
          setTpList(parsed);
          setSelectedTpIndex(0);
        }
      }
    }
    if (item.namaSekolah) setNamaSekolah(item.namaSekolah);
    if (item.kotaSekolah) setKotaSekolah(item.kotaSekolah);
    if (item.namaGuru) setNamaGuru(item.namaGuru);
    if (item.nipGuru) setNipGuru(item.nipGuru);
    if (item.namaKepsek) setNamaKepsek(item.namaKepsek);
    if (item.nipKepsek) setNipKepsek(item.nipKepsek);
    if (item.tahunPelajaran) setTahunPelajaran(item.tahunPelajaran);
    if (item.fase) setFase(item.fase);
    if (item.kelas) setKelas(item.kelas);
    if (item.semester) setSemester(item.semester);
    if (item.mataPelajaran) setMataPelajaran(item.mataPelajaran);
    setShowHistoryDrawer(false);
    notify("success", `Riwayat "${item.title}" dimuat ke editor.`);
  }

  async function handleDeleteHistoryItem(id) {
    if (!db) return;
    try {
      await deleteDoc(doc(db, "perangkat_pembelajaran", id));
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
      notify("success", "Riwayat dihapus.");
    } catch (err) {
      notify("error", `Gagal menghapus riwayat: ${err.message}`);
    }
  }

  async function handleDownloadCurrentWord() {
    const rawHtml = editorRef.current?.innerHTML || currentDocHtml;
    if (!rawHtml || !rawHtml.trim()) {
      notify("error", "Belum ada dokumen di tab aktif untuk diunduh.");
      return;
    }

    notify("info", "Menyiapkan file Word (.docx)...");
    const unifiedHtml = buildUnifiedExportHtml(activeTab, rawHtml);
    const preparedHtml = await convertSvgIllustrationsToPng(unifiedHtml);
    const modeSuffix =
      currentDocMode === "template" ? "Templat_Baku" : "Standar_Supervisi_Kemendikdasmen";
    const savedName = await exportHtmlToRealDocxOrFallback(
      preparedHtml,
      `${activeTab.toUpperCase()}_SiPerangkat_${modeSuffix}`,
      docFormatConfig
    );
    if (savedName.toLowerCase().endsWith(".doc")) {
      notify(
        "info",
        `File Word diunduh sebagai format fallback kompatibel (${savedName}) karena generator .docx penuh sedang tidak tersedia.`
      );
    } else {
      notify("success", `File Word (.docx) berhasil diunduh: ${savedName}`);
    }
  }

  function buildUnifiedExportHtml(tabId, rawHtml) {
    const activeTabObj = DOC_TABS.find((t) => t.id === tabId);
    const kopHtml = buildKopSuratHtml(kopConfig, namaSekolah);
    const titleHtml = buildDocumentTitleBlockHtml(
      activeTabObj?.label || String(tabId || "").toUpperCase(),
      Boolean(kopConfig?.enabled),
      namaSekolah,
      tahunPelajaran
    );
    const cleanedRawHtml = String(rawHtml || "")
      .trim()
      .replace(/^\s*<h[12][^>]*>[\s\S]*?<\/h[12]>\s*/i, "");
    const hasSigAlready =
      /sipa-signature-table/i.test(cleanedRawHtml) ||
      /mengetahui,\s*kepala\s*sekolah/i.test(cleanedRawHtml);
    const sigHtml = !hasSigAlready ? buildSignatureHtml(tabId) : "";
    return kopHtml + titleHtml + cleanedRawHtml + sigHtml;
  }

  async function handleDownloadBundleWord() {
    const sections = [];
    DOC_TABS.forEach((t) => {
      const htmlContent =
        t.id === activeTab
          ? editorRef.current?.innerHTML || currentDocHtml
          : activeDocModeByTab[t.id] === "template"
          ? templateDocs[t.id] || supervisiDocs[t.id]
          : supervisiDocs[t.id] || templateDocs[t.id];

      if (htmlContent && htmlContent.trim()) {
        sections.push(buildUnifiedExportHtml(t.id, htmlContent));
      }
    });

    if (sections.length === 0) {
      notify("error", "Belum ada dokumen yang disusun untuk digabungkan ke dalam paket lengkap.");
      return;
    }

    notify("info", `Menggabungkan ${sections.length} dokumen ke dalam 1 file Word (.docx)...`);
    const combinedRaw = sections.join(
      '<br clear="all" style="page-break-before:always" /><hr style="margin:24px 0;border:1px dashed #94a3b8;" />'
    );
    const preparedHtml = await convertSvgIllustrationsToPng(combinedRaw);
    const safeMapel = (mataPelajaran || fase || "Perangkat").replace(/[^a-zA-Z0-9_-]+/g, "_");
    const savedName = await exportHtmlToRealDocxOrFallback(
      preparedHtml,
      `Paket_Lengkap_${safeMapel}_SiPerangkat`
    );
    if (savedName.toLowerCase().endsWith(".doc")) {
      notify(
        "info",
        `Paket lengkap (${sections.length} dokumen) diunduh sebagai format fallback kompatibel (${savedName}) karena generator .docx penuh sedang tidak tersedia.`
      );
    } else {
      notify("success", `Paket lengkap (${sections.length} dokumen) berhasil diunduh: ${savedName}`);
    }
  }

  function handlePrintPdf() {
    const rawHtml = editorRef.current?.innerHTML || currentDocHtml;
    if (!rawHtml || !rawHtml.trim()) {
      notify("error", "Belum ada dokumen untuk dicetak.");
      return;
    }
    const win = window.open("", "_blank");
    if (!win) {
      notify("error", "Izinkan pop-up browser untuk mencetak atau menyimpan PDF.");
      return;
    }
    const unifiedHtml = buildUnifiedExportHtml(activeTab, rawHtml);
    const safeTitle = escapeHtml(`Cetak ${activeTab.toUpperCase()} — ${appTitle}`);
    win.document.write(`
      <html>
        <head>
          <title>${safeTitle}</title>
          <style>
            body { font-family: "Times New Roman", serif; font-size: 11pt; line-height: 1.45; padding: 20px; color: #0f172a; }
            h2 { text-align: center; font-size: 14pt; border-bottom: 3px double #0f172a; padding-bottom: 8px; }
            h3 { font-size: 11.5pt; background: #eef2ff; border-left: 4px solid #312e81; padding: 5px 8px; }
            h4 { font-size: 11pt; margin-top: 10px; }
            table { border-collapse: collapse; width: 100%; margin: 10px 0; }
            tr { page-break-inside: avoid; }
            th, td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; }
            th { background: #e2e8f0; }
            .kop-surat-block table, .kop-surat-block td { border: none !important; }
            .lkpd-illustration-box { border: 1px solid #93c5fd; padding: 10px; text-align: center; margin: 10px 0; }
            .lkpd-illustration-box img { max-width: 90%; max-height: 320px; }
            @media print { @page { margin: 1.5cm; } }
          </style>
        </head>
        <body>${unifiedHtml}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => {
      try {
        win.print();
      } catch {
        // Abaikan jika jendela cetak sudah ditutup pengguna
      }
    }, 350);
  }

  const activeKeyCount = [geminiKey, grokKey].filter((k) => k.trim()).length;
  const completedCount = DOC_TABS.filter((t) =>
    Boolean(supervisiDocs[t.id] || templateDocs[t.id])
  ).length;
  const annualModeActive = isAnnualSemester(semester);
  const selectedTpEntry = activeTpEntries[safeSelectedTpIndex] || null;
  const activeLevelsObjects = LEVEL_KOGNITIF_LIST.filter((item) =>
    selectedCognitiveLevels.includes(item.code)
  );
  const activeLevelBadgeText =
    selectedCognitiveLevels.length === 6
      ? "C1–C6 (Berjenjang)"
      : selectedCognitiveLevels.join(", ");

  return (
    <div data-ui-theme={darkChrome ? "dark-chrome" : "modern-clean"} className={`sp-shell min-h-screen flex flex-col transition-colors duration-200 ${darkChrome ? "sipa-dark-chrome text-slate-100" : "sipa-colorful-bg text-slate-900"}`}>
      <style>{`
        /* === UI THEME: PILIHAN 3 (DARK CHROME OPSI A - DEFAULT) & PILIHAN 1 (MODERN CLEAN) === */
        [data-ui-theme="dark-chrome"] {
          --ui-bg: #0f172a;
          --ui-surface: #162033;
          --ui-surface-2: #1e293b;
          --ui-border: #334155;
          --ui-text: #f8fafc;
          --ui-muted: #94a3b8;
          --ui-accent: #38bdf8;
        }
        [data-ui-theme="modern-clean"] {
          --ui-bg: #eef4fa;
          --ui-surface: #f8fafc;
          --ui-surface-2: #ffffff;
          --ui-border: #cbd5e1;
          --ui-text: #0f172a;
          --ui-muted: #475569;
          --ui-accent: #2563eb;
        }
        .sp-shell {
          background-color: var(--ui-bg);
          font-variant-numeric: tabular-nums;
        }
        /* Kertas dokumen & KOP tetap putih bersih */
        .sp-shell [data-doc-paper="true"],
        .sp-shell .a4-paper,
        .sp-shell .doc-paper {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        @media print {
          .sp-shell {
            background: #ffffff !important;
            color: #0f172a !important;
          }
        }
      `}</style>
      {/* === HEADER MODERN & FRESH (TAHAP 4) === */}
      <ModernDashboardShell
        namaGuru={namaGuru}
        namaSekolah={namaSekolah}
        kelas={kelas}
        semester={semester}
        mataPelajaran={mataPelajaran}
        filledCount={DOC_TABS.filter((t) => Boolean((supervisiDocs && supervisiDocs[t.id]) || (templateDocs && templateDocs[t.id]))).length}
        totalTabs={DOC_TABS.length}
        localProjectsCount={localProjects.length}
        localProjects={localProjects}
        docTabs={DOC_TABS.map((t) => ({
          id: t.id,
          label: t.label || t.shortLabel || t.id,
          filled: Boolean((supervisiDocs && supervisiDocs[t.id]) || (templateDocs && templateDocs[t.id])),
        }))}
        kaldikSummary={typeof kaldikResult !== "undefined" ? kaldikResult : null}
        activeTpCount={typeof activeTpEntries !== "undefined" && Array.isArray(activeTpEntries) ? activeTpEntries.length : 0}
        hasApiKey={Boolean(geminiKey || grokKey)}
        kopEnabled={Boolean(kopConfig?.enabled)}
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        onOpenTab={(tabId) => {
          if (typeof setActiveTab === "function") setActiveTab(tabId);
          setActiveSection("editor");
        }}
        onLoadProject={(proj) => {
          if (typeof handleLoadProject === "function") handleLoadProject(proj);
          else setShowHistoryDrawer(true);
        }}
        onNewProject={handleResetWorkspace}
        onOpenHistory={() => setShowHistoryDrawer(true)}
        onOpenKop={() => setShowKopModal(true)}
        onOpenCover={() => setShowCoverModal(true)}
        onOpenKeys={() => setShowKeyModal(true)}
        searchQuery={navSearch}
        onSearchChange={setNavSearch}
        darkChrome={darkChrome}
        onToggleDarkChrome={() => setDarkChrome((prev) => !prev)}
      >
      <header className={`px-4 py-3 border-b shadow-sm sticky top-0 z-30 transition-colors ${darkChrome ? "bg-slate-900/95 border-slate-700/80 text-slate-100" : "sipa-header-gradient border-indigo-200/80 text-slate-900"}`}>
        <div className="max-w-[1480px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {isEditingHeader ? (
            <div className="flex flex-wrap items-center gap-2 bg-indigo-50/80 p-2 rounded-xl border border-indigo-200 flex-1 min-w-[280px]">
              <input
                type="text"
                value={appBadge}
                onChange={(e) => setAppBadge(e.target.value)}
                placeholder="Label Badge"
                className="w-36 px-2 py-1 text-[11px] font-bold rounded bg-indigo-600 text-white"
              />
              <div className="flex-1 min-w-[200px] space-y-1">
                <input
                  type="text"
                  value={appTitle}
                  onChange={(e) => setAppTitle(e.target.value)}
                  placeholder="Judul Utama Dashboard..."
                  className="w-full px-2.5 py-1 text-xs font-bold rounded bg-white border border-slate-300 text-slate-900"
                />
                <input
                  type="text"
                  value={appSubtitle}
                  onChange={(e) => setAppSubtitle(e.target.value)}
                  placeholder="Subjudul Dashboard..."
                  className="w-full px-2.5 py-0.5 text-[11px] rounded bg-white border border-slate-300 text-slate-700"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditingHeader(false);
                  notify("success", "Judul dashboard atas berhasil diperbarui.");
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Selesai
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 group">
              <div className="sipa-badge-fun text-white text-[10.5px] font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1">
                {appBadge}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1
                    onClick={() => setIsEditingHeader(true)}
                    title="Klik untuk mengedit judul dashboard atas"
                    className={`text-base font-extrabold tracking-tight leading-tight cursor-pointer hover:underline decoration-indigo-500 ${darkChrome ? "text-white" : "text-slate-900"}`}
                  >
                    {appTitle}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setIsEditingHeader(true)}
                    title="Edit tulisan judul dashboard"
                    className="p-1 rounded-md bg-slate-100 hover:bg-indigo-100 text-indigo-700 transition"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <p
                    onClick={() => setIsEditingHeader(true)}
                    className={`text-[11px] cursor-pointer ${darkChrome ? "text-slate-400" : "text-slate-500"}`}
                  >
                    {appSubtitle}
                  </p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      darkChrome
                        ? "bg-indigo-950/80 text-indigo-200 border-indigo-700/70"
                        : "bg-indigo-50 text-indigo-800 border-indigo-200"
                    }`}
                  >
                    By Pa Anzar
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                darkChrome
                  ? "bg-slate-800/90 text-slate-200 border-slate-700"
                  : "bg-white/90 text-slate-700 border-slate-200"
              }`}
              title="Waktu Indonesia Barat (WIB) - Real-time"
            >
              <WibClock darkChrome={darkChrome} variant="header" />
            </div>

            <button
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              className={`sipa-btn-fun p-2 rounded-xl text-xs font-semibold border transition flex items-center justify-center ${
                focusMode
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : darkChrome
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600"
                  : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
              title={focusMode ? "Keluar dari Mode Fokus (tampilkan sidebar & ringkasan)" : "Aktifkan Mode Fokus (maksimalkan ruang editor dokumen)"}
              aria-label={focusMode ? "Keluar dari Mode Fokus" : "Aktifkan Mode Fokus"}
            >
              {focusMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDarkChrome((prev) => !prev)}
              className={`sipa-btn-fun px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                darkChrome
                  ? "bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-600"
                  : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
              title="Ubah tema area kerja (kertas dokumen tetap putih agar akurat saat dicetak)"
            >
              {darkChrome ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkChrome ? "Terang" : "Gelap"}
            </button>

            <button
              type="button"
              onClick={() => setShowKeyModal(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                activeKeyCount > 0
                  ? "bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200"
                  : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 font-bold"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              {activeKeyCount > 0 ? `${activeKeyCount} Mesin AI` : "Atur API Key"}
            </button>

            <button
              type="button"
              onClick={() => setShowCoverModal(true)}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 flex items-center gap-1.5 transition"
              title="Buat & cetak sampul perangkat pembelajaran ukuran A4 dengan logo sekolah"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Cetak Cover A4
            </button>

            <button
              type="button"
              onClick={handleResetWorkspace}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition"
              title="Mulai perangkat mata pelajaran baru"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Baru
            </button>

            <button
              type="button"
              onClick={() => {
                autoSaveCurrentProjectToLocal();
                setShowHistoryDrawer(true);
              }}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition"
              title="Buka kembali pekerjaan yang sudah tersimpan otomatis"
            >
              <History className="w-3.5 h-3.5" />
              Tersimpan ({localProjects.length + historyList.length})
            </button>

            <button
              type="button"
              onClick={handleExportProjectJson}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 transition"
              title="Ekspor seluruh data perangkat ke file JSON"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>

            <label
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 flex items-center gap-1.5 transition cursor-pointer"
              title="Impor data perangkat dari file JSON"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportProjectJson}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleDownloadCurrentWord}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-2xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              Word (.docx)
            </button>

            <button
              type="button"
              onClick={handleDownloadBundleWord}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-2xs transition"
              title="Gabungkan seluruh dokumen yang sudah disusun menjadi 1 file Word"
            >
              <Package className="w-3.5 h-3.5" />
              Paket ({completedCount}/{DOC_TABS.length})
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF
            </button>

            {authLoading ? null : user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 transition"
                title={user.email || ""}
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            ) : hasFirebaseConfig ? (
              <button
                type="button"
                onClick={handleLoginGoogle}
                className="sipa-btn-fun px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 transition"
              >
                Masuk Google
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {activeKeyCount === 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950">
          <div className="max-w-[1480px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Langkah Awal:</strong> Aplikasi ini menggunakan API Key masing-masing guru. Silakan{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-indigo-800 underline inline-flex items-center gap-0.5 hover:text-indigo-950"
                >
                  ambil Google Gemini API Key gratis di sini
                  <ExternalLink className="w-3 h-3" />
                </a>
                , lalu tempelkan ke menu pengaturan.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowKeyModal(true)}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shrink-0"
            >
              Masukkan API Key
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div
          className={`sipa-pop-in px-4 py-2 text-xs font-semibold flex items-center justify-between gap-2 border-b ${
            statusMsg.type === "error"
              ? "bg-rose-50 text-rose-800 border-rose-200"
              : statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-indigo-50 text-indigo-900 border-indigo-200"
          }`}
        >
          <div className="flex items-center gap-2 max-w-[1480px] mx-auto w-full">
            {statusMsg.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="flex-1">{statusMsg.text}</span>
            <button
              type="button"
              onClick={() => setStatusMsg(null)}
              className="text-[11px] underline ml-2"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* === COLLAPSIBLE BENTO DASHBOARD (RINGKASAN STATUS & PROGRES) === */}
      {!focusMode && (
      <div className={`border-b px-4 py-2 transition-colors ${darkChrome ? "bg-slate-900/70 border-slate-800" : "bg-white/80 border-slate-200/80"}`}>
        <div className="max-w-[1480px] mx-auto space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBentoOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition ${
                  darkChrome
                    ? "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200"
                }`}
              >
                {bentoOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                Ringkasan Bento ({completedCount}/{DOC_TABS.length})
              </button>
              <span className={`text-[11px] font-medium ${darkChrome ? "text-slate-400" : "text-slate-600"}`}>
                {namaSekolah.trim() || "Satuan Pendidikan"} • {mataPelajaran.trim() || "Mata Pelajaran"} ({kelas})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowSetupModal((prev) => !prev)}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-2xs transition shrink-0"
            >
              {showSetupModal ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Sembunyikan Pengaturan
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Edit Data &amp; Identitas
                </>
              )}
            </button>
          </div>

          {bentoOpen && (
            <div className="sipa-pop-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 pb-1">
              <div className={`rounded-xl border p-2.5 ${darkChrome ? "bg-slate-800/90 border-slate-700" : "bg-white border-slate-200/90 shadow-2xs"}`}>
                <div className={`text-[10px] font-bold uppercase tracking-wide ${darkChrome ? "text-indigo-300" : "text-indigo-700"}`}>
                  Identitas &amp; Fase
                </div>
                <div className={`text-xs font-extrabold truncate mt-0.5 ${darkChrome ? "text-white" : "text-slate-900"}`}>
                  {namaSekolah.trim() || "Belum Diisi"}
                </div>
                <div className={`text-[10.5px] truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                  {mataPelajaran.trim() || "Mata Pelajaran"} • {fase}
                </div>
              </div>

              <div className={`rounded-xl border p-2.5 ${darkChrome ? "bg-slate-800/90 border-slate-700" : "bg-white border-slate-200/90 shadow-2xs"}`}>
                <div className={`text-[10px] font-bold uppercase tracking-wide ${darkChrome ? "text-teal-300" : "text-teal-700"}`}>
                  Alokasi JP Aktif
                </div>
                <div className={`text-xs font-extrabold mt-0.5 ${darkChrome ? "text-white" : "text-slate-900"}`}>
                  Sem 1: {jpSemester1} | Sem 2: {jpSemester2}
                </div>
                <div className={`text-[10.5px] truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                  {semester}
                </div>
              </div>

              <div className={`rounded-xl border p-2.5 ${darkChrome ? "bg-slate-800/90 border-slate-700" : "bg-white border-slate-200/90 shadow-2xs"}`}>
                <div className={`text-[10px] font-bold uppercase tracking-wide ${darkChrome ? "text-emerald-300" : "text-emerald-700"}`}>
                  Progres Paket ({Math.round((completedCount / DOC_TABS.length) * 100)}%)
                </div>
                <div className={`text-xs font-extrabold mt-0.5 ${darkChrome ? "text-white" : "text-slate-900"}`}>
                  {completedCount} dari {DOC_TABS.length} Dokumen Siap
                </div>
                <div className={`w-full h-1.5 rounded-full mt-1.5 overflow-hidden ${darkChrome ? "bg-slate-700" : "bg-slate-200"}`}>
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.round((completedCount / DOC_TABS.length) * 100)}%` }}
                  />
                </div>
              </div>

              <div className={`rounded-xl border p-2.5 ${darkChrome ? "bg-slate-800/90 border-slate-700" : "bg-white border-slate-200/90 shadow-2xs"}`}>
                <div className={`text-[10px] font-bold uppercase tracking-wide ${darkChrome ? "text-amber-300" : "text-amber-700"}`}>
                  Tujuan Pembelajaran &amp; AI
                </div>
                <div className={`text-xs font-extrabold mt-0.5 ${darkChrome ? "text-white" : "text-slate-900"}`}>
                  {activeTpEntries.length} TP Aktif • {activeKeyCount > 0 ? `${activeKeyCount} API Aktif` : "Belum Ada API"}
                </div>
                <div className={`text-[10.5px] truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                  Level: {activeLevelBadgeText}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* === TATA LETAK 3-ZONA (ZONA 2: SIDEBAR KIRI 9 MODUL | ZONA 3: AREA KERJA KANAN) === */}
      <div className={`flex-1 w-full mx-auto flex flex-col lg:flex-row min-w-0 ${focusMode ? "max-w-[1600px]" : "max-w-[1540px]"}`}>
        {!focusMode && (
          <aside
            className={`hidden lg:flex flex-col w-60 shrink-0 border-r p-3 gap-2 sticky top-[61px] h-[calc(100vh-61px)] overflow-y-auto transition-colors ${
              darkChrome
                ? "bg-slate-900/95 border-slate-800 text-slate-200"
                : "bg-slate-50/90 border-slate-200/80 text-slate-800"
            }`}
          >
            <div className="px-2 pt-1 pb-2 border-b border-slate-200/70 dark:border-slate-800">
              <div className={`text-[10px] font-extrabold uppercase tracking-wider ${darkChrome ? "text-indigo-300" : "text-indigo-700"}`}>
                Navigasi {DOC_TABS.length} Modul
              </div>
              <div className={`text-[11px] font-semibold mt-0.5 truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                {completedCount}/{DOC_TABS.length} Dokumen Siap ({Math.round((completedCount / DOC_TABS.length) * 100)}%)
              </div>
              <div className={`w-full h-1.5 rounded-full mt-1.5 overflow-hidden ${darkChrome ? "bg-slate-800" : "bg-slate-200"}`}>
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((completedCount / DOC_TABS.length) * 100)}%` }}
                />
              </div>
            </div>

            <nav className="flex flex-col gap-1 flex-1" aria-label="Daftar Modul SiPerangkat AI">
              <button
                type="button"
                onClick={() => setShowSetupModal((prev) => !prev)}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 transition border ${
                  showSetupModal
                    ? darkChrome
                      ? "bg-indigo-600/90 text-white border-indigo-500 shadow-sm"
                      : "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : darkChrome
                    ? "bg-slate-800/70 text-slate-200 border-slate-700/70 hover:bg-slate-800 hover:border-slate-600"
                    : "bg-white/90 text-slate-700 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300"
                }`}
                title="Tampilkan atau sembunyikan pengaturan identitas sekolah, JP, CP, lingkup materi, KKO & profil lulusan"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Data &amp; Identitas</span>
                </span>
              </button>
              {DOC_TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                const hasAnyDoc = Boolean(supervisiDocs[t.id] || templateDocs[t.id]);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 transition border ${
                      isActive
                        ? darkChrome
                          ? "bg-indigo-600/90 text-white border-indigo-500 shadow-sm"
                          : "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : darkChrome
                        ? "bg-slate-800/70 text-slate-200 border-slate-700/70 hover:bg-slate-800 hover:border-slate-600"
                        : "bg-white/90 text-slate-700 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t.label}</span>
                    </span>
                    {hasAnyDoc && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isActive ? "bg-emerald-300" : "bg-emerald-500"
                        }`}
                        title="Dokumen sudah tersedia"
                      />
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowKopModal(true)}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 transition border ${
                  darkChrome
                    ? "bg-slate-800/70 text-slate-200 border-slate-700/70 hover:bg-slate-800 hover:border-slate-600"
                    : "bg-white/90 text-slate-700 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300"
                }`}
                title="Atur kop surat sekolah (logo kiri/kanan, instansi, alamat & garis pembatas) untuk semua dokumen"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Kop Sekolah</span>
                </span>
                {kopConfig.enabled && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0 bg-emerald-500"
                    title="Kop Sekolah aktif"
                  />
                )}
              </button>
            </nav>
          </aside>
        )}

        {/* === ZONA 3: AREA UTAMA KANAN (TAB RESPONSIF + KONTROL + EDITOR A4) === */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className={`border-b px-4 pt-2 pb-1.5 flex flex-wrap items-center justify-between gap-2 transition-colors ${!focusMode ? "lg:hidden" : ""} ${darkChrome ? "bg-slate-900/80 border-slate-800" : "bg-white/90 border-slate-200/80"}`}>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {DOC_TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                const hasAnyDoc = Boolean(supervisiDocs[t.id] || templateDocs[t.id]);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`sipa-tab-fun px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 whitespace-nowrap border ${
                      isActive
                        ? `${(TAB_ACCENT_META[t.id] || TAB_ACCENT_META.tp).active} border-transparent scale-[1.02]`
                        : darkChrome
                        ? "bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700"
                        : `${(TAB_ACCENT_META[t.id] || TAB_ACCENT_META.tp).pill} hover:brightness-95`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                    {hasAnyDoc && (
                      <span
                        className={`w-2 h-2 rounded-full inline-block ${
                          isActive ? "bg-emerald-300" : "bg-emerald-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <div className={`text-[11px] font-bold pb-2 ${darkChrome ? "text-indigo-200" : "text-indigo-900"}`}>
              {DOC_TABS.length} Dokumen Terintegrasi (Kaldik → TP → ATP → Prota → Promes → KKTP → RPM → LKPD → Materi → Bank Soal → Kisi-Kisi → Kartu Soal)
            </div>
          </div>

          <div className={`sipa-control-panel border-b p-4 space-y-3 transition-colors ${darkChrome ? "bg-slate-900/60 border-slate-800" : "bg-slate-50/90 border-slate-200/80"}`}>
            {activeTab === "kaldik" && (
              <div className="space-y-3 text-xs text-slate-800">
                <div className="bg-white border border-indigo-200/80 rounded-xl p-3.5 shadow-2xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-indigo-950">
                        Kalender Pendidikan (Kaldik) — Penentuan Awal Alokasi JP Tahunan
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Jumlah minggu dibaca otomatis dari Tahun Ajaran <strong>{kaldikResult.tahunPelajaran}</strong>. Kegiatan 1 minggu penuh menjadi Minggu Tidak Efektif (T); kurang dari 1 minggu hanya ditandai harinya (Parsial).
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyKaldikToJp(false)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs"
                      >
                        Sinkronkan JP ke TP/ATP/Prota
                      </button>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={handleGenerateKaldikAiAnalysis}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-900 hover:bg-indigo-800 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-2xs"
                      >
                        {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        Simpulkan Kaldik dengan AI
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Tahun Ajaran (Ubah di sini / Identitas)</label>
                      <input
                        type="text"
                        value={tahunPelajaran}
                        onChange={(e) => setTahunPelajaran(e.target.value)}
                        placeholder="2026/2027"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Hari Efektif / Minggu</label>
                      <select
                        value={kaldikDaysPerWeek}
                        onChange={(e) => setKaldikDaysPerWeek(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
                      >
                        <option value={5}>5 Hari Sekolah (Senin–Jumat)</option>
                        <option value={6}>6 Hari Sekolah (Senin–Sabtu)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">JP Mata Pelajaran / Minggu</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={kaldikJpPerWeek}
                        onChange={(e) => setKaldikJpPerWeek(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Aturan Minggu Lintas-Bulan</label>
                      <select
                        value={kaldikCrossMonthMode}
                        onChange={(e) => setKaldikCrossMonthMode(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
                      >
                        <option value="majority">Mayoritas Hari Sekolah</option>
                        <option value="monday">Ikut Hari Senin</option>
                        <option value="per_month">Hitung di Masing-masing Bulan</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5">
                      <div className="text-[10.5px] font-bold text-indigo-800">Semester 1 (Juli–Desember)</div>
                      <div className="text-lg font-extrabold text-indigo-950">{kaldikResult.sem1.jp} JP</div>
                      <div className="text-[10px] text-slate-600">
                        {kaldikResult.sem1.effectiveWeeks} mgg efektif · {kaldikResult.sem1.nonEffectiveWeeks} mgg tidak efektif · {kaldikResult.sem1.partialMarkedDays} hari parsial
                      </div>
                    </div>
                    <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-2.5">
                      <div className="text-[10.5px] font-bold text-violet-800">Semester 2 (Januari–Juni)</div>
                      <div className="text-lg font-extrabold text-violet-950">{kaldikResult.sem2.jp} JP</div>
                      <div className="text-[10px] text-slate-600">
                        {kaldikResult.sem2.effectiveWeeks} mgg efektif · {kaldikResult.sem2.nonEffectiveWeeks} mgg tidak efektif · {kaldikResult.sem2.partialMarkedDays} hari parsial
                      </div>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
                      <div className="text-[10.5px] font-bold text-emerald-800">Total 1 Tahun Ajaran</div>
                      <div className="text-lg font-extrabold text-emerald-950">{kaldikResult.annual.jp} JP</div>
                      <div className="text-[10px] text-emerald-800">
                        {kaldikResult.annual.effectiveWeeks} mgg efektif ({kaldikResult.annual.totalEffectiveDays} hari efektif)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-indigo-200/80 rounded-xl p-3.5 shadow-2xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-indigo-950">Input Manual Rentang Tanggal Kegiatan / Hari Penting Sekolah</div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="text"
                        value={kaldikRegionLabel}
                        onChange={(e) => setKaldikRegionLabel(e.target.value)}
                        placeholder="Label Daerah / Sekolah (opsional)"
                        className="px-2.5 py-1 text-[11px] border border-slate-300 rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleLoadNationalHolidays}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200"
                      >
                        Muat Libur Nasional
                      </button>
                      <button
                        type="button"
                        onClick={handleExportKaldikPreset}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200"
                      >
                        Ekspor JSON
                      </button>
                      <input
                        ref={kaldikImportInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportKaldikPreset}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => kaldikImportInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
                      >
                        Impor JSON
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveAsGlobalKaldik}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-2xs"
                        title="Kunci Kaldik ini agar otomatis terpakai di semua kerjaan / mapel baru"
                      >
                        Simpan sbg Kaldik Global
                      </button>
                      <button
                        type="button"
                        onClick={handleLoadFromGlobalKaldik}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200"
                        title="Tarik ulang Kaldik Global yang sudah dikunci"
                      >
                        Muat Kaldik Global
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      value={kaldikDraftEvent.title}
                      onChange={(e) => setKaldikDraftEvent((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Nama kegiatan (mis. STS, MPLS, Libur)"
                      className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <input
                      type="date"
                      value={kaldikDraftEvent.startDate}
                      onChange={(e) => setKaldikDraftEvent((p) => ({ ...p, startDate: e.target.value }))}
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <input
                      type="date"
                      value={kaldikDraftEvent.endDate}
                      onChange={(e) => setKaldikDraftEvent((p) => ({ ...p, endDate: e.target.value }))}
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <div className="flex gap-1.5">
                      <select
                        value={kaldikDraftEvent.category}
                        onChange={(e) => setKaldikDraftEvent((p) => ({ ...p, category: e.target.value }))}
                        className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded-lg bg-white"
                      >
                        {Object.entries(KALDIK_CATEGORY_META).map(([k, meta]) => (
                          <option key={k} value={k}>{meta.label}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleSaveKaldikEvent}
                        className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                      >
                        {editingKaldikEventId ? "Simpan" : "Tambah"}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {kaldikEvents.map((ev) => {
                      const meta = KALDIK_CATEGORY_META[ev.category] || KALDIK_CATEGORY_META.kegiatan;
                      return (
                        <span key={ev.id} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${meta.badge}`}>
                          <strong>{ev.title}</strong> ({ev.startDate} s.d. {ev.endDate})
                          <button type="button" onClick={() => handleStartEditKaldikEvent(ev)} title="Edit kegiatan" className="font-bold opacity-70 hover:opacity-100">✎</button>
                          <button type="button" onClick={() => handleRemoveKaldikEvent(ev.id)} title="Hapus kegiatan" className="font-bold opacity-70 hover:opacity-100">×</button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "tp" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 text-xs text-slate-700 shadow-2xs">
                <span className="font-bold text-indigo-950">Standar Pemerintah (Permendikbudristek No. 12/2024 &amp; BSKAP Kemendikdasmen): </span>
                {annualModeActive ? (
                  <>
                    Mode <strong>Semester 1 &amp; 2 (Tahunan)</strong> aktif: Matriks TP otomatis memetakan Ruang Lingkup Materi Semester 1 (<strong>{jpSemester1}</strong>) &amp; Semester 2 (<strong>{jpSemester2}</strong>) sesuai <strong>Level Kognitif ({activeLevelBadgeText})</strong>.
                  </>
                ) : (
                  <>
                    Memuat Rujukan Regulasi, Pemetaan CP Fase, Perumusan TP Operasional sesuai <strong>Level Kognitif ({activeLevelBadgeText})</strong>, Prinsip Deep Learning, &amp; Pengesahan Kepala Sekolah. Anda juga dapat langsung memakai <strong>TP Manual</strong> dari menu Pengaturan.
                  </>
                )}
              </div>
            )}

            {activeTab === "atp" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 text-xs text-slate-700 shadow-2xs">
                <span className="font-bold text-indigo-950">Standar Pemerintah (Permendikbudristek No. 16/2022 &amp; PPA): </span>
                Terhubung otomatis ke seluruh daftar TP{annualModeActive ? ` (Semester 1 = ${jpSemester1} dan Semester 2 = ${jpSemester2} berurutan lengkap dengan rekapitulasi total JP per semester & setahun)` : " (baik hasil AI maupun TP Manual)"}. Memuat Rasional Alur, Matriks ATP (<em>Memahami–Mengaplikasikan–Merefleksikan</em>), Rencana Asesmen, &amp; Rekapitulasi JP.
              </div>
            )}

            {/* === PEMBARUAN #5: INPUT TP MANUAL SEMESTER 1 & 2 KHUSUS TAB PROTA === */}
            {activeTab === "prota" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 space-y-2.5 text-xs text-slate-700 shadow-2xs">
                <div>
                  <span className="font-bold text-indigo-950">
                    Program Tahunan (Prota — Permendikbudristek No. 16/2022 &amp; No. 12/2024):{" "}
                  </span>
                  Jika pada awal tahun ajaran Anda baru menyusun TP 1 semester di Tab 1, tempelkan daftar TP Semester 1 dan Semester 2 di bawah ini (1 baris = 1 TP) agar distribusi Prota 1 tahun langsung tersusun utuh.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-extrabold text-indigo-950">
                        TP Manual Semester 1 (Ganjil) — Opsional
                      </label>
                      <span className="text-[10px] font-bold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full">
                        {jpSemester1 || DEFAULT_JP_SEM_1}
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={protaTpSem1Input}
                      onChange={(e) => setProtaTpSem1Input(e.target.value)}
                      placeholder="Kosongkan jika sudah otomatis dari Tab 1, atau tempel TP Semester 1 di sini (1 baris = 1 TP)..."
                      className="w-full px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                    />
                  </div>

                  <div className="bg-violet-50/70 border border-violet-200 rounded-xl p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-extrabold text-violet-950">
                        TP Manual Semester 2 (Genap) — Opsional
                      </label>
                      <span className="text-[10px] font-bold text-violet-800 bg-violet-100 px-2 py-0.5 rounded-full">
                        {jpSemester2 || DEFAULT_JP_SEM_2}
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={protaTpSem2Input}
                      onChange={(e) => setProtaTpSem2Input(e.target.value)}
                      placeholder="Tempelkan daftar TP Semester 2 di sini (1 baris = 1 TP) agar Prota lengkap 2 semester..."
                      className="w-full px-2.5 py-1.5 text-xs border border-violet-200 rounded-lg bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "promes" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 space-y-2 text-xs text-slate-700 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-indigo-950">Program Semester (Promes): </span>
                    Pilih cakupan semester Promes yang ingin disusun (menggunakan alokasi <strong>{jpSemester1}</strong> untuk Semester 1 dan <strong>{jpSemester2}</strong> untuk Semester 2):
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSyncKaldikToPromes(promesScope)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-2xs shrink-0"
                    title="Bangun matriks minggu efektif & distribusi JP di Promes langsung dari data Kaldik"
                  >
                    Sinkronkan Langsung dari Kaldik
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: "sem1",
                      title: `1. Promes Semester 1 (${jpSemester1})`,
                      desc: "Memetakan TP Semester 1 (Ganjil) ke pekan efektif Juli–Desember.",
                    },
                    {
                      id: "sem2",
                      title: `2. Promes Semester 2 (${jpSemester2})`,
                      desc: "Memetakan TP Semester 2 (Genap) ke pekan efektif Januari–Juni.",
                    },
                    {
                      id: "both",
                      title: "3. Promes Lengkap 2 Semester (Juli–Juni)",
                      desc: "Menyusun Promes Semester 1 & Semester 2 sekaligus dalam 1 dokumen.",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPromesScope(opt.id)}
                      className={`text-left p-2.5 rounded-xl border transition ${
                        promesScope === opt.id
                          ? "border-indigo-900 bg-indigo-50 ring-2 ring-indigo-900/15"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      <div className="text-[11px] font-bold text-indigo-950">{opt.title}</div>
                      <div className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                        {opt.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* === PEMBARUAN #6: PENDEKATAN KKTP DENGAN DESKRIPSI FORMAT BERBEDA === */}
            {activeTab === "kktp" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 space-y-2 text-xs shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-indigo-950">
                    Pendekatan Resmi KKTP (Permendikbudristek No. 21/2022):
                  </span>
                  <select
                    value={pendekatanKktp}
                    onChange={(e) => setPendekatanKktp(e.target.value)}
                    className="px-2.5 py-1.5 border border-indigo-300 rounded-lg text-xs bg-indigo-50/40 font-semibold text-indigo-950"
                  >
                    {PENDEKATAN_KKTP_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  {pendekatanKktp === "Rubrik Penilaian" && (
                    <span>
                      <strong>Format Rubrik Penilaian:</strong> Menghasilkan tabel rubrik kualitatif 4 tingkat (<em>Baru Berkembang, Layak, Cakap, Mahir</em>) per aspek penilaian untuk setiap TP (tanpa tabel interval persentase).
                    </span>
                  )}
                  {pendekatanKktp === "Deskripsi Kriteria" && (
                    <span>
                      <strong>Format Deskripsi Kriteria:</strong> Menghasilkan daftar indikator unjuk kerja teramati dengan kolom centang biner <em>Terpenuhi (✓) / Belum Terpenuhi (✓)</em> untuk setiap TP (tanpa skor angka 1–4 maupun interval nilai).
                    </span>
                  )}
                  {pendekatanKktp === "Interval Nilai" && (
                    <span>
                      <strong>Format Interval Nilai:</strong> Menghasilkan 4 rentang persentase nilai (<em>0–40%, 41–65%, 66–85%, 86–100%</em>), bobot skor instrumen per TP, rumus nilai akhir, dan ambang tuntas minimal 66%.
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* === PEMBARUAN #7: INFO TAB 8 MATERI PEMBELAJARAN, GLOSARIUM & DAFTAR PUSTAKA === */}
            {activeTab === "materi" && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 text-xs text-slate-700 shadow-2xs">
                <span className="font-bold text-indigo-950">
                  Bahan Ajar &amp; Referensi Lengkap (Materi Pembelajaran + Glosarium + Daftar Pustaka):{" "}
                </span>
                Menyusun uraian materi ajar terstruktur per TP (konsep inti, contoh nyata, ringkasan poin penting), <strong>Glosarium</strong> istilah kunci beserta definisi operasional, dan <strong>Daftar Pustaka</strong> baku (regulasi Kemendikdasmen/BSKAP, buku teks resmi, dan sumber pendukung).
              </div>
            )}

            {(activeTab === "kisikisi" || activeTab === "banksoal" || activeTab === "kartusoal" || activeTab === "ringkasan_materi") && (
              <div className="bg-white border border-orange-200/90 rounded-xl p-3.5 space-y-3 shadow-2xs text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-100 pb-2">
                  <div className="font-bold text-orange-950 flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-orange-600" />
                    Konfigurasi Asesmen (Kisi-Kisi, Bank Soal &amp; Kartu Soal)
                  </div>
                  <div className="flex items-center gap-2">
                    {(activeTab === "kisikisi" || activeTab === "kartusoal" || activeTab === "ringkasan_materi") && (
                      <button
                        type="button"
                        onClick={handleAmbilDariBankSoal}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-2.5 py-1 text-[11px] font-bold shadow-2xs transition cursor-pointer"
                        title="Ambil data soal yang sudah ada dari menu Bank Soal tanpa mengisi ulang"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        Ambil Data dari Bank Soal
                      </button>
                    )}
                    {(activeTab === "banksoal" || activeTab === "kartusoal" || activeTab === "ringkasan_materi") && (
                      <button
                        type="button"
                        onClick={handleAmbilDariKisiKisi}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 text-[11px] font-bold shadow-2xs transition cursor-pointer"
                        title="Ambil data dari menu Kisi-Kisi tanpa mengisi ulang"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        Ambil Data dari Kisi-Kisi
                      </button>
                    )}
                    <span className="text-[11px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                      Total: {Number(asesmenJumlahPG) + Number(asesmenJumlahIsian) + Number(asesmenJumlahUraian)} Soal
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Jenis Asesmen</label>
                    <select
                      value={asesmenJenis}
                      onChange={(e) => setAsesmenJenis(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    >
                      <option>Asesmen Formatif / Ulangan Harian (UH)</option>
                      <option>Sumatif Tengah Semester (STS)</option>
                      <option>Sumatif Akhir Semester (SAS)</option>
                      <option>Sumatif Akhir Tahun (SAT)</option>
                      <option>Asesmen Sumatif Lingkup Materi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Alokasi Waktu</label>
                    <input
                      type="text"
                      value={asesmenDurasi}
                      onChange={(e) => setAsesmenDurasi(e.target.value)}
                      placeholder="90 Menit"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Proporsi Kognitif</label>
                    <input
                      type="text"
                      value={asesmenProporsiKognitif}
                      onChange={(e) => setAsesmenProporsiKognitif(e.target.value)}
                      placeholder="30% LOTS / 40% MOTS / 30% HOTS"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Hari / Tanggal</label>
                    <input
                      type="text"
                      value={asesmenTanggal}
                      onChange={(e) => setAsesmenTanggal(e.target.value)}
                      placeholder="Opsional"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Pilihan Ganda (PG)</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={asesmenJumlahPG}
                      onChange={(e) => setAsesmenJumlahPG(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Opsi PG</label>
                    <select
                      value={asesmenOpsiPG}
                      onChange={(e) => setAsesmenOpsiPG(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    >
                      <option value={3}>3 Opsi (A–C / SD Rendah)</option>
                      <option value={4}>4 Opsi (A–D / SD)</option>
                      <option value={5}>5 Opsi (A–E / SMP–SMA)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Isian Singkat</label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={asesmenJumlahIsian}
                      onChange={(e) => setAsesmenJumlahIsian(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Uraian / Esai</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={asesmenJumlahUraian}
                      onChange={(e) => setAsesmenJumlahUraian(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={asesmenIncludeKunci}
                    onChange={(e) => setAsesmenIncludeKunci(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>Sertakan <strong>Kunci Jawaban &amp; Pedoman Penskoran</strong> di halaman terpisah (Bank Soal)</span>
                </label>
                {activeTab === "banksoal" && (
                  <div className="border-t border-orange-100 pt-3 mt-2 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-bold text-slate-800">
                          Daftar Materi Acuan Pembuatan Soal (10 Kolom)
                        </div>
                        <p className="text-[10.5px] text-slate-500">
                          Isi materi/pokok bahasan di bawah ini (boleh sebagian atau seluruhnya) sebagai acuan utama mesin AI saat menyusun butir soal.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBankSoalMateri(Array(10).fill(""))}
                        className="text-[10.5px] font-semibold text-orange-700 hover:text-orange-800 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-md px-2 py-1 transition cursor-pointer"
                      >
                        Kosongkan Semua
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {bankSoalMateri.map((val, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <span className="w-6 h-6 shrink-0 rounded-md bg-orange-50 border border-orange-200 text-orange-800 text-[10.5px] font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setBankSoalMateri((prev) =>
                                prev.map((item, i) => (i === idx ? nextVal : item))
                              );
                            }}
                            placeholder={`Materi ${idx + 1} (mis. pokok bahasan / indikator)`}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-orange-400 outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {(activeTab === "rpm" || activeTab === "lkpd") && (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-3 space-y-2.5 shadow-2xs">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div className="md:col-span-1">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <label className="block text-[11px] font-bold text-slate-700">
                        TP Acuan (Kolom KKO Langsung)
                      </label>
                      <div className="flex items-center gap-1">
                        {activeTpEntries.length > 0 && (
                          <span className="text-[10px] font-bold text-indigo-800 bg-indigo-100 px-1.5 py-0.5 rounded">
                            {activeTpEntries.length} TP
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const activeTpHtml =
                              activeDocModeByTab?.tp === "template"
                                ? templateDocs?.tp || supervisiDocs?.tp || ""
                                : supervisiDocs?.tp || templateDocs?.tp || "";
                            const freshFromHtml = extractTpListFromHtml(activeTpHtml, semester);
                            const freshFromManual = parseManualTpEntries(manualTpInput, semester).map(
                              (e) => e.text
                            );
                            const fresh = freshFromHtml.length > 0 ? freshFromHtml : freshFromManual;
                            if (fresh.length > 0) {
                              setTpList(fresh);
                              setSelectedTpIndex(0);
                              notify(
                                "success",
                                `${fresh.length} TP acuan (${
                                  freshFromHtml.length > 0 ? "dari Tab 1 TP" : "dari TP Manual"
                                }) berhasil dimuat ke dropdown.`
                              );
                            } else {
                              notify(
                                "info",
                                "Belum ada TP yang dibuat. Susun TP di Tab 1 atau tulis TP Manual di menu Pengaturan."
                              );
                            }
                          }}
                          title="Segarkan daftar TP dari kolom Tujuan Pembelajaran (Ringkas, Dimulai Langsung KKO)"
                          className="text-[10px] font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-1.5 py-0.5 rounded"
                        >
                          Segarkan
                        </button>
                      </div>
                    </div>
                    <select
                      value={String(safeSelectedTpIndex)}
                      onChange={(e) => {
                        const parsedIdx = parseInt(e.target.value, 10);
                        setSelectedTpIndex(Number.isNaN(parsedIdx) ? 0 : parsedIdx);
                      }}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      {activeTpEntries.length === 0 ? (
                        <option value="0">Susun TP di Tab 1 atau isi TP Manual di kiri</option>
                      ) : (
                        activeTpEntries.map((tpEntry, idx) => {
                          const safeText = String(tpEntry?.text || "");
                          const badge = shortSemesterBadge(tpEntry?.semester);
                          return (
                            <option key={`tp_opt_${idx}`} value={String(idx)}>
                              {tpEntry?.code || `TP.${idx + 1}`} [{badge}]: {safeText.slice(0, 68)}
                              {safeText.length > 68 ? "..." : ""}
                            </option>
                          );
                        })
                      )}
                    </select>
                    {selectedTpEntry && selectedTpEntry.text && (
                      <p className="mt-1 text-[10px] text-slate-600 bg-slate-50 border border-slate-200 rounded px-2 py-1 leading-snug">
                        <strong>
                          Acuan Terpilih ({selectedTpEntry.semester}):
                        </strong>{" "}
                        {String(selectedTpEntry.text)}
                      </p>
                    )}
                  </div>

                  {activeTab === "rpm" ? (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Model Pembelajaran
                        </label>
                        <select
                          value={modelPembelajaran}
                          onChange={(e) => setModelPembelajaran(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          {MODEL_PEMBELAJARAN_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Jumlah Pertemuan (2–10)
                        </label>
                        <select
                          value={jumlahPertemuan}
                          onChange={(e) => setJumlahPertemuan(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          {JUMLAH_PERTEMUAN_OPTIONS.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Tingkat Diferensiasi Murid
                        </label>
                        <select
                          value={levelLkpd}
                          onChange={(e) => setLevelLkpd(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="Reguler / Standar Kelas">Reguler (Standar Kelas)</option>
                          <option value="Pendampingan / Scaffolding (Visual & Bertahap)">
                            Pendampingan / Scaffolding
                          </option>
                          <option value="Pengayaan / Tantangan HOTS">
                            Pengayaan / Tantangan HOTS
                          </option>
                        </select>
                      </div>
                      {lkpdType === "ilustrasi3d" && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Mesin Gambar Ilustrasi 3D
                          </label>
                          <select
                            value={modeGambar3d}
                            onChange={(e) => setModeGambar3d(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="hybrid">
                              Otomatis: Render 3D AI → Cadangan Isometrik 3D
                            </option>
                            <option value="ai3d">
                              Render 3D Fotorealistik (Gemini Image)
                            </option>
                            <option value="iso3d">
                              Vektor Isometrik 3D Tajam (Hemat Kuota)
                            </option>
                          </select>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {activeTab === "lkpd" && (
                  <div className="pt-1 space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Pilih Format / Jenis LKPD yang Akan Dibuat:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        {
                          id: "soal",
                          title: "1. LKPD Tulisan Soal & Latihan Bertingkat",
                          desc: "Lembar kerja terstruktur berisi wacana pemantik, isian konsep (Memahami), soal analisis (Mengaplikasikan), & refleksi.",
                        },
                        {
                          id: "ilustrasi3d",
                          title: "2. LKPD Gambar Ilustrasi 3D",
                          desc: "Menampilkan visual 3D edukatif (render 3D AI / diagram isometrik 3D berlapis bayangan), tabel pengamatan visual, & pelabelan objek.",
                        },
                        {
                          id: "projek",
                          title: "3. LKPD Berbasis Projek (PjBL)",
                          desc: "Panduan kerja kelompok: rumusan masalah nyata, alat & bahan, linimasa langkah pembuatan produk, lembar observasi, & rubrik.",
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLkpdType(opt.id)}
                          className={`text-left p-2.5 rounded-xl border transition ${
                            lkpdType === opt.id
                              ? "border-indigo-900 bg-indigo-50 ring-2 ring-indigo-900/15"
                              : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                          }`}
                        >
                          <div className="text-xs font-bold text-indigo-950">{opt.title}</div>
                          <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                            {opt.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white border border-indigo-200/80 rounded-xl p-3 space-y-2.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-800">
                    File Templat Baku ({activeTab.toUpperCase()}):
                  </span>
                  {templateFileNames[activeTab] ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold border border-amber-300">
                      {templateFileNames[activeTab]}
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">
                      Belum ada file templat khusus untuk {activeTab.toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={templateFileInputRef}
                    type="file"
                    accept=".docx,.pdf,.txt,.md,.html"
                    onChange={handleTemplateFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => templateFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Unggah Templat (.docx / .pdf / .txt)
                  </button>
                  {schoolTemplates[activeTab] && (
                    <button
                      type="button"
                      onClick={handleClearCurrentTemplate}
                      className="px-2 py-1 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Hapus Templat
                    </button>
                  )}
                </div>
                <p className="w-full text-[10px] text-amber-700 mt-1">
                  Catatan: Untuk PDF hasil scan atau terkompresi, hasil ekstraksi teks bisa terbatas—disarankan gunakan .docx atau .txt agar struktur lebih akurat.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerate("supervisi", false)}
                  className="sipa-btn-fun px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-md"
                >
                  {isGenerating && currentDocMode === "supervisi" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {activeTab === "lkpd"
                    ? "1. Susun LKPD Siswa Siap Cetak"
                    : activeTab === "materi"
                    ? "1. Susun Materi, Glosarium & Daftar Pustaka"
                    : activeTab === "kisikisi"
                    ? "1. Susun Kisi-Kisi Penulisan Soal"
                    : activeTab === "banksoal"
                    ? "1. Susun Naskah Bank Soal & Kunci"
                    : activeTab === "kartusoal"
                    ? "1. Susun Kartu Soal Resmi per Butir"
                    : activeTab === "ringkasan_materi"
                    ? "1. Susun Ringkasan Materi dari Bank Soal"
                    : "1. Susun Standar Pemerintah / Kemendikdasmen"}
                </button>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerate("template", false)}
                  className="sipa-btn-fun px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-md"
                >
                  {isGenerating && currentDocMode === "template" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  2. Susun Sesuai Templat Baku
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <input
                type="text"
                value={feedbackRevisi}
                onChange={(e) => setFeedbackRevisi(e.target.value)}
                placeholder="Catatan revisi (misal: Tambahkan soal HOTS / pertajam kegiatan inti / tambah istilah glosarium)..."
                className="flex-1 min-w-[220px] px-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
              />
              <button
                type="button"
                disabled={isGenerating || !currentDocHtml}
                onClick={() => handleGenerate(currentDocMode, true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-40 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Revisi AI
              </button>
            </div>
          </div>

          <div className="bg-slate-200/75 border-b border-slate-300 px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Versi Ditampilkan:</span>
              <button
                type="button"
                onClick={() => setModeForCurrentTab("supervisi")}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  currentDocMode === "supervisi"
                    ? "bg-indigo-900 text-white shadow-2xs"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Standar Pemerintah / Kemendikdasmen {supervisiDocs[activeTab] ? "✓" : ""}
              </button>
              <button
                type="button"
                onClick={() => setModeForCurrentTab("template")}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  currentDocMode === "template"
                    ? "bg-amber-600 text-white shadow-2xs"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Templat Baku {templateDocs[activeTab] ? "✓" : ""}
              </button>
            </div>
            <span className="text-[11px] text-slate-600">
              Dokumen dapat diedit langsung di lembar kerja sebelum diunduh atau dicetak.
            </span>
          </div>

            <style>{`
              .doc-paper h2 { text-align: center; font-size: 16px; text-transform: uppercase; color: #0f172a; border-bottom: 3px double #0f172a; padding-bottom: 10px; margin: 0 0 14px 0; }
              .doc-paper h2 small { display: block; font-size: 12px; font-weight: 600; color: #475569; text-transform: none; margin-top: 3px; }
              .doc-paper h3 { font-size: 13.5px; background: #eef2ff; color: #1e1b4b; border-left: 4px solid #312e81; padding: 6px 10px; margin: 20px 0 8px 0; text-transform: uppercase; }
              .doc-paper h4 { font-size: 12.5px; color: #0f766e; margin: 14px 0 6px 0; font-weight: 800; }
              .doc-paper p, .doc-paper li { font-size: 12.5px; line-height: 1.55; }
              .doc-paper table { width: 100%; border-collapse: collapse; margin: 10px 0 16px 0; font-size: 12px; }
              .doc-paper th, .doc-paper td { border: 1px solid #334155; padding: 7px 9px; vertical-align: top; text-align: left; }
              .doc-paper th { background: #e2e8f0; color: #0f172a; font-weight: 700; }
              .doc-paper ul, .doc-paper ol { margin: 4px 0; padding-left: 18px; }
              .doc-paper .lkpd-illustration-box { border: 1.5px solid #93c5fd; background: linear-gradient(180deg, #f8fafc 0%, #eff6ff 100%); border-radius: 10px; padding: 14px; margin: 12px 0; text-align: center; box-shadow: 0 4px 12px rgba(30,58,138,0.06); }
              .doc-paper .lkpd-illustration-box img { max-width: 100%; max-height: 360px; border-radius: 8px; box-shadow: 0 6px 16px rgba(15,23,42,0.12); margin: 0 auto; display: block; }
              .doc-paper .lkpd-illustration-box svg { max-width: 100%; height: auto; filter: drop-shadow(0 6px 10px rgba(15,23,42,0.12)); }
              .doc-paper .lkpd-img-caption { font-size: 11.5px; font-weight: 700; color: #1e3a8a; margin-top: 8px; }

/* === TAMPILAN BERWARNA & ANIMASI RINGAN (GPU-OPTIMIZED) === */
@keyframes sipaFloat {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  50% { transform: translate3d(0, -3px, 0) rotate(1deg); }
}
@keyframes sipaPopIn {
  0% { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.98); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes sipaWiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-3deg); }
  75% { transform: rotate(3deg); }
}


/* === OPSI A: KONTRAS TINGGI MODE GELAP (CHROME & MODAL) === */
.sipa-dark-chrome {
  background-color: #0b1220 !important;
}
.sipa-dark-chrome aside,
.sipa-dark-chrome header {
  border-color: rgba(51, 65, 85, 0.9) !important;
}
.sipa-dark-chrome [class*="fixed inset-0"] > div {
  background-color: #0f172a;
  color: #f1f5f9;
  border-color: #334155;
}

.sipa-dark-chrome {
  background-color: #0f172a;
  background-image:
    radial-gradient(circle at 10% 10%, rgba(79, 70, 229, 0.14), transparent 36%),
    radial-gradient(circle at 90% 18%, rgba(20, 184, 166, 0.10), transparent 34%);
}
.sipa-dark-chrome .sipa-control-panel .bg-white {
  background-color: rgba(30, 41, 59, 0.92) !important;
  border-color: rgba(71, 85, 105, 0.85) !important;
  color: #f1f5f9 !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-slate-50,
.sipa-dark-chrome .sipa-control-panel .bg-slate-50\/90,
.sipa-dark-chrome .sipa-control-panel .bg-slate-100,
.sipa-dark-chrome .sipa-control-panel .bg-slate-200,
.sipa-dark-chrome .sipa-control-panel .bg-slate-200\/75 {
  background-color: rgba(15, 23, 42, 0.8) !important;
  border-color: rgba(71, 85, 105, 0.75) !important;
  color: #e2e8f0 !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-indigo-50,
.sipa-dark-chrome .sipa-control-panel .bg-indigo-50\/40,
.sipa-dark-chrome .sipa-control-panel .bg-indigo-50\/70,
.sipa-dark-chrome .sipa-control-panel .bg-indigo-100 {
  background-color: rgba(49, 46, 129, 0.45) !important;
  border-color: rgba(99, 102, 241, 0.55) !important;
  color: #e0e7ff !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-teal-50,
.sipa-dark-chrome .sipa-control-panel .bg-teal-100 {
  background-color: rgba(19, 78, 74, 0.5) !important;
  border-color: rgba(45, 212, 191, 0.45) !important;
  color: #ccfbf1 !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-emerald-50\/70 {
  background-color: rgba(6, 78, 59, 0.45) !important;
  border-color: rgba(52, 211, 153, 0.45) !important;
  color: #d1fae5 !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-violet-50\/70,
.sipa-dark-chrome .sipa-control-panel .bg-violet-100 {
  background-color: rgba(76, 29, 149, 0.45) !important;
  border-color: rgba(167, 139, 250, 0.45) !important;
  color: #ede9fe !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-amber-100 {
  background-color: rgba(120, 53, 15, 0.55) !important;
  border-color: rgba(251, 191, 36, 0.45) !important;
  color: #fef3c7 !important;
}
.sipa-dark-chrome .sipa-control-panel .bg-rose-50,
.sipa-dark-chrome .sipa-control-panel .bg-rose-100 {
  background-color: rgba(136, 19, 55, 0.5) !important;
  border-color: rgba(251, 113, 133, 0.45) !important;
  color: #ffe4e6 !important;
}
.sipa-dark-chrome .sipa-control-panel input,
.sipa-dark-chrome .sipa-control-panel select,
.sipa-dark-chrome .sipa-control-panel textarea {
  background-color: #0f172a !important;
  border-color: #475569 !important;
  color: #f8fafc !important;
}
.sipa-dark-chrome .sipa-control-panel select option {
  background-color: #0f172a !important;
  color: #f8fafc !important;
}
.sipa-dark-chrome .sipa-control-panel input::placeholder,
.sipa-dark-chrome .sipa-control-panel textarea::placeholder {
  color: #94a3b8 !important;
}
.sipa-dark-chrome .sipa-control-panel label,
.sipa-dark-chrome .sipa-control-panel h3,
.sipa-dark-chrome .sipa-control-panel strong {
  color: #f1f5f9 !important;
}
.sipa-dark-chrome .sipa-control-panel .text-slate-500,
.sipa-dark-chrome .sipa-control-panel .text-slate-600,
.sipa-dark-chrome .sipa-control-panel .text-slate-700,
.sipa-dark-chrome .sipa-control-panel .text-slate-800 {
  color: #cbd5e1 !important;
}
.sipa-dark-chrome .sipa-control-panel .text-indigo-800,
.sipa-dark-chrome .sipa-control-panel .text-indigo-950 {
  color: #c7d2fe !important;
}
.sipa-dark-chrome .sipa-control-panel .text-teal-800 {
  color: #99f6e4 !important;
}
.sipa-dark-chrome .sipa-control-panel .text-emerald-800,
.sipa-dark-chrome .sipa-control-panel .text-emerald-950 {
  color: #a7f3d0 !important;
}
.sipa-dark-chrome .sipa-control-panel .text-violet-800,
.sipa-dark-chrome .sipa-control-panel .text-violet-950 {
  color: #ddd6fe !important;
}
.sipa-dark-chrome .sipa-control-panel .text-amber-700,
.sipa-dark-chrome .sipa-control-panel .text-amber-900 {
  color: #fde68a !important;
}
.sipa-dark-chrome .sipa-control-panel .text-rose-700,
.sipa-dark-chrome .sipa-control-panel .text-rose-800 {
  color: #fecdd3 !important;
}
.sipa-dark-chrome .sipa-control-panel .border-slate-200,
.sipa-dark-chrome .sipa-control-panel .border-slate-300,
.sipa-dark-chrome .sipa-control-panel .border-indigo-200,
.sipa-dark-chrome .sipa-control-panel .border-indigo-200\/80,
.sipa-dark-chrome .sipa-control-panel .border-violet-200 {
  border-color: rgba(71, 85, 105, 0.85) !important;
}
/* === MODE LEMBUT (SOFT NEUTRAL PALETTE) === */
.sipa-colorful-bg {
  background-color: #f4f6f9;
  background-image:
    radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.06), transparent 40%),
    radial-gradient(circle at 88% 85%, rgba(15, 118, 110, 0.05), transparent 42%);
  background-attachment: fixed;
}
.sipa-header-gradient {
  background: linear-gradient(110deg, #ffffff 0%, #f1f5f9 55%, #eef2ff 100%);
  contain: layout style;
}
.sipa-badge-fun {
  background: linear-gradient(135deg, #4338ca, #4f46e5, #0f766e);
  will-change: transform;
}
.sipa-pop-in {
  animation: sipaPopIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.sipa-btn-fun {
  transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.16s ease;
}
.sipa-btn-fun:hover:not(:disabled) {
  transform: translate3d(0, -2px, 0) scale(1.02);
  filter: brightness(1.04);
}
.sipa-btn-fun:active:not(:disabled) {
  transform: translate3d(0, 0, 0) scale(0.98);
}
.sipa-tab-fun {
  transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.16s ease, color 0.16s ease;
}
.sipa-tab-fun:hover {
  transform: translate3d(0, -2px, 0);
}
.sipa-tab-fun:hover svg {
  animation: sipaWiggle 0.42s ease;
}
.sipa-pill-fun {
  transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.sipa-pill-fun:hover {
  transform: translate3d(0, -1px, 0) scale(1.02);
}
@media (prefers-reduced-motion: reduce) {
  .sipa-badge-fun,
  .sipa-pop-in,
  .sipa-tab-fun:hover svg {
    animation: none !important;
  }
}

            `}</style>
          <div className="flex-1 overflow-y-auto p-6">

            <div className={`sipa-pop-in max-w-[980px] mx-auto bg-white text-slate-900 border border-slate-200/90 border-t-4 ${(TAB_ACCENT_META[activeTab] || TAB_ACCENT_META.tp).bar} rounded-2xl p-9 shadow-lg min-h-[620px] relative`}>
              {!currentDocHtml && (
                <div className="text-center py-20 px-4 text-slate-500 pointer-events-none select-none">
                  <p className="text-base font-bold text-indigo-950 mb-2">
                    Pratinjau Dokumen Perangkat Pembelajaran, LKPD &amp; Bahan Ajar
                  </p>
                  <p className="text-xs max-w-xl mx-auto leading-relaxed">
                    Lengkapi identitas sekolah, JP Semester 1 &amp; 2, serta Ruang Lingkup Materi masing-masing semester melalui tombol <strong>Pengaturan</strong>, lalu susun dokumen secara berurutan dari{" "}
                    <strong>Kaldik → TP → ATP → Prota → Promes → KKTP → Modul Ajar / RPM → LKPD Siswa → Materi, Glosarium &amp; Pustaka</strong>.
                    <br />
                    <br />
                    Gunakan tombol <strong>Cetak Cover A4</strong> di bagian atas kapan saja untuk mencetak sampul perangkat pembelajaran dengan logo sekolah Anda.
                  </p>
                </div>
              )}

              {kopConfig.enabled && (
                <div
                  onClick={() => setShowKopModal(true)}
                  title="Klik untuk mengedit pengaturan Kop Sekolah"
                  className="cursor-pointer hover:opacity-85 transition"
                  dangerouslySetInnerHTML={{
                    __html: buildKopSuratHtml(kopConfig, namaSekolah),
                  }}
                />
              )}

              {/* Toolbar Ringkas: Standar Format Terkunci (Calibri 11pt, A4), Tanda Tangan & Gaya Materi */}
              <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 print:hidden">
                <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700" title="Standar otomatis editor & ekspor Word (.docx)">
                  Standar: Calibri 11pt • Spasi 1.15 • A4
                </span>
                {lastAutoSavedAt && (
                  <span className="ml-auto order-last text-[10.5px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Tersimpan otomatis {lastAutoSavedAt}
                  </span>
                )}
                <label className="inline-flex items-center gap-1 cursor-pointer select-none ml-1">
                  <input
                    type="checkbox"
                    checked={isSignatureEnabledForTab(activeTab)}
                    onChange={(e) =>
                      setDocFormatConfig((p) => ({
                        ...p,
                        signatureOverrides: {
                          ...(p.signatureOverrides || {}),
                          [activeTab]: e.target.checked,
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Tanda Tangan</span>
                </label>

                <span className="mx-1 h-4 w-px bg-slate-300" />
                <span className="font-semibold text-slate-800">Gaya Materi:</span>
                <select
                  value={materiStyleConfig.ringkas}
                  onChange={(e) => setMateriStyleConfig((p) => ({ ...p, ringkas: e.target.value }))}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  title="Tingkat Keringkasan Konten AI"
                >
                  <option value="ringkas">Ringkas & Padat</option>
                  <option value="standar">Standar Proporsional</option>
                  <option value="lengkap">Lengkap & Mendalam</option>
                </select>
                <select
                  value={materiStyleConfig.jenjangGaya}
                  onChange={(e) => setMateriStyleConfig((p) => ({ ...p, jenjangGaya: e.target.value }))}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  title="Gaya Bahasa Berdasarkan Jenjang"
                >
                  <option value="auto">Bahasa: Otomatis</option>
                  <option value="sd">Bahasa: SD</option>
                  <option value="smp">Bahasa: SMP</option>
                  <option value="sma">Bahasa: SMA/SMK</option>
                </select>
              </div>

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onBlur={handleEditorBlur}
                className="doc-paper focus:outline-none min-h-[540px]"
                style={{
                  fontFamily: docFormatConfig.fontFamily,
                  fontSize: `${docFormatConfig.fontSize}pt`,
                  lineHeight: docFormatConfig.lineHeight,
                  padding: `${docFormatConfig.marginTop}mm ${docFormatConfig.marginRight}mm ${docFormatConfig.marginBottom}mm ${docFormatConfig.marginLeft}mm`,
                }}
              />
              {isSignatureEnabledForTab(activeTab) && (
                <div
                  className="sipa-signature-preview"
                  style={{
                    fontFamily: docFormatConfig.fontFamily,
                    padding: `0 ${docFormatConfig.marginRight}mm ${docFormatConfig.marginBottom}mm ${docFormatConfig.marginLeft}mm`,
                  }}
                  dangerouslySetInnerHTML={{ __html: buildSignatureHtml() }}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* === MODAL POP-UP PENGATURAN IDENTITAS, CP, LINGKUP MATERI, KKO & PROFIL LULUSAN === */}
      {showSetupModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSetupModal(false);
          }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 flex items-start justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            className={`sipa-pop-in rounded-2xl max-w-[1360px] w-full shadow-2xl border-2 my-auto flex flex-col max-h-[92vh] transition-colors ${
              darkChrome
                ? "sipa-setup-modal-dark bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/90 border-slate-700 text-slate-100"
                : "bg-gradient-to-br from-white via-indigo-50/40 to-teal-50/40 border-indigo-200/80 text-slate-900"
            }`}
          >
            {darkChrome && (
              <style>{`
                .sipa-setup-modal-dark section {
                  background-color: rgba(30, 41, 59, 0.85) !important;
                  border-color: rgba(71, 85, 105, 0.85) !important;
                }
                .sipa-setup-modal-dark label,
                .sipa-setup-modal-dark h2,
                .sipa-setup-modal-dark h3 {
                  color: #e2e8f0 !important;
                }
                .sipa-setup-modal-dark input[type="text"],
                .sipa-setup-modal-dark input[type="number"],
                .sipa-setup-modal-dark input[type="date"],
                .sipa-setup-modal-dark select,
                .sipa-setup-modal-dark textarea {
                  background-color: #0f172a !important;
                  border-color: #475569 !important;
                  color: #f1f5f9 !important;
                }
                .sipa-setup-modal-dark input::placeholder,
                .sipa-setup-modal-dark textarea::placeholder {
                  color: #94a3b8 !important;
                }
                .sipa-setup-modal-dark .text-slate-500,
                .sipa-setup-modal-dark .text-slate-600,
                .sipa-setup-modal-dark .text-slate-700 {
                  color: #cbd5e1 !important;
                }
                .sipa-setup-modal-dark .bg-white,
                .sipa-setup-modal-dark .bg-slate-50,
                .sipa-setup-modal-dark .bg-slate-50\/90 {
                  background-color: rgba(15, 23, 42, 0.72) !important;
                  border-color: rgba(71, 85, 105, 0.8) !important;
                }
              `}</style>
            )}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b rounded-t-2xl shrink-0 transition-colors ${
                darkChrome
                  ? "border-slate-700 bg-slate-900/95"
                  : "border-slate-200 bg-slate-50/90"
              }`}
            >
              <div>
                <h2 className={`text-sm font-extrabold flex items-center gap-2 ${darkChrome ? "text-slate-100" : "text-indigo-950"}`}>
                  <SlidersHorizontal className={`w-4 h-4 ${darkChrome ? "text-indigo-400" : "text-indigo-600"}`} />
                  Pengaturan Identitas Satuan Pendidikan, JP, CP, Ruang Lingkup &amp; Profil Lulusan
                </h2>
                <p className={`text-[11px] ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                  Seluruh isian tersimpan otomatis. Sembunyikan pop-up ini kapan saja untuk ruang baca &amp; edit dokumen yang lebih lega.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDarkChrome((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                    darkChrome
                      ? "bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-600"
                      : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                  title="Beralih antara Mode Gelap dan Mode Terang"
                >
                  {darkChrome ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {darkChrome ? "Terang" : "Gelap"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    autoSaveCurrentProjectToLocal();
                    setShowSetupModal(false);
                    notify("success", "Pengaturan identitas & kurikulum tersimpan.");
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-2xs transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  Simpan &amp; Sembunyikan
                </button>
                <button
                  type="button"
                  onClick={() => setShowSetupModal(false)}
                  title="Tutup Pop-up (Esc)"
                  className={`p-1.5 rounded-xl transition ${
                    darkChrome
                      ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                      : "text-slate-500 hover:bg-slate-200/80 hover:text-slate-800"
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-4">
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-indigo-950">
                      Multi-Profil (Identitas + Kop + Format)
                    </span>
                    <span className="text-[10px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-full border border-indigo-200">
                      {profiles.length} Profil
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      placeholder="Nama profil (mis: SDN 1 Kelas 4)"
                      className="flex-1 px-2.5 py-1.5 text-xs border border-indigo-300 rounded-lg bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAsProfile}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white shrink-0"
                    >
                      Simpan
                    </button>
                  </div>
                  {profiles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {profiles.map((prof) => (
                        <div
                          key={prof.id}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] ${
                            activeProfileId === prof.id
                              ? "bg-indigo-700 text-white border-indigo-700 font-bold"
                              : "bg-white text-slate-700 border-slate-300"
                          }`}
                        >
                          <button type="button" onClick={() => handleApplyProfile(prof)}>
                            {prof.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProfile(prof.id)}
                            title="Hapus profil"
                            className="opacity-75 hover:opacity-100 font-bold pl-1"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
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

      </ModernDashboardShell>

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

      {/* === MODAL PENGATURAN KOP SEKOLAH (MODULAR) === */}
      <KopSekolahModal
        isOpen={showKopModal}
        onClose={() => setShowKopModal(false)}
        kopConfig={kopConfig}
        onSave={setKopConfig}
        namaSekolah={namaSekolah}
        darkChrome={darkChrome}
        notify={notify}
      />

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
                <option value="auto">Otomatis Cadangan (Gemini → Grok)</option>
                <option value="gemini">Google Gemini Saja</option>
                <option value="grok">xAI Grok Saja</option>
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
                  xAI Grok API Key (Opsional)
                </label>
                <a
                  href="https://console.x.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-slate-600 hover:underline inline-flex items-center gap-1"
                >
                  Ambil Grok Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={grokKey}
                onChange={(e) => setGrokKey(e.target.value)}
                placeholder="xai-..."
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


// ============================================================================
// MODUL KOP SEKOLAH MODULAR (Ringkas, Kompresi Otomatis & Live Preview)
// ============================================================================
const DEFAULT_KOP_CONFIG = {
  enabled: false,
  mode: "auto",
  manualImage: "",
  line1: "PEMERINTAH KABUPATEN / KOTA",
  line2: "DINAS PENDIDIKAN",
  line3: "",
  line4: "Alamat: Jl. Pendidikan No. 1 • Telp. (021) 000000 • Email: sekolah@sch.id",
  borderStyle: "double",
  align: "center",
  fontFamily: "'Times New Roman', Georgia, serif",
  fontSize: "12",
  logoLeft: "",
  logoRight: "",
};

const compressKopLogoToDataUrl = (file, maxSize = 220) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("File harus berupa gambar (PNG/JPG/WEBP)."));
    }
    if (file.size > 3 * 1024 * 1024) {
      return reject(new Error("Ukuran file logo maksimal 3 MB."));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Gambar tidak valid."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png", 0.85));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

function KopSekolahModal({
  isOpen,
  onClose,
  kopConfig,
  onSave,
  namaSekolah = "",
  darkChrome = false,
  notify,
}) {
  const [draft, setDraft] = useState({ ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) });
  const [errorMsg, setErrorMsg] = useState("");
  const leftInputRef = useRef(null);
  const rightInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setDraft({ ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) });
      setErrorMsg("");
    }
  }, [isOpen, kopConfig]);

  if (!isOpen) return null;

  const handleUpload = async (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setErrorMsg("");
      const dataUrl = await compressKopLogoToDataUrl(file, 220);
      setDraft((prev) => ({
        ...prev,
        [side === "left" ? "logoLeft" : "logoRight"]: dataUrl,
      }));
      if (notify) {
        notify("success", `Logo ${side === "left" ? "kiri" : "kanan"} kop surat berhasil dikompresi & dipasang.`);
      }
    } catch (err) {
      setErrorMsg(err?.message || "Gagal memproses logo.");
    }
    e.target.value = "";
  };

  const handleSaveAndClose = () => {
    try {
      safeLocalSet("siperangkat_kop_config", JSON.stringify(draft));
      onSave(draft);
      onClose();
      if (notify) notify("success", "Pengaturan Kop Sekolah tersimpan.");
    } catch {
      setErrorMsg("Penyimpanan penuh. Coba hapus salah satu logo atau gunakan gambar lebih kecil.");
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        className={`rounded-2xl max-w-3xl w-full p-5 shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 transition-colors ${
          darkChrome
            ? "sipa-setup-modal-dark bg-slate-900 border-slate-700 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-sm font-extrabold">
              Pengaturan Kop Sekolah (Modular &amp; Ringan)
            </h2>
            <p className="text-[11px] text-slate-500">
              Logo otomatis dikompresi (maks. 220px) agar kuota localStorage tetap lega.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-400 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-200 rounded-xl p-3">
          <div>
            <div className="text-xs font-extrabold text-indigo-950">
              Aktifkan Kop Surat di Semua Dokumen
            </div>
            <div className="text-[11px] text-slate-600">
              Otomatis disisipkan pada editor, ekspor Word (.docx), dan cetak Cover A4.
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(draft.enabled)}
              onChange={(e) => setDraft((prev) => ({ ...prev, enabled: e.target.checked }))}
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
            className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs text-black"
            dangerouslySetInnerHTML={{
              __html: buildKopSuratHtml({ ...draft, enabled: true }, namaSekolah),
            }}
          />
        </div>

        {/* Form Input Baris Kop & Logo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <div>
              <label className="block text-[11px] font-bold mb-1">Baris 1 (Instansi Atas)</label>
              <input
                type="text"
                value={draft.line1 || ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, line1: e.target.value }))}
                placeholder="PEMERINTAH KABUPATEN TANGERANG"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Baris 2 (Dinas / Yayasan)</label>
              <input
                type="text"
                value={draft.line2 || ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, line2: e.target.value }))}
                placeholder="DINAS PENDIDIKAN"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Baris 3 (Nama Sekolah — kosongkan untuk ikut Identitas)
              </label>
              <input
                type="text"
                value={draft.line3 || ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, line3: e.target.value }))}
                placeholder={namaSekolah || "SD NEGERI 1 CONTOH"}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Baris 4 (Alamat, Telepon, Email, Website)
              </label>
              <textarea
                rows={2}
                value={draft.line4 || ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, line4: e.target.value }))}
                placeholder="Alamat lengkap, telepon, email, kode pos..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">Gaya Garis Bawah</label>
                <select
                  value={draft.borderStyle || "double"}
                  onChange={(e) => setDraft((prev) => ({ ...prev, borderStyle: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="double">Garis Ganda Resmi</option>
                  <option value="single">Garis Tunggal Tebal</option>
                  <option value="none">Tanpa Garis</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Perataan Teks</label>
                <select
                  value={draft.align || "center"}
                  onChange={(e) => setDraft((prev) => ({ ...prev, align: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="center">Tengah (Center)</option>
                  <option value="left">Kiri (Left)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5 text-center text-slate-800">
                <div className="text-[11px] font-bold">Logo Kiri</div>
                <div className="h-14 flex items-center justify-center">
                  {draft.logoLeft ? (
                    <img src={draft.logoLeft} alt="Logo Kiri" className="max-h-14 max-w-14 object-contain" />
                  ) : (
                    <span className="text-[10px] text-slate-400">Kosong</span>
                  )}
                </div>
                <input
                  ref={leftInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleUpload("left", e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => leftInputRef.current?.click()}
                  className="w-full px-2 py-1 rounded-lg text-[11px] font-bold bg-indigo-700 hover:bg-indigo-800 text-white"
                >
                  Unggah
                </button>
                {draft.logoLeft && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, logoLeft: "" }))}
                    className="text-[10px] font-semibold text-rose-600 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5 text-center text-slate-800">
                <div className="text-[11px] font-bold">Logo Kanan</div>
                <div className="h-14 flex items-center justify-center">
                  {draft.logoRight ? (
                    <img src={draft.logoRight} alt="Logo Kanan" className="max-h-14 max-w-14 object-contain" />
                  ) : (
                    <span className="text-[10px] text-slate-400">Kosong</span>
                  )}
                </div>
                <input
                  ref={rightInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleUpload("right", e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => rightInputRef.current?.click()}
                  className="w-full px-2 py-1 rounded-lg text-[11px] font-bold bg-indigo-700 hover:bg-indigo-800 text-white"
                >
                  Unggah
                </button>
                {draft.logoRight && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, logoRight: "" }))}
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
            onClick={onClose}
            className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSaveAndClose}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Simpan &amp; Tutup
          </button>
        </div>
      </div>
    </div>
  );
}


// ============================================================================
// MODERN CLEAN SAAS / SOFT BENTO SHELL (UI WRAPPER TANPA MENGUBAH LOGIKA)
// ============================================================================
function TutWuriLogo({ className = "w-8 h-8" }) {
  const [imgError, setImgError] = useState(false);
  const officialUrl =
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg/240px-Logo_of_Ministry_of_Education_and_Culture_of_Republic_of_Indonesia.svg.png";

  if (!imgError) {
  return (
    <img
      src={logoTutWuri}
      alt="Logo Tut Wuri Handayani"
      className={`${className} shrink-0 object-contain`}
      onError={() => setImgError(true)}
    />
  );
}

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} shrink-0`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo Tut Wuri Handayani"
    >
      <circle cx="32" cy="32" r="29" fill="#0f2952" stroke="#eab308" strokeWidth="3" />
      <polygon
        points="32,12 37,24 50,24 39,32 43,45 32,37 21,45 25,32 14,24 27,24"
        fill="#eab308"
      />
      <circle cx="32" cy="31" r="6" fill="#0f2952" />
      <path d="M22 48c4-3 16-3 20 0" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function ModernDashboardShell({
  namaGuru = "Guru Penggerak",
  namaSekolah = "Satuan Pendidikan",
  kelas = "",
  semester = "",
  mataPelajaran = "",
  filledCount = 0,
  totalTabs = 13,
  localProjectsCount = 0,
  localProjects = [],
  docTabs = [],
  kaldikSummary = null,
  activeTpCount = 0,
  hasApiKey = false,
  kopEnabled = false,
  activeSection = "overview",
  onChangeSection,
  onOpenTab,
  onLoadProject,
  onNewProject,
  onOpenHistory,
  onOpenKop,
  onOpenCover,
  onOpenKeys,
  searchQuery = "",
  onSearchChange,
  darkChrome = false,
  onToggleDarkChrome,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const progressPct = Math.round((filledCount / Math.max(totalTabs, 1)) * 100);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutGrid, action: () => onChangeSection?.("overview") },
    { id: "editor", label: "Perangkat Ajar", icon: FileText, action: () => onChangeSection?.("editor") },
    { id: "history", label: "Paket Tersimpan", icon: FolderOpen, action: onOpenHistory },
    { id: "cover", label: "Cover A4", icon: Printer, action: onOpenCover },
    { id: "kop", label: "Kop Sekolah", icon: FileCheck2, action: onOpenKop },
    { id: "keys", label: "API Key AI", icon: KeyRound, action: onOpenKeys },
  ];

  // Kelompokkan modul ke 3 fase kerja
  const phaseGroups = [
    {
      title: "1. Perencanaan Awal",
      desc: "Kaldik, TP, ATP, Prota & Promes",
      color: "bg-blue-500",
      items: docTabs.slice(0, 5),
    },
    {
      title: "2. Pelaksanaan & Bahan Ajar",
      desc: "KKTP, Modul Ajar/RPM, LKPD & Materi",
      color: "bg-indigo-500",
      items: docTabs.slice(5, 9),
    },
    {
      title: "3. Asesmen & Evaluasi",
      desc: "Bank Soal, Kisi-Kisi, Kartu Soal & Ringkasan",
      color: "bg-emerald-500",
      items: docTabs.slice(9),
    },
  ];

  const monthLabel = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const currentDay = now.getDate();
  const dateLabel = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeLabel = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return (
    <div
      className={`min-h-screen p-1.5 sm:p-3 font-sans transition-colors duration-200 ${
        darkChrome ? "bg-slate-950 text-slate-100" : "bg-[#f4f6f9] text-slate-800"
      }`}
    >
      <div
        className={`max-w-[1480px] mx-auto rounded-2xl border shadow-sm flex overflow-hidden min-h-[calc(100vh-1.5rem)] transition-colors duration-200 ${
          darkChrome
            ? "bg-slate-900 border-slate-800 text-slate-100"
            : "bg-white border-slate-200/90 text-slate-800"
        }`}
      >
        {/* === SIDEBAR KIRI (Tersembunyi di HP kecil, tampil di md+) === */}
        <aside
          className={`${
            collapsed ? "w-[72px]" : "w-[224px]"
          } shrink-0 border-r hidden md:flex flex-col justify-between transition-all duration-200 ${
            darkChrome
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200/80 bg-white"
          }`}
        >
          <div>
            <div
              className={`h-16 px-4 flex items-center justify-between border-b transition-colors ${
                darkChrome ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <TutWuriLogo className="w-8 h-8" />
                {!collapsed && (
                  <span
                    className={`font-bold text-[15px] tracking-tight truncate ${
                      darkChrome ? "text-slate-100" : "text-slate-900"
                    }`}
                  >
                    Guru Hebat
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                className={`p-1.5 rounded-lg transition-colors ${
                  darkChrome
                    ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                    : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                }`}
                title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      isActive
                        ? darkChrome
                          ? "bg-slate-800 text-white font-semibold"
                          : "bg-slate-100 text-slate-900 font-semibold"
                        : darkChrome
                        ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? darkChrome
                            ? "text-white"
                            : "text-slate-900"
                          : darkChrome
                          ? "text-slate-400"
                          : "text-slate-400"
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            className={`p-3 border-t transition-colors ${
              darkChrome ? "border-slate-800" : "border-slate-100"
            }`}
          >
            <div
              className={`flex items-center gap-2.5 p-2 rounded-xl transition-colors ${
                darkChrome ? "hover:bg-slate-800" : "hover:bg-slate-50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                  darkChrome
                    ? "bg-indigo-900/70 text-indigo-200"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {(namaGuru || "G").charAt(0).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-xs font-semibold truncate ${
                      darkChrome ? "text-slate-100" : "text-slate-900"
                    }`}
                  >
                    {namaGuru || "Nama Guru"}
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      darkChrome ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {namaSekolah || "Belum diisi"}
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* === AREA KANAN (TOPBAR + KONTEN) === */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-colors duration-200 ${
            darkChrome ? "bg-slate-950/60" : "bg-[#fbfcfe]"
          }`}
        >
          <header
            className={`h-14 sm:h-16 px-3 sm:px-5 border-b flex items-center justify-between gap-2 sm:gap-4 shrink-0 transition-colors ${
              darkChrome
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200/80"
            }`}
          >
            {/* Waktu & Tanggal Realtime menggantikan kolom pencarian */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex md:hidden items-center gap-1.5 shrink-0">
                <TutWuriLogo className="w-7 h-7" />
              </div>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-colors min-w-0 ${
                  darkChrome
                    ? "bg-slate-800/80 border-slate-700 text-slate-200"
                    : "bg-slate-50 border-slate-200/90 text-slate-700"
                }`}
              >
                <span className="font-mono font-bold tabular-nums shrink-0 text-blue-600 dark:text-blue-400">
                  {timeLabel}
                </span>
                <span className={darkChrome ? "text-slate-600" : "text-slate-300"}>•</span>
                <span className="truncate font-medium capitalize text-[11.5px]">
                  {dateLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onChangeSection?.(activeSection === "overview" ? "editor" : "overview")}
                className={`md:hidden h-9 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                  darkChrome
                    ? "border-slate-700 bg-slate-800 text-slate-200"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                {activeSection === "overview" ? "Editor" : "Overview"}
              </button>

              {/* Tombol Ikon Mode Gelap / Terang */}
              <button
                type="button"
                onClick={onToggleDarkChrome}
                className={`p-2 rounded-lg border transition-colors ${
                  darkChrome
                    ? "bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
                title={darkChrome ? "Beralih ke Mode Siang (Terang)" : "Beralih ke Mode Malam (Gelap)"}
                aria-label={darkChrome ? "Beralih ke Mode Siang" : "Beralih ke Mode Malam"}
              >
                {darkChrome ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onOpenKeys}
                className={`relative p-2 rounded-lg transition-colors ${
                  darkChrome
                    ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
                title={hasApiKey ? "API Key AI Aktif" : "API Key AI Belum Diatur"}
              >
                <Bell className="w-4 h-4" />
                <span
                  className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                    hasApiKey ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={onNewProject}
                className={`h-9 px-2.5 sm:px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors ${
                  darkChrome
                    ? "bg-blue-600 hover:bg-blue-500 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                }`}
              >
                <span className="text-sm leading-none">+</span>
                <span className="hidden sm:inline">Paket Baru</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-w-[1480px] w-full mx-auto">
            <div className={`text-xs flex items-center gap-1.5 ${darkChrome ? "text-slate-400" : "text-slate-400"}`}>
              <span>SiPerangkat</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className={`font-semibold ${darkChrome ? "text-slate-200" : "text-slate-700"}`}>
                {activeSection === "overview" ? "Overview" : "Workspace Perangkat Ajar"}
              </span>
            </div>

            {activeSection === "overview" && (
              <div className="space-y-4 sm:space-y-5">
                {/* Banner Sambutan Ringkas */}
                <section
                  className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col gap-1.5 sm:gap-2 transition-colors ${
                    darkChrome
                      ? "border-slate-700/80 bg-gradient-to-r from-slate-800/90 via-slate-900 to-indigo-950/70"
                      : "border-blue-100/90 bg-gradient-to-r from-[#eaf3ff] via-[#f2f6ff] to-[#ebf9f5]"
                  }`}
                >
                  <h1 className={`text-sm sm:text-base font-bold ${darkChrome ? "text-white" : "text-slate-900"}`}>
                    Selamat datang kembali, {namaGuru || "Guru"} • Ringkasan Hari Ini
                  </h1>
                  <div
                    className={`flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1 text-[11px] sm:text-[11.5px] font-medium ${
                      darkChrome ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${hasApiKey ? "bg-emerald-500" : "bg-amber-400"}`} />
                      {hasApiKey ? "Mesin AI Terhubung" : "API Key Belum Diatur"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {kopEnabled ? "Kop Sekolah Aktif" : "Kop Sekolah Standar"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                      {mataPelajaran || "Mata Pelajaran Belum Dipilih"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      {kelas ? `${kelas} • ${semester}` : "Pilih Kelas & Semester"}
                    </span>
                  </div>
                </section>

                {/* 1. Baris Atas: 4 KPI Cards */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  <KpiMiniCard
                    label="Progres Paket"
                    value={`${filledCount}/${totalTabs}`}
                    subLabel="dokumen siap"
                    badge={`${progressPct}%`}
                    badgeColor="text-emerald-500"
                    stroke="#3b82f6"
                    progressPct={progressPct}
                    darkChrome={darkChrome}
                  />
                  <KpiMiniCard
                    label="TP Aktif"
                    value={String(activeTpCount)}
                    subLabel={kelas ? `${kelas} • ${semester}` : "Belum dipilih"}
                    badge="Kurikulum"
                    badgeColor="text-indigo-400"
                    stroke="#6366f1"
                    darkChrome={darkChrome}
                  />
                  <KpiMiniCard
                    label="Paket Tersimpan"
                    value={String(localProjectsCount)}
                    subLabel="riwayat di browser"
                    badge="Lokal"
                    badgeColor="text-emerald-500"
                    stroke="#10b981"
                    darkChrome={darkChrome}
                  />
                  <KpiMiniCard
                    label="Kesiapan Sistem"
                    value={hasApiKey ? "Siap" : "Perlu Key"}
                    subLabel={kopEnabled ? "Kop Sekolah aktif" : "Kop standar"}
                    badge={kopEnabled ? "Kop OK" : "Default"}
                    badgeColor={hasApiKey ? "text-emerald-500" : "text-amber-500"}
                    stroke="#14b8a6"
                    darkChrome={darkChrome}
                  />
                </section>

                {/* 2. Zona Tengah: Peta 13 Modul + Aksi Cepat & Kalender */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div
                    className={`order-2 lg:order-1 lg:col-span-8 border rounded-2xl p-4 sm:p-5 space-y-4 transition-colors ${
                      darkChrome
                        ? "bg-slate-900 border-slate-800"
                        : "bg-white border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className={`text-sm font-bold ${darkChrome ? "text-white" : "text-slate-900"}`}>
                          Peta Alur & Status {totalTabs} Modul
                        </h2>
                        <p className={`text-[11px] hidden sm:block ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                          Klik modul mana saja untuk langsung membuka editor dokumennya.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeSection?.("editor")}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition-colors ${
                          darkChrome
                            ? "bg-blue-600 hover:bg-blue-500 text-white"
                            : "bg-slate-900 hover:bg-slate-800 text-white"
                        }`}
                      >
                        Buka Editor →
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {phaseGroups.map((group) => (
                        <div key={group.title} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${group.color}`} />
                              <span className={`text-xs font-bold ${darkChrome ? "text-slate-200" : "text-slate-800"}`}>
                                {group.title}
                              </span>
                              <span className={`text-[10.5px] hidden sm:inline ${darkChrome ? "text-slate-500" : "text-slate-400"}`}>
                                - {group.desc}
                              </span>
                            </div>
                            <span className={`text-[10.5px] font-semibold ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                              {group.items.filter((i) => i.filled).length}/{group.items.length}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
                            {group.items.map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => (onOpenTab ? onOpenTab(tab.id) : onChangeSection?.("editor"))}
                                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all ${
                                  tab.filled
                                    ? darkChrome
                                      ? "bg-emerald-950/40 border-emerald-700/70 hover:border-emerald-500 text-emerald-100"
                                      : "bg-emerald-50/70 border-emerald-200/80 hover:border-emerald-300 text-slate-800"
                                    : darkChrome
                                    ? "bg-slate-800/60 border-slate-700/80 hover:border-slate-600 hover:bg-slate-800 text-slate-300"
                                    : "bg-slate-50/70 border-slate-200/80 hover:border-slate-300 hover:bg-white text-slate-600"
                                }`}
                              >
                                <span className="text-[11px] font-semibold truncate">{tab.label}</span>
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    tab.filled
                                      ? "bg-emerald-500"
                                      : darkChrome
                                      ? "bg-slate-600"
                                      : "bg-slate-300"
                                  }`}
                                  title={tab.filled ? "Sudah terisi" : "Belum diisi"}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Aksi Cepat & Kalender */}
                  <div className="order-1 lg:order-2 lg:col-span-4 space-y-4">
                    <div
                      className={`border rounded-2xl p-4 space-y-2.5 transition-colors ${
                        darkChrome
                          ? "bg-slate-900 border-slate-800"
                          : "bg-white border-slate-200/80"
                      }`}
                    >
                      <h2 className={`text-sm font-bold ${darkChrome ? "text-white" : "text-slate-900"}`}>
                        Aksi Cepat
                      </h2>
                      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                        {[
                          { label: "Lanjutkan Edit", icon: FileText, onClick: () => onChangeSection?.("editor") },
                          { label: "Cetak Cover A4", icon: Printer, onClick: onOpenCover },
                          { label: "Atur Kop Sekolah", icon: FileCheck2, onClick: onOpenKop },
                          { label: "API Key AI", icon: Settings, onClick: onOpenKeys },
                        ].map((act) => {
                          const Icon = act.icon;
                          return (
                            <button
                              key={act.label}
                              type="button"
                              onClick={act.onClick}
                              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors text-left ${
                                darkChrome
                                  ? "border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-200"
                                  : "border-slate-100 bg-slate-50/60 hover:bg-slate-100 text-slate-700"
                              }`}
                            >
                              <Icon className={`w-4 h-4 shrink-0 ${darkChrome ? "text-slate-400" : "text-slate-500"}`} />
                              <span className="truncate">{act.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className={`border rounded-2xl p-4 hidden sm:block transition-colors ${
                        darkChrome
                          ? "bg-slate-900 border-slate-800"
                          : "bg-white border-slate-200/80"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h2 className={`text-xs font-bold capitalize ${darkChrome ? "text-white" : "text-slate-900"}`}>
                          {monthLabel}
                        </h2>
                        <span className="text-[11px] text-blue-500 font-semibold">Kaldik</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-[10.5px]">
                        {["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"].map((d) => (
                          <div key={d} className={`font-medium py-0.5 ${darkChrome ? "text-slate-500" : "text-slate-400"}`}>
                            {d}
                          </div>
                        ))}
                        {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                          <div
                            key={day}
                            className={`py-1 rounded-md ${
                              day === currentDay
                                ? darkChrome
                                  ? "bg-blue-600 text-white font-bold"
                                  : "bg-slate-900 text-white font-bold"
                                : darkChrome
                                ? "text-slate-300 hover:bg-slate-800"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {day}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 3. Bagian Bawah: Proyek Tersimpan Terakhir */}
                <section
                  className={`border rounded-2xl p-4 sm:p-5 space-y-3 transition-colors ${
                    darkChrome
                      ? "bg-slate-900 border-slate-800"
                      : "bg-white border-slate-200/80"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className={`text-sm font-bold ${darkChrome ? "text-white" : "text-slate-900"}`}>
                      Proyek Tersimpan Terakhir
                    </h2>
                    <button
                      type="button"
                      onClick={onOpenHistory}
                      className="text-xs font-semibold text-blue-500 hover:text-blue-400"
                    >
                      Lihat Semua ({localProjectsCount})
                    </button>
                  </div>

                  {localProjects && localProjects.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {localProjects.slice(0, 4).map((proj, idx) => (
                        <div
                          key={proj.id || idx}
                          className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                            darkChrome
                              ? "border-slate-700/80 bg-slate-800/50 hover:bg-slate-800 hover:border-blue-500/60"
                              : "border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-blue-300"
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className={`text-xs font-bold truncate ${darkChrome ? "text-slate-100" : "text-slate-900"}`}>
                              {proj.mataPelajaran || proj.title || "Paket Perangkat"}
                            </div>
                            <div className={`text-[11px] truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                              {[proj.kelas, proj.semester].filter(Boolean).join(" • ") || "Kelas belum diatur"}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onLoadProject?.(proj)}
                            className={`w-full py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                              darkChrome
                                ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600"
                                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900"
                            }`}
                          >
                            Buka Proyek
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      className={`text-center py-6 px-4 rounded-xl border border-dashed ${
                        darkChrome
                          ? "border-slate-700 bg-slate-800/40"
                          : "border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <p className={`text-xs ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
                        Belum ada proyek tersimpan di browser ini. Mulai susun perangkat ajar atau klik{" "}
                        <button
                          type="button"
                          onClick={onNewProject}
                          className="font-semibold text-blue-500 hover:underline"
                        >
                          Paket Baru
                        </button>
                        .
                      </p>
                    </div>
                  )}
                </section>
              </div>
            )}

            <div className={activeSection === "editor" ? "block" : "hidden"}>
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function KpiMiniCard({ label, value, subLabel, badge, badgeColor, stroke, progressPct, darkChrome = false }) {
  return (
    <div
      className={`border rounded-2xl p-3 sm:p-4 flex flex-col justify-between gap-2 sm:gap-2.5 transition-colors ${
        darkChrome
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200/80"
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={`text-[11px] sm:text-xs font-medium truncate ${darkChrome ? "text-slate-400" : "text-slate-500"}`}>
          {label}
        </span>
        <span className={`text-[10px] sm:text-[11px] font-semibold shrink-0 ${badgeColor}`}>{badge}</span>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className={`text-lg sm:text-2xl font-bold tracking-tight truncate ${darkChrome ? "text-white" : "text-slate-900"}`}>
            {value}
          </div>
          {subLabel && (
            <div className={`text-[10.5px] truncate hidden sm:block ${darkChrome ? "text-slate-500" : "text-slate-400"}`}>
              {subLabel}
            </div>
          )}
        </div>
        <svg width="42" height="18" viewBox="0 0 46 20" className="shrink-0 hidden sm:block">
          <path
            d="M1,15 L10,11 L18,14 L27,7 L36,10 L45,3"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {typeof progressPct === "number" && (
        <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkChrome ? "bg-slate-800" : "bg-slate-100"}`}>
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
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
