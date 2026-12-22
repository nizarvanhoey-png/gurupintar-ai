import React, { useState, useEffect, useRef } from "react";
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
  Image as ImageIcon,
  SlidersHorizontal,
  Eye,
  EyeOff,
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
  "2 Pertemuan", "3 Pertemuan", "4 Pertemuan", "5 Pertemuan", "6 Pertemuan",
  "7 Pertemuan", "8 Pertemuan", "9 Pertemuan", "10 Pertemuan",
];

const DOC_TABS = Object.freeze([
  { id: "kaldik", label: "0. Kaldik", fullName: "Kalender Pendidikan & Alokasi JP (Kaldik)", icon: CalendarDays },
  { id: "tp", label: "1. TP", fullName: "Tujuan Pembelajaran (TP)", icon: FileCheck2 },
  { id: "atp", label: "2. ATP", fullName: "Alur Tujuan Pembelajaran (ATP)", icon: Layers },
  { id: "prota", label: "3. Prota", fullName: "Program Tahunan (Prota)", icon: CalendarDays },
  { id: "promes", label: "4. Promes", fullName: "Program Semester (Promes)", icon: CalendarRange },
  { id: "kktp", label: "5. KKTP", fullName: "Kriteria Ketercapaian TP (KKTP)", icon: ClipboardCheck },
  { id: "rpm", label: "6. Modul Ajar / RPM", fullName: "Rencana Pembelajaran Mendalam (RPM)", icon: BookOpen },
  { id: "lkpd", label: "7. LKPD Siswa", fullName: "Lembar Kerja Peserta Didik (LKPD)", icon: Box },
  { id: "materi", label: "8. Materi, Glosarium & Pustaka", fullName: "Materi Pembelajaran, Glosarium & Daftar Pustaka", icon: BookMarked },
]);

const EMPTY_DOCS = () => ({
  kaldik: "", tp: "", atp: "", prota: "", promes: "", kktp: "", rpm: "", lkpd: "", materi: "",
});
const EMPTY_TEMPLATES = () => ({ ...EMPTY_DOCS() });

