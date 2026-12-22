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
  Stamp,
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

const DEFAULT_KOP_CONFIG = Object.freeze({
  enabled: true,
  autoApplyOnGenerate: true,
  instansiLine: "PEMERINTAH KABUPATEN / KOTA • DINAS PENDIDIKAN",
  schoolNameOverride: "",
  addressLine: "Jl. Pendidikan No. 1, Kecamatan ..., Kabupaten/Kota ... — Kode Pos .....",
  contactLine: "Telp. (021) ......... | Email: sekolah@example.sch.id | Website: www.sekolah.sch.id",
  leftLogo: "",
  rightLogo: "",
  borderStyle: "double", // "double" | "solid" | "none"
  align: "center", // "center" | "left"
  fontSizePt: 11.5,
});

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
    // Abaikan
  }
}

function safeLocalRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Abaikan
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

function buildKopHeaderHtml(kopConfig, namaSekolah, fallbackLogo = "") {
  const cfg = { ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) };
  if (!cfg.enabled) return "";

  const schoolTitle = (cfg.schoolNameOverride || namaSekolah || "SATUAN PENDIDIKAN").trim();
  const instansi = (cfg.instansiLine || "").trim();
  const address = (cfg.addressLine || "").trim();
  const contact = (cfg.contactLine || "").trim();
  const leftImg = cfg.leftLogo || fallbackLogo || "";
  const rightImg = cfg.rightLogo || "";
  const align = cfg.align === "left" ? "left" : "center";
  const fontSize = Math.max(9.5, Math.min(14, Number(cfg.fontSizePt) || 11.5));

  const borderCss =
    cfg.borderStyle === "none"
      ? "border-bottom:none;"
      : cfg.borderStyle === "solid"
      ? "border-bottom:2.5px solid #0f172a;"
      : "border-bottom:4px double #0f172a;";

  const renderLogoCell = (src, alt) => {
    if (!src) return `<td style="width:14%;border:none;padding:2px;"></td>`;
    return `<td style="width:14%;border:none;padding:2px 6px;vertical-align:middle;text-align:center;"><img src="${src}" alt="${escapeHtml(alt)}" style="max-height:70px;max-width:70px;object-fit:contain;display:inline-block;" /></td>`;
  };

  return `
<div class="kop-sekolah-header" data-kop-sekolah="true" style="margin-bottom:14px;padding-bottom:8px;${borderCss}font-family:'Times New Roman',Georgia,serif;color:#0f172a;">
  <table style="width:100%;border-collapse:collapse;border:none;margin:0;">
    <tbody>
      <tr>
        ${renderLogoCell(leftImg, "Logo Kiri")}
        <td style="border:none;padding:2px 8px;vertical-align:middle;text-align:${align};">
          ${instansi ? `<div style="font-size:${(fontSize * 0.92).toFixed(1)}pt;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;line-height:1.25;">${escapeHtml(instansi)}</div>` : ""}
          <div style="font-size:${(fontSize * 1.32).toFixed(1)}pt;font-weight:800;text-transform:uppercase;line-height:1.22;margin:1px 0;">${escapeHtml(schoolTitle)}</div>
          ${address ? `<div style="font-size:${(fontSize * 0.84).toFixed(1)}pt;color:#334155;line-height:1.3;">${escapeHtml(address)}</div>` : ""}
          ${contact ? `<div style="font-size:${(fontSize * 0.78).toFixed(1)}pt;color:#475569;line-height:1.25;">${escapeHtml(contact)}</div>` : ""}
        </td>
        ${renderLogoCell(rightImg, "Logo Kanan")}
      </tr>
    </tbody>
  </table>
</div>`.trim();
}