function isAnnualSemester(sem) {
  const s = String(sem || "").toLowerCase();
  return s.includes("tahunan") || s.includes("1 & 2") || s.includes("1 dan 2");
}
function normalizeSingleSemester(rawText, fallback = SEMESTER_GANJIL) {
  const s = String(rawText || "").toLowerCase();
  if (!s || isAnnualSemester(s)) return fallback;
  if (s.includes("genap") || /\bsem(ester)?[\s\.\-:]*2\b/.test(s) || /\bs2\b/.test(s)) return SEMESTER_GENAP;
  if (s.includes("ganjil") || /\bsem(ester)?[\s\.\-:]*1\b/.test(s) || /\bs1\b/.test(s)) return SEMESTER_GANJIL;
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
  return `Sem 1: ${s1} | Sem 2: ${s2} (Total: ${totalText} — ${(formatPertemuan || DEFAULT_FORMAT_PERTEMUAN).trim()})`;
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
  try { window.localStorage.setItem(key, value); } catch {}
}
function safeLocalRemove(key) {
  try { window.localStorage.removeItem(key); } catch {}
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || "Terjadi kesalahan tampilan pada aplikasi." };
  }
  handleResetStorage = () => {
    ["siperangkat_v4_draft", "siperangkat_v5_draft", "siperangkat_v6_draft", "siperangkat_v14_3_draft", "siperangkat_v2_5_draft"].forEach(safeLocalRemove);
    this.setState({ hasError: false, errorMessage: "" });
    window.location.reload();
  };
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 shadow-lg space-y-3 text-center">
            <h2 className="text-base font-extrabold text-rose-800">Terjadi Gangguan Saat Memuat Halaman</h2>
            <p className="text-xs text-slate-600">{this.state.errorMessage}</p>
            <button type="button" onClick={this.handleResetStorage} className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white hover:bg-indigo-800">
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
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function sanitizeGeneratedHtml(rawHtml) {
  if (!rawHtml) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");
    ["script", "iframe", "object", "embed", "form", "link", "meta", "style"].forEach((tag) => {
      doc.querySelectorAll(tag).forEach((el) => el.remove());
    });
    doc.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = (attr.value || "").trim().toLowerCase();
        if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) {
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
  let cleaned = rawText.replace(/^```html\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  const idx = cleaned.search(/<(h1|h2|h3|h4|p|table|div|ul|ol|section)/i);
  if (idx > 0) cleaned = cleaned.slice(idx);
  return sanitizeGeneratedHtml(cleaned);
}
function stripHeavyBase64ForStorage(htmlString) {
  if (!htmlString) return "";
  return htmlString.replace(
    /<img[^>]+src=["']data:image\/[^"']+["'][^>]*>/gi,
    '<div style="padding:10px;border:1px dashed #93c5fd;border-radius:8px;color:#1e3a8a;font-size:11px;">[Ilustrasi 3D AI — Susun ulang tab LKPD bila ingin merender gambar baru]</div>'
  );
}
function toDirectKkoSentence(tpSentence) {
  const cleaned = (tpSentence || "")
    .trim()
    .replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "")
    .replace(/^(setelah\s+[^,]+,\s*|melalui\s+[^,]+,\s*|dengan\s+[^,]+,\s*)?(peserta\s+didik|siswa|murid)\s+(diharapkan\s+)?(mampu|dapat|bisa|akan)\s+(untuk\s+)?/i, "")
    .trim();
  if (!cleaned) return (tpSentence || "").trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
function parseManualTpEntries(rawText, currentSemester = SEMESTER_GANJIL) {
  if (!rawText || !rawText.trim()) return [];
  const rawLines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const annual = isAnnualSemester(currentSemester);
  const parsed = [];
  rawLines.forEach((line) => {
    let explicitSem = null;
    let working = line;
    const m = working.match(/^[\[\(]?\s*(semester\s*[12](?:\s*\((?:ganjil|genap)\))?|sem[\.\s]*[12]|s[12])\s*[\]\):\-\|]\s*(.+)$/i);
    if (m) {
      explicitSem = normalizeSingleSemester(m[1], SEMESTER_GANJIL);
      working = m[2].trim();
    }
    working = working.replace(/^(TP[\.\-\s]*\d+\s*[:\.\-\)]\s*|\d+[\.\-\)]\s*|[•\-\*]\s*)/i, "").trim();
    if (working.length >= 6 && !/^\.{3,}$/.test(working)) {
      parsed.push({ explicitSem, fullText: working, text: toDirectKkoSentence(working) });
    }
  });
  const half = Math.ceil(parsed.length / 2);
  return parsed.map((item, idx) => ({
    code: `TP.${idx + 1}`,
    semester: item.explicitSem || (annual ? (idx < half ? SEMESTER_GANJIL : SEMESTER_GENAP) : normalizeSingleSemester(currentSemester, SEMESTER_GANJIL)),
    fullText: item.fullText,
    text: item.text,
  }));
}
function parseManualTpLines(rawText) {
  return parseManualTpEntries(rawText, SEMESTER_GANJIL).map((item) => item.fullText);
}
function isValidTpText(text) {
  if (!text) return false;
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length >= 10 && !/^[\.\-_=•\s]+$/.test(clean);
}
function extractTpEntriesFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  if (!htmlString) return [];
  const defaultSem = normalizeSingleSemester(fallbackSemester, SEMESTER_GANJIL);
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    const results = [];
    const seen = new Set();
    doc.querySelectorAll("table tr").forEach((tr) => {
      const cells = Array.from(tr.querySelectorAll("th, td")).map((c) => (c.textContent || "").replace(/\s+/g, " ").trim());
      const codeIdx = cells.findIndex((t) => /^TP[\.\-\s]*\d+\b/i.test(t));
      if (codeIdx !== -1) {
        const candidate = cells.slice(codeIdx + 1).find((c) => isValidTpText(c));
        if (candidate) {
          const clean = toDirectKkoSentence(candidate);
          if (!seen.has(clean)) {
            seen.add(clean);
            const semCell = cells.find((t) => /semester\s*[12]/i.test(t));
            results.push({
              code: cells[codeIdx],
              semester: semCell ? normalizeSingleSemester(semCell, defaultSem) : defaultSem,
              fullText: candidate,
              text: clean,
            });
          }
        }
      }
    });
    return results;
  } catch {
    return [];
  }
}
function extractTpListFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  return extractTpEntriesFromHtml(htmlString, fallbackSemester).map((i) => i.text);
}
function summarizeHtmlText(htmlString, maxChars = 3200) {
  if (!htmlString) return "";
  const doc = new DOMParser().parseFromString(htmlString, "text/html");
  return (doc.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, maxChars);
}

// =====================================================================
// MODUL 0: KALENDER PENDIDIKAN (KALDIK) & PRESET LIBUR NASIONAL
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

const KALDIK_CROSS_MONTH_MODES = Object.freeze([
  { value: "majority", label: "Mayoritas Hari (Anti-Ganda)" },
  { value: "monday", label: "Ikut Hari Senin (Anti-Ganda)" },
  { value: "per_month", label: "Hitung di Masing-masing Bulan" },
]);

const NATIONAL_HOLIDAY_PRESETS = Object.freeze({
  "2025/2026": [
    { id: "ln_25_08_17", title: "Proklamasi Kemerdekaan RI", startDate: "2025-08-17", endDate: "2025-08-17", category: "libur_nasional" },
    { id: "ln_25_12_25", title: "Hari Natal", startDate: "2025-12-25", endDate: "2025-12-25", category: "libur_nasional" },
    { id: "ln_26_01_01", title: "Tahun Baru Masehi", startDate: "2026-01-01", endDate: "2026-01-01", category: "libur_nasional" },
    { id: "ln_26_05_01", title: "Hari Buruh Internasional", startDate: "2026-05-01", endDate: "2026-05-01", category: "libur_nasional" },
    { id: "ln_26_06_01", title: "Hari Lahir Pancasila", startDate: "2026-06-01", endDate: "2026-06-01", category: "libur_nasional" },
  ],
  "2026/2027": [
    { id: "ln_26_08_17", title: "Proklamasi Kemerdekaan RI", startDate: "2026-08-17", endDate: "2026-08-17", category: "libur_nasional" },
    { id: "ln_26_12_25", title: "Hari Natal", startDate: "2026-12-25", endDate: "2026-12-25", category: "libur_nasional" },
    { id: "ln_27_01_01", title: "Tahun Baru Masehi", startDate: "2027-01-01", endDate: "2027-01-01", category: "libur_nasional" },
    { id: "ln_27_05_01", title: "Hari Buruh Internasional", startDate: "2027-05-01", endDate: "2027-05-01", category: "libur_nasional" },
    { id: "ln_27_06_01", title: "Hari Lahir Pancasila", startDate: "2027-06-01", endDate: "2027-06-01", category: "libur_nasional" },
  ],
  "2027/2028": [
    { id: "ln_27_08_17", title: "Proklamasi Kemerdekaan RI", startDate: "2027-08-17", endDate: "2027-08-17", category: "libur_nasional" },
    { id: "ln_27_12_25", title: "Hari Natal", startDate: "2027-12-25", endDate: "2027-12-25", category: "libur_nasional" },
    { id: "ln_28_01_01", title: "Tahun Baru Masehi", startDate: "2028-01-01", endDate: "2028-01-01", category: "libur_nasional" },
    { id: "ln_28_05_01", title: "Hari Buruh Internasional", startDate: "2028-05-01", endDate: "2028-05-01", category: "libur_nasional" },
    { id: "ln_28_06_01", title: "Hari Lahir Pancasila", startDate: "2028-06-01", endDate: "2028-06-01", category: "libur_nasional" },
  ],
});

function getNationalHolidaysForYear(tahunPelajaran = "2026/2027") {
  const key = String(tahunPelajaran || "").trim();
  if (NATIONAL_HOLIDAY_PRESETS[key]) {
    return NATIONAL_HOLIDAY_PRESETS[key].map((item) => ({ ...item }));
  }
  const match = key.match(/(\d{4})\D+(\d{4})/);
  const startYear = match ? parseInt(match[1], 10) : 2026;
  const endYear = match ? parseInt(match[2], 10) : startYear + 1;
  return [
    { id: `ln_${startYear}_08_17`, title: "Proklamasi Kemerdekaan RI", startDate: `${startYear}-08-17`, endDate: `${startYear}-08-17`, category: "libur_nasional" },
    { id: `ln_${startYear}_12_25`, title: "Hari Natal", startDate: `${startYear}-12-25`, endDate: `${startYear}-12-25`, category: "libur_nasional" },
    { id: `ln_${endYear}_01_01`, title: "Tahun Baru Masehi", startDate: `${endYear}-01-01`, endDate: `${endYear}-01-01`, category: "libur_nasional" },
    { id: `ln_${endYear}_05_01`, title: "Hari Buruh Internasional", startDate: `${endYear}-05-01`, endDate: `${endYear}-05-01`, category: "libur_nasional" },
    { id: `ln_${endYear}_06_01`, title: "Hari Lahir Pancasila", startDate: `${endYear}-06-01`, endDate: `${endYear}-06-01`, category: "libur_nasional" },
  ];
}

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
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function isKaldikSchoolDay(date, effectiveDaysPerWeek) {
  const day = date.getDay();
  if (day === 0) return false;
  if (Number(effectiveDaysPerWeek) === 5 && day === 6) return false;
  return true;
}
function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  return d;
}
function getCrossMonthOwnerKey(weekStartDate, safeDaysPerWeek, mode) {
  if (mode === "monday") {
    return `${weekStartDate.getFullYear()}-${weekStartDate.getMonth() + 1}`;
  }
  // Default: "majority" -> bulan yang memiliki hari sekolah efektif terbanyak pada minggu tsb
  const counts = new Map();
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStartDate.getFullYear(), weekStartDate.getMonth(), weekStartDate.getDate() + i);
    if (isKaldikSchoolDay(d, safeDaysPerWeek)) {
      const k = `${d.getFullYear()}-${d.getMonth() + 1}`;
      counts.set(k, (counts.get(k) || 0) + 1);
    }
  }
  let bestKey = `${weekStartDate.getFullYear()}-${weekStartDate.getMonth() + 1}`;
  let bestCount = -1;
  counts.forEach((cnt, key) => {
    if (cnt > bestCount) {
      bestCount = cnt;
      bestKey = key;
    }
  });
  return bestKey;
}
function calculateKaldik({
  tahunPelajaran = "2026/2027",
  effectiveDaysPerWeek = 5,
  events = [],
  jpPerWeek = 4,
  crossMonthMode = "majority",
}) {
  const { startYear, endYear } = parseKaldikAcademicYear(tahunPelajaran);
  const safeDaysPerWeek = Number(effectiveDaysPerWeek) === 6 ? 6 : 5;
  const safeJpPerWeek = Math.max(1, Number(jpPerWeek) || 1);
  const eventMap = new Map();
  (Array.isArray(events) ? events : []).forEach((ev) => {
    if (!ev?.startDate || !ev?.endDate) return;
    const start = new Date(`${ev.startDate}T00:00:00`);
    const end = new Date(`${ev.endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || end < start) return;
    const cur = new Date(start);
    while (cur <= end) {
      const iso = toKaldikISODate(cur);
      eventMap.set(iso, [...(eventMap.get(iso) || []), ev]);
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
    const weeks = [];
    const cursor = getMondayOfWeek(firstDay);
    while (cursor <= lastDay) {
      const weekStartDate = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const ownerKey =
        crossMonthMode === "per_month"
          ? monthKey
          : getCrossMonthOwnerKey(weekStartDate, safeDaysPerWeek, crossMonthMode);
      const isOwnedByThisMonth = ownerKey === monthKey;

      const weekDays = [];
      let schoolDays = 0;
      let markedDays = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + i);
        const inMonth = d.getMonth() === monthIndex && d.getFullYear() === year;
        const iso = toKaldikISODate(d);
        const dayEvents = eventMap.get(iso) || [];
        const isEffDay = inMonth && isKaldikSchoolDay(d, safeDaysPerWeek);
        if (isEffDay) {
          schoolDays += 1;
          if (dayEvents.length > 0) markedDays += 1;
        }
        weekDays.push({ iso, day: d.getDate(), inMonth, isEffDay, events: dayEvents });
      }
      const status =
        schoolDays === 0
          ? "neutral"
          : !isOwnedByThisMonth
          ? "cross_month_other"
          : markedDays >= schoolDays
          ? "non_effective"
          : "effective";
      const isPartial = status === "effective" && markedDays > 0;
      weeks.push({
        weekStart: toKaldikISODate(cursor),
        days: weekDays,
        schoolDaysInMonth: schoolDays,
        markedSchoolDaysInMonth: markedDays,
        effectiveDaysInMonth: Math.max(0, schoolDays - markedDays),
        status,
        isPartial,
        isOwnedByThisMonth,
      });
      cursor.setDate(cursor.getDate() + 7);
    }
    return {
      key: monthKey,
      year,
      monthIndex,
      monthName: KALDIK_MONTH_NAMES_ID[monthIndex],
      semester,
      weeks,
      totalWeeks: weeks.filter((w) => w.status === "effective" || w.status === "non_effective").length,
      nonEffectiveWeeks: weeks.filter((w) => w.status === "non_effective").length,
      effectiveWeeks: weeks.filter((w) => w.status === "effective").length,
      partialMarkedDays: weeks.reduce((s, w) => s + (w.isPartial ? w.markedSchoolDaysInMonth : 0), 0),
      totalEffectiveDays: weeks.reduce((s, w) => s + w.effectiveDaysInMonth, 0),
    };
  });
  const summarize = (sem) => {
    const list = sem ? months.filter((m) => m.semester === sem) : months;
    const effectiveWeeks = list.reduce((a, m) => a + m.effectiveWeeks, 0);
    return {
      totalWeeks: list.reduce((a, m) => a + m.totalWeeks, 0),
      nonEffectiveWeeks: list.reduce((a, m) => a + m.nonEffectiveWeeks, 0),
      effectiveWeeks,
      partialMarkedDays: list.reduce((a, m) => a + m.partialMarkedDays, 0),
      totalEffectiveDays: list.reduce((a, m) => a + m.totalEffectiveDays, 0),
      jp: effectiveWeeks * safeJpPerWeek,
    };
  };
  return {
    tahunPelajaran: `${startYear}/${endYear}`,
    effectiveDaysPerWeek: safeDaysPerWeek,
    jpPerWeek: safeJpPerWeek,
    crossMonthMode,
    months,
    sem1: summarize(1),
    sem2: summarize(2),
    annual: summarize(null),
  };
}

function SiPerangkatWorkspace() {
  const [tahunPelajaran, setTahunPelajaran] = useState("2026/2027");
  const [jpSemester1, setJpSemester1] = useState(DEFAULT_JP_SEM_1);
  const [jpSemester2, setJpSemester2] = useState(DEFAULT_JP_SEM_2);
  const [kaldikDaysPerWeek, setKaldikDaysPerWeek] = useState(5);
  const [kaldikJpPerWeek, setKaldikJpPerWeek] = useState(4);
  const [kaldikCrossMonthMode, setKaldikCrossMonthMode] = useState("majority");
  const [kaldikRegionLabel, setKaldikRegionLabel] = useState("");
  const [kaldikEvents, setKaldikEvents] = useState([
    { id: "ev_default_1", title: "MPLS & Penyesuaian Awal Tahun", startDate: "2026-07-13", endDate: "2026-07-17", category: "kegiatan" },
    { id: "ev_default_2", title: "Sumatif Tengah Semester (STS) Ganjil", startDate: "2026-09-21", endDate: "2026-09-25", category: "asesmen" },
    { id: "ev_default_3", title: "Libur Akhir Semester 1", startDate: "2026-12-21", endDate: "2027-01-01", category: "libur_semester" },
  ]);
  const [kaldikDraftEvent, setKaldikDraftEvent] = useState({
    title: "",
    startDate: "2026-08-17",
    endDate: "2026-08-17",
    category: "libur_nasional",
  });
  const [statusMsg, setStatusMsg] = useState(null);
  const importInputRef = useRef(null);

  const notify = (type, text) => setStatusMsg({ type, text });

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

  function handleLoadNationalHolidays() {
    const presets = getNationalHolidaysForYear(tahunPelajaran);
    setKaldikEvents((prev) => {
      const existingKeys = new Set(
        prev.map((ev) => `${ev.title}|${ev.startDate}|${ev.endDate}`)
      );
      const additions = presets.filter(
        (ev) => !existingKeys.has(`${ev.title}|${ev.startDate}|${ev.endDate}`)
      );
      notify(
        "success",
        additions.length > 0
          ? `${additions.length} hari libur nasional (${tahunPelajaran}) ditambahkan.`
          : "Preset libur nasional untuk tahun ajaran ini sudah ada."
      );
      return [...prev, ...additions];
    });
  }

  function handleExportKaldikPreset() {
    const payload = {
      schemaVersion: 1,
      app: "SiPerangkat",
      regionLabel: kaldikRegionLabel.trim() || "Sekolah / Daerah",
      tahunPelajaran,
      effectiveDaysPerWeek: kaldikDaysPerWeek,
      jpPerWeek: kaldikJpPerWeek,
      crossMonthMode: kaldikCrossMonthMode,
      events: kaldikEvents,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const safeRegion = (kaldikRegionLabel || "daerah").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const safeTa = tahunPelajaran.replace(/[^0-9]+/g, "-");
    const a = document.createElement("a");
    a.href = url;
    a.download = `kaldik-${safeRegion}-${safeTa}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("success", "Preset Kaldik berhasil diekspor ke file JSON.");
  }

  function handleImportKaldikPreset(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}"));
        if (!Array.isArray(data.events)) {
          notify("error", "Format JSON tidak valid: properti 'events' tidak ditemukan.");
          return;
        }
        if (typeof data.tahunPelajaran === "string" && data.tahunPelajaran.trim()) {
          setTahunPelajaran(data.tahunPelajaran.trim());
        }
        if (data.effectiveDaysPerWeek === 5 || data.effectiveDaysPerWeek === 6) {
          setKaldikDaysPerWeek(data.effectiveDaysPerWeek);
        }
        if (Number(data.jpPerWeek) >= 1) {
          setKaldikJpPerWeek(Math.max(1, Number(data.jpPerWeek)));
        }
        if (["majority", "monday", "per_month"].includes(data.crossMonthMode)) {
          setKaldikCrossMonthMode(data.crossMonthMode);
        }
        if (typeof data.regionLabel === "string") {
          setKaldikRegionLabel(data.regionLabel);
        }
        const cleanedEvents = data.events
          .filter((ev) => ev && ev.title && ev.startDate && ev.endDate)
          .map((ev, idx) => ({
            id: ev.id || `imp_${Date.now()}_${idx}`,
            title: String(ev.title).trim(),
            startDate: String(ev.startDate).trim(),
            endDate: String(ev.endDate).trim(),
            category: KALDIK_CATEGORY_META[ev.category] ? ev.category : "kegiatan",
          }));
        setKaldikEvents(cleanedEvents);
        notify(
          "success",
          `Preset Kaldik "${data.regionLabel || file.name}" dimuat (${cleanedEvents.length} kegiatan).`
        );
      } catch {
        notify("error", "Gagal membaca file JSON preset Kaldik.");
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function handleApplyKaldikToJp(silent = false) {
    setJpSemester1(`${kaldikResult.sem1.jp} JP`);
    setJpSemester2(`${kaldikResult.sem2.jp} JP`);
    if (!silent) {
      notify("success", `JP disinkronkan: Sem 1 = ${kaldikResult.sem1.jp} JP, Sem 2 = ${kaldikResult.sem2.jp} JP.`);
    }
  }

  function handleAddKaldikEvent() {
    const title = (kaldikDraftEvent.title || "").trim();
    if (!title || !kaldikDraftEvent.startDate || !kaldikDraftEvent.endDate) return;
    setKaldikEvents((prev) => [...prev, { ...kaldikDraftEvent, id: `ev_${Date.now()}`, title }]);
    setKaldikDraftEvent((prev) => ({ ...prev, title: "" }));
  }

  function handleRemoveKaldikEvent(id) {
    setKaldikEvents((prev) => prev.filter((ev) => ev.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 space-y-4">
      {statusMsg && (
        <div
          className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
            statusMsg.type === "error"
              ? "bg-rose-50 text-rose-900 border-rose-200"
              : "bg-emerald-50 text-emerald-900 border-emerald-200"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="space-y-3 text-xs text-slate-800 max-w-5xl mx-auto">
        <div className="bg-white border border-indigo-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-indigo-950">
                0. Kalender Pendidikan (Kaldik) — {kaldikResult.tahunPelajaran}
              </h3>
              <p className="text-[11px] text-slate-500">
                Sem 1: {kaldikResult.sem1.effectiveWeeks} mgg ({kaldikResult.sem1.jp} JP / tersimpan: {jpSemester1}) ·
                Sem 2: {kaldikResult.sem2.effectiveWeeks} mgg ({kaldikResult.sem2.jp} JP / tersimpan: {jpSemester2})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportKaldikPreset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor JSON
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
              >
                <Upload className="w-3.5 h-3.5" />
                Impor JSON
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportKaldikPreset}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => handleApplyKaldikToJp(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white"
              >
                Sinkronkan JP
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <input
              type="text"
              value={kaldikRegionLabel}
              onChange={(e) => setKaldikRegionLabel(e.target.value)}
              placeholder="Label Daerah / Sekolah"
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
            />
            <input
              type="text"
              value={tahunPelajaran}
              onChange={(e) => setTahunPelajaran(e.target.value)}
              placeholder="2026/2027"
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
            />
            <select
              value={kaldikDaysPerWeek}
              onChange={(e) => setKaldikDaysPerWeek(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
            >
              <option value={5}>5 Hari Sekolah (Sen–Jum)</option>
              <option value={6}>6 Hari Sekolah (Sen–Sab)</option>
            </select>
            <select
              value={kaldikCrossMonthMode}
              onChange={(e) => setKaldikCrossMonthMode(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
              title="Aturan perhitungan minggu yang melintasi batas bulan"
            >
              {KALDIK_CROSS_MONTH_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={20}
              value={kaldikJpPerWeek}
              onChange={(e) => setKaldikJpPerWeek(Math.max(1, Number(e.target.value) || 1))}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
              title="JP per minggu efektif"
            />
          </div>
        </div>

        <div className="bg-white border border-indigo-200 rounded-xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-indigo-950">
              Input Manual Rentang Tanggal Kegiatan / Hari Penting Sekolah
            </div>
            <button
              type="button"
              onClick={handleLoadNationalHolidays}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200"
            >
              Muat Libur Nasional ({tahunPelajaran})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input
              type="text"
              value={kaldikDraftEvent.title}
              onChange={(e) => setKaldikDraftEvent((p) => ({ ...p, title: e.target.value }))}
              placeholder="Nama kegiatan"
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
            <button
              type="button"
              onClick={handleAddKaldikEvent}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white"
            >
              Tambah
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {kaldikEvents.map((ev) => {
              const meta = KALDIK_CATEGORY_META[ev.category] || KALDIK_CATEGORY_META.kegiatan;
              return (
                <span key={ev.id} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${meta.badge}`}>
                  <strong>{ev.title}</strong> ({ev.startDate} s.d. {ev.endDate})
                  <button type="button" onClick={() => handleRemoveKaldikEvent(ev.id)} className="font-bold">×</button>
                </span>
              );
            })}
          </div>
        </div>
      </div>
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