function stripKopFromHtml(htmlString) {
  if (!htmlString) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    doc.querySelectorAll('.kop-sekolah-header, [data-kop-sekolah="true"]').forEach((el) => el.remove());
    return doc.body.innerHTML.trim();
  } catch {
    return htmlString.replace(/<div[^>]*data-kop-sekolah=["']true["'][^>]*>[\s\S]*?<\/div>/gi, "").trim();
  }
}

function injectKopIntoDocument(htmlString, kopConfig, namaSekolah, fallbackLogo = "") {
  const cleanBody = stripKopFromHtml(htmlString || "");
  if (!cleanBody) return "";
  const kopHtml = buildKopHeaderHtml(kopConfig, namaSekolah, fallbackLogo);
  if (!kopHtml) return cleanBody;
  return `${kopHtml}\n${cleanBody}`;
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || "Terjadi kesalahan tampilan." };
  }
  handleResetStorage = () => {
    ["siperangkat_v2_5_draft", "siperangkat_kop_config"].forEach((k) => safeLocalRemove(k));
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
            <button type="button" onClick={this.handleResetStorage} className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white">
              Pulihkan &amp; Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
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
        const n = attr.name.toLowerCase();
        const v = (attr.value || "").trim().toLowerCase();
        if (n.startsWith("on") || ((n === "href" || n === "src") && v.startsWith("javascript:"))) {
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
  const idx = cleaned.search(/<(h1|h2|h3|h4|p|table|div|ul|ol|section)/i);
  if (idx > 0) cleaned = cleaned.slice(idx);
  return sanitizeGeneratedHtml(cleaned);
}

function stripHeavyBase64ForStorage(htmlString) {
  if (!htmlString) return "";
  return htmlString.replace(
    /<img[^>]+src=["']data:image\/[^"']+["'][^>]*>/gi,
    '<div style="padding:8px;border:1px dashed #93c5fd;border-radius:6px;color:#1e3a8a;font-size:11px;">[Gambar / Logo tersimpan terpisah]</div>'
  );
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
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : (tpSentence || "").trim();
}

function parseManualTpEntries(rawText, currentSemester = SEMESTER_GANJIL) {
  if (!rawText || !rawText.trim()) return [];
  const annual = isAnnualSemester(currentSemester);
  const items = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      let explicitSem = null;
      let working = line;
      const m = working.match(
        /^[\[\(]?\s*(semester\s*[12](?:\s*\((?:ganjil|genap)\))?|sem[\.\s]*[12]|s[12])\s*[\]\):\-\|]\s*(.+)$/i
      );
      if (m) {
        explicitSem = normalizeSingleSemester(m[1], SEMESTER_GANJIL);
        working = m[2].trim();
      }
      working = working.replace(/^(TP[\.\-\s]*\d+\s*[:\.\-\)]\s*|\d+[\.\-\)]\s*|[•\-\*]\s*)/i, "").trim();
      if (working.length < 6) return null;
      return { explicitSem, fullText: working, text: toDirectKkoSentence(working) };
    })
    .filter(Boolean);

  const splitIndex = Math.ceil(items.length / 2);
  return items.map((item, idx) => ({
    code: `TP.${idx + 1}`,
    semester: item.explicitSem
      ? item.explicitSem
      : annual
      ? idx < splitIndex
        ? SEMESTER_GANJIL
        : SEMESTER_GENAP
      : normalizeSingleSemester(currentSemester, SEMESTER_GANJIL),
    fullText: item.fullText,
    text: item.text,
  }));
}

function extractTpEntriesFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  if (!htmlString) return [];
  const defaultSem = normalizeSingleSemester(fallbackSemester, SEMESTER_GANJIL);
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    const out = [];
    const seen = new Set();
    doc.querySelectorAll("table tr").forEach((tr) => {
      const cells = Array.from(tr.querySelectorAll("td")).map((c) => (c.textContent || "").replace(/\s+/g, " ").trim());
      if (cells.length < 2) return;
      const tpCode = cells.find((c) => /^TP\.\d+$/i.test(c));
      if (!tpCode) return;
      const semCell = cells.find((c) => /semester\s*[12]/i.test(c));
      const candidate = cells.slice().reverse().find((c) => c.length >= 12 && !/keimanan|kolaborasi/i.test(c));
      const text = toDirectKkoSentence(candidate || "");
      if (text && !seen.has(text)) {
        seen.add(text);
        out.push({
          code: tpCode.toUpperCase(),
          semester: semCell ? normalizeSingleSemester(semCell, defaultSem) : defaultSem,
          fullText: candidate || text,
          text,
        });
      }
    });
    return out;
  } catch {
    return [];
  }
}

function summarizeHtmlText(htmlString, maxChars = 2500) {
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
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", () => reject(new Error(`Gagal memuat ${src}`)), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(script);
  });
  return globalCheck();
}

async function exportHtmlToRealDocxOrFallback(preparedHtml, fileBaseName) {
  const fullHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8" />
<style>
  body { font-family: "Times New Roman", serif; font-size: 11.5pt; line-height: 1.45; color: #0f172a; }
  h2 { text-align: center; font-size: 14pt; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; }
  h3 { font-size: 12pt; background: #eef2ff; padding: 4px 8px; margin-top: 14px; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0; }
  th, td { border: 1px solid #1e293b; padding: 6px 8px; vertical-align: top; }
  th { background: #e2e8f0; }
</style></head><body>${preparedHtml}</body></html>`;
  try {
    const htmlDocx = await loadExternalScript(
      "https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.min.js",
      () => window.htmlDocx
    );
    if (htmlDocx?.asBlob) {
      const blob = htmlDocx.asBlob(fullHtml, { orientation: "portrait" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileBaseName}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      return `${fileBaseName}.docx`;
    }
  } catch {
    // Fallback .doc
  }
  const blob = new Blob(["\ufeff", fullHtml], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileBaseName}.doc`;
  a.click();
  URL.revokeObjectURL(url);
  return `${fileBaseName}.doc`;
}

async function callGeminiText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Gemini API Key belum diisi.");
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.55, maxOutputTokens: 32768 },
      }),
    }
  );
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (!text.trim()) throw new Error("Respons kosong dari Gemini.");
  return { html: cleanHtmlOutput(text), providerName: "Google Gemini (gemini-2.5-flash)" };
}

async function callOpenAIText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("OpenAI API Key belum diisi.");
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], temperature: 0.55 }),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error?.message || `OpenAI HTTP ${resp.status}`);
  const text = data?.choices?.[0]?.message?.content || "";
  return { html: cleanHtmlOutput(text), providerName: "ChatGPT (gpt-4o-mini)" };
}

async function callClaudeText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Claude API Key belum diisi.");
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 16384,
      temperature: 0.55,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error?.message || `Claude HTTP ${resp.status}`);
  const text = (data?.content || []).map((b) => b.text || "").join("");
  return { html: cleanHtmlOutput(text), providerName: "Claude (Anthropic)" };
}

async function callAIWithFallback(prompt, config) {
  const keys = { gemini: (config.geminiKey || "").trim(), openai: (config.openaiKey || "").trim(), claude: (config.claudeKey || "").trim() };
  const seq = config.aiOrder === "auto" ? ["gemini", "openai", "claude"].filter((p) => keys[p]) : [config.aiOrder];
  if (!seq.length) throw new Error("Silakan masukkan minimal satu API Key AI terlebih dahulu.");
  let lastErr = null;
  for (const p of seq) {
    try {
      if (p === "gemini") return await callGeminiText(prompt, keys.gemini);
      if (p === "openai") return await callOpenAIText(prompt, keys.openai);
      if (p === "claude") return await callClaudeText(prompt, keys.claude);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("Semua mesin AI gagal merespons.");
}

function SiPerangkatWorkspace() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(hasFirebaseConfig);

  const [appBadge, setAppBadge] = useState(() => safeLocalGet("siperangkat_custom_badge") || DEFAULT_APP_BADGE);
  const [appTitle, setAppTitle] = useState(() => safeLocalGet("siperangkat_custom_title") || DEFAULT_APP_TITLE);
  const [appSubtitle, setAppSubtitle] = useState(() => safeLocalGet("siperangkat_custom_subtitle") || DEFAULT_APP_SUBTITLE);
  const [isEditingHeader, setIsEditingHeader] = useState(false);

  const [kopConfig, setKopConfig] = useState(() => {
    try {
      const saved = safeLocalGet("siperangkat_kop_config");
      return saved ? { ...DEFAULT_KOP_CONFIG, ...JSON.parse(saved) } : { ...DEFAULT_KOP_CONFIG };
    } catch {
      return { ...DEFAULT_KOP_CONFIG };
    }
  });
  const [showKopModal, setShowKopModal] = useState(false);
  const kopLeftInputRef = useRef(null);
  const kopRightInputRef = useRef(null);

  const [aiOrder, setAiOrder] = useState(() => safeLocalGet("ai_order") || "auto");
  const [geminiKey, setGeminiKey] = useState(() => safeLocalGet("gemini_api_key") || "");
  const [openaiKey, setOpenaiKey] = useState(() => safeLocalGet("openai_api_key") || "");
  const [claudeKey, setClaudeKey] = useState(() => safeLocalGet("claude_api_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [darkChrome, setDarkChrome] = useState(() => safeLocalGet("siperangkat_dark_chrome") === "1");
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
  const [jpSemester1, setJpSemester1] = useState(DEFAULT_JP_SEM_1);
  const [jpSemester2, setJpSemester2] = useState(DEFAULT_JP_SEM_2);
  const [durasiPertemuan, setDurasiPertemuan] = useState(DEFAULT_FORMAT_PERTEMUAN);

  const [mataPelajaran, setMataPelajaran] = useState("");
  const [cp, setCp] = useState("");
  const [manualTpInput, setManualTpInput] = useState("");
  const [jumlahTp, setJumlahTp] = useState("4");
  const [selectedCognitiveLevels, setSelectedCognitiveLevels] = useState(["C1", "C2", "C3", "C4", "C5", "C6"]);
  const [dimensiTerpilih, setDimensiTerpilih] = useState(["Penalaran Kritis", "Kolaborasi", "Komunikasi"]);

  const [activeTab, setActiveTab] = useState("tp");
  const [supervisiDocs, setSupervisiDocs] = useState(EMPTY_DOCS);
  const [templateDocs, setTemplateDocs] = useState(EMPTY_DOCS);
  const [activeDocModeByTab, setActiveDocModeByTab] = useState(() => ({
    kaldik: "supervisi", tp: "supervisi", atp: "supervisi", prota: "supervisi", promes: "supervisi",
    kktp: "supervisi", rpm: "supervisi", lkpd: "supervisi", materi: "supervisi",
  }));
  const [schoolTemplates, setSchoolTemplates] = useState(EMPTY_TEMPLATES);
  const [templateFileNames, setTemplateFileNames] = useState(EMPTY_TEMPLATES);

  const [tpList, setTpList] = useState([]);
  const [selectedTpIndex, setSelectedTpIndex] = useState(0);
  const [pendekatanKktp, setPendekatanKktp] = useState("Rubrik Penilaian");
  const [modelPembelajaran, setModelPembelajaran] = useState("Problem-Based Learning (PBL)");
  const [jumlahPertemuan, setJumlahPertemuan] = useState("2 Pertemuan");
  const [lkpdType, setLkpdType] = useState("soal");
  const [feedbackRevisi, setFeedbackRevisi] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [schoolLogoDataUrl, setSchoolLogoDataUrl] = useState(() => safeLocalGet("siperangkat_school_logo") || "");
  const [historyList, setHistoryList] = useState([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  const editorRef = useRef(null);
  const templateFileInputRef = useRef(null);

  const currentDocMode = activeDocModeByTab[activeTab] || "supervisi";
  const rawCurrentDocHtml = currentDocMode === "template" ? templateDocs[activeTab] : supervisiDocs[activeTab];
  const displayDocHtml = injectKopIntoDocument(rawCurrentDocHtml, kopConfig, namaSekolah, schoolLogoDataUrl);

  const notify = useCallback((type, text) => setStatusMsg({ type, text }), []);

  useEffect(() => {
    try {
      safeLocalSet("siperangkat_kop_config", JSON.stringify(kopConfig));
    } catch {
      // Abaikan
    }
  }, [kopConfig]);

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setAuthLoading(false);
      return;
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== displayDocHtml) {
      editorRef.current.innerHTML = displayDocHtml || "";
    }
  }, [activeTab, currentDocMode, displayDocHtml]);

  function handleKopLogoUpload(side, e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("error", "Ukuran logo maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setKopConfig((prev) => ({
        ...prev,
        [side === "left" ? "leftLogo" : "rightLogo"]: dataUrl,
      }));
      notify("success", `Logo ${side === "left" ? "kiri" : "kanan"} kop sekolah berhasil diunggah.`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function applyKopToAllExistingDocs() {
    const updateMap = (docsMap) => {
      const next = { ...EMPTY_DOCS() };
      DOC_TABS.forEach((t) => {
        if (docsMap[t.id]) {
          next[t.id] = injectKopIntoDocument(docsMap[t.id], kopConfig, namaSekolah, schoolLogoDataUrl);
        }
      });
      return next;
    };
    setSupervisiDocs((prev) => updateMap(prev));
    setTemplateDocs((prev) => updateMap(prev));
    setShowKopModal(false);
    notify("success", "Kop sekolah diterapkan ke seluruh dokumen yang sudah ada.");
  }

  function handleEditorBlur() {
    if (!editorRef.current) return;
    const stripped = stripKopFromHtml(editorRef.current.innerHTML);
    if (currentDocMode === "template") {
      setTemplateDocs((prev) => ({ ...prev, [activeTab]: stripped }));
    } else {
      setSupervisiDocs((prev) => ({ ...prev, [activeTab]: stripped }));
    }
  }

  async function handleGenerate(targetMode, isRevision = false) {
    setIsGenerating(true);
    setActiveDocModeByTab((prev) => ({ ...prev, [activeTab]: targetMode }));
    try {
      const basePrompt = `Anda adalah penyusun perangkat ajar Kemendikdasmen. Susun dokumen ${activeTab.toUpperCase()} untuk ${namaSekolah || "Sekolah"}, Mapel ${mataPelajaran || "-"}, ${fase} / ${kelas} / ${semester}, JP Sem 1: ${jpSemester1}, JP Sem 2: ${jpSemester2}, CP: "${cp}". ${
        isRevision && feedbackRevisi ? `Revisi: ${feedbackRevisi}` : ""
      } Keluarkan HTML murni (<h2>, <h3>, <table>).`;

      const { html, providerName } = await callAIWithFallback(basePrompt, { aiOrder, geminiKey, openaiKey, claudeKey });
      const finalHtml = kopConfig.autoApplyOnGenerate
        ? injectKopIntoDocument(html, kopConfig, namaSekolah, schoolLogoDataUrl)
        : html;

      if (targetMode === "template") {
        setTemplateDocs((prev) => ({ ...prev, [activeTab]: finalHtml }));
      } else {
        setSupervisiDocs((prev) => ({ ...prev, [activeTab]: finalHtml }));
      }

      if (activeTab === "tp") {
        const parsed = extractTpEntriesFromHtml(finalHtml, semester).map((e) => e.text);
        if (parsed.length) {
          setTpList(parsed);
          setSelectedTpIndex(0);
        }
      }
      if (isRevision) setFeedbackRevisi("");
      notify("success", `${activeTab.toUpperCase()} selesai disusun oleh ${providerName} (Kop Sekolah aktif).`);
    } catch (err) {
      notify("error", err.message || "Gagal menyusun dokumen.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDownloadCurrentWord() {
    const htmlWithKop = injectKopIntoDocument(
      editorRef.current?.innerHTML || rawCurrentDocHtml,
      kopConfig,
      namaSekolah,
      schoolLogoDataUrl
    );
    if (!htmlWithKop) {
      notify("error", "Belum ada dokumen di tab aktif.");
      return;
    }
    const saved = await exportHtmlToRealDocxOrFallback(htmlWithKop, `${activeTab.toUpperCase()}_SiPerangkat`);
    notify("success", `Diunduh: ${saved}`);
  }

  async function handleDownloadBundleWord() {
    const sections = DOC_TABS.map((t) => {
      const body = supervisiDocs[t.id] || templateDocs[t.id] || "";
      return body ? injectKopIntoDocument(body, kopConfig, namaSekolah, schoolLogoDataUrl) : "";
    }).filter(Boolean);

    if (!sections.length) {
      notify("error", "Belum ada dokumen untuk digabungkan.");
      return;
    }
    const combined = sections.join('<br clear="all" style="page-break-before:always" />');
    const saved = await exportHtmlToRealDocxOrFallback(combined, "Paket_Lengkap_SiPerangkat");
    notify("success", `Paket lengkap diunduh: ${saved}`);
  }

  function handlePrintPdf() {
    const htmlWithKop = injectKopIntoDocument(
      editorRef.current?.innerHTML || rawCurrentDocHtml,
      kopConfig,
      namaSekolah,
      schoolLogoDataUrl
    );
    if (!htmlWithKop) {
      notify("error", "Belum ada dokumen untuk dicetak.");
      return;
    }
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Cetak</title><style>body{font-family:"Times New Roman",serif;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #334155;padding:6px;}</style></head><body>${htmlWithKop}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  const completedCount = DOC_TABS.filter((t) => Boolean(supervisiDocs[t.id] || templateDocs[t.id])).length;
  const activeKeyCount = [geminiKey, openaiKey, claudeKey].filter((k) => k.trim()).length;

  return (
    <div className={`min-h-screen flex flex-col ${darkChrome ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <header className="px-4 py-3 border-b bg-white sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white mr-2">{appBadge}</span>
          <span className="font-extrabold text-sm">{appTitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowKopModal(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5"
          >
            <Stamp className="w-3.5 h-3.5"/>
            Kop Sekolah ({kopConfig.enabled ? "Aktif" : "Mati"})
          </button>
          <button type="button" onClick={() => setShowSetupModal(true)} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-900 border border-indigo-200 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5"/> Identitas
          </button>
          <button type="button" onClick={() => setShowKeyModal(true)} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300 flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5"/> {activeKeyCount} AI
          </button>
          <button type="button" onClick={handleDownloadCurrentWord} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white flex items-center gap-1">
            <Download className="w-3.5 h-3.5"/> Word
          </button>
          <button type="button" onClick={handleDownloadBundleWord} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white flex items-center gap-1">
            <Package className="w-3.5 h-3.5"/> Paket ({completedCount}/{DOC_TABS.length})
          </button>
          <button type="button" onClick={handlePrintPdf} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-white flex items-center gap-1">
            <Printer className="w-3.5 h-3.5"/> PDF
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className={`px-4 py-2 text-xs font-semibold border-b ${statusMsg.type === "error" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>
          {statusMsg.text}
        </div>
      )}

      <div className="px-4 py-2 bg-white border-b flex gap-1.5 overflow-x-auto">
        {DOC_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5"/>
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 bg-slate-50 border-b flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isGenerating}
          onClick={() => handleGenerate("supervisi", false)}
          className="px-4 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 text-white flex items-center gap-1.5 disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4"/>}
          Susun Dokumen (Dengan Kop Sekolah)
        </button>
        <input
          type="text"
          value={feedbackRevisi}
          onChange={(e) => setFeedbackRevisi(e.target.value)}
          placeholder="Catatan revisi..."
          className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-white"
        />
        <button
          type="button"
          disabled={isGenerating || !rawCurrentDocHtml}
          onClick={() => handleGenerate(currentDocMode, true)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 text-white flex items-center gap-1 disabled:opacity-40"
        >
          <RotateCcw className="w-3.5 h-3.5"/> Revisi AI
        </button>
      </div>

      <main className="flex-1 p-6">
        <div className="max-w-[980px] mx-auto bg-white text-slate-900 border rounded-2xl p-9 shadow min-h-[540px]">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleEditorBlur}
            className="focus:outline-none min-h-[480px]"
          />
        </div>
      </main>

      {/* === MODAL PENGATURAN KOP SEKOLAH === */}
      {showKopModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl border space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Pengaturan Kop Sekolah Global</h2>
                <p className="text-[11px] text-slate-500">Digunakan otomatis untuk semua dokumen yang dihasilkan, diunduh ke Word, dan dicetak.</p>
              </div>
              <button type="button" onClick={() => setShowKopModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4"/>
              </button>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={kopConfig.enabled}
                  onChange={(e) => setKopConfig((p) => ({ ...p, enabled: e.target.checked }))}
                />
                Aktifkan Kop Sekolah pada Dokumen
              </label>
              <label className="inline-flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={kopConfig.autoApplyOnGenerate}
                  onChange={(e) => setKopConfig((p) => ({ ...p, autoApplyOnGenerate: e.target.checked }))}
                />
                Otomatis sisipkan saat Generate AI
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Baris Instansi / Dinas</label>
                <input
                  type="text"
                  value={kopConfig.instansiLine}
                  onChange={(e) => setKopConfig((p) => ({ ...p, instansiLine: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Nama Sekolah (Kosongkan = Ikuti Identitas)</label>
                <input
                  type="text"
                  value={kopConfig.schoolNameOverride}
                  onChange={(e) => setKopConfig((p) => ({ ...p, schoolNameOverride: e.target.value }))}
                  placeholder={namaSekolah || "SD Negeri ..."}
                  className="w-full px-2.5 py-1.5 border rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold mb-1">Alamat Sekolah</label>
                <input
                  type="text"
                  value={kopConfig.addressLine}
                  onChange={(e) => setKopConfig((p) => ({ ...p, addressLine: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold mb-1">Kontak (Telepon / Email / Website)</label>
                <input
                  type="text"
                  value={kopConfig.contactLine}
                  onChange={(e) => setKopConfig((p) => ({ ...p, contactLine: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Gaya Garis Bawah</label>
                <select
                  value={kopConfig.borderStyle}
                  onChange={(e) => setKopConfig((p) => ({ ...p, borderStyle: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border rounded-lg bg-white"
                >
                  <option value="double">Garis Ganda (Resmi)</option>
                  <option value="solid">Garis Tunggal Tebal</option>
                  <option value="none">Tanpa Garis</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Perataan Teks Kop</label>
                <select
                  value={kopConfig.align}
                  onChange={(e) => setKopConfig((p) => ({ ...p, align: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border rounded-lg bg-white"
                >
                  <option value="center">Tengah</option>
                  <option value="left">Rata Kiri</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input ref={kopLeftInputRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("left", e)} className="hidden" />
                <button type="button" onClick={() => kopLeftInputRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-slate-100 border font-bold">
                  Logo Kiri
                </button>
                {kopConfig.leftLogo && (
                  <button type="button" onClick={() => setKopConfig((p) => ({ ...p, leftLogo: "" }))} className="text-rose-600 font-semibold">
                    Hapus
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input ref={kopRightInputRef} type="file" accept="image/*" onChange={(e) => handleKopLogoUpload("right", e)} className="hidden" />
                <button type="button" onClick={() => kopRightInputRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-slate-100 border font-bold">
                  Logo Kanan
                </button>
                {kopConfig.rightLogo && (
                  <button type="button" onClick={() => setKopConfig((p) => ({ ...p, rightLogo: "" }))} className="text-rose-600 font-semibold">
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="border rounded-xl p-4 bg-slate-50">
              <div className="text-[11px] font-bold text-slate-500 mb-2">Pratinjau Kop Sekolah</div>
              <div
                className="bg-white p-4 rounded-lg border"
                dangerouslySetInnerHTML={{
                  __html: buildKopHeaderHtml(kopConfig, namaSekolah, schoolLogoDataUrl) || "<p class='text-xs text-slate-400'>Kop dinonaktifkan</p>",
                }}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button type="button" onClick={() => setShowKopModal(false)} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100">
                Simpan Pengaturan
              </button>
              <button type="button" onClick={applyKopToAllExistingDocs} className="px-4 py-2 rounded-lg text-xs font-bold bg-teal-600 text-white">
                Terapkan ke Semua Dokumen Aktif
              </button>
            </div>
          </div>
        </div>
      )}

      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <h2 className="text-sm font-extrabold">API Key AI</h2>
            <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="Gemini API Key" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="OpenAI API Key" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <input type="password" value={claudeKey} onChange={(e) => setClaudeKey(e.target.value)} placeholder="Claude API Key" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowKeyModal(false)} className="px-3 py-1.5 rounded-lg text-xs bg-slate-100">Tutup</button>
              <button
                type="button"
                onClick={() => {
                  safeLocalSet("gemini_api_key", geminiKey.trim());
                  safeLocalSet("openai_api_key", openaiKey.trim());
                  safeLocalSet("claude_api_key", claudeKey.trim());
                  setShowKeyModal(false);
                  notify("success", "API Key tersimpan.");
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {showSetupModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3 shadow-2xl">
            <h2 className="text-sm font-extrabold">Identitas Sekolah &amp; Kurikulum</h2>
            <input type="text" value={namaSekolah} onChange={(e) => setNamaSekolah(e.target.value)} placeholder="Nama Sekolah" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <input type="text" value={mataPelajaran} onChange={(e) => setMataPelajaran(e.target.value)} placeholder="Mata Pelajaran" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <textarea rows={3} value={cp} onChange={(e) => setCp(e.target.value)} placeholder="Capaian Pembelajaran (CP)" className="w-full px-3 py-2 text-xs border rounded-lg" />
            <div className="flex justify-end">
              <button type="button" onClick={() => setShowSetupModal(false)} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white">Simpan</button>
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
      <SiPerangkatWorkspace/>
    </AppErrorBoundary>
  );
}
