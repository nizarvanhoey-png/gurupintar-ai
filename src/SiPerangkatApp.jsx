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
  { code: "C1", name: "Mengingat", band: "LOTS • SD", desc: "Menyebutkan, menunjukkan, memilih, menuliskan, memasangkan", kkoHint: "menyebutkan, menunjukkan, memilih, mengidentifikasi, menuliskan, membaca, menghafal, memasangkan", sdKkOs: ["Menyebutkan", "Menunjukkan", "Memilih", "Mengidentifikasi", "Menuliskan", "Membaca", "Menghafal", "Memasangkan"] },
  { code: "C2", name: "Memahami", band: "LOTS • SD", desc: "Menjelaskan, mengelompokkan, membedakan, memberi contoh", kkoHint: "menjelaskan, mengelompokkan, membedakan, menceritakan kembali, memberi contoh, mengartikan, menyimpulkan", sdKkOs: ["Menjelaskan", "Mengelompokkan", "Membedakan", "Menceritakan kembali", "Memberi contoh", "Mengartikan", "Menyimpulkan"] },
  { code: "C3", name: "Menerapkan", band: "MOTS • SD", desc: "Menggunakan, melakukan, menghitung, mempraktikkan, memeragakan", kkoHint: "menggunakan, menerapkan, melakukan, menghitung, mempraktikkan, memeragakan, mendemonstrasikan", sdKkOs: ["Menggunakan", "Menerapkan", "Melakukan", "Menghitung", "Mempraktikkan", "Memeragakan", "Mendemonstrasikan"] },
  { code: "C4", name: "Menganalisis", band: "HOTS • SD", desc: "Membandingkan, mengurutkan, menemukan, memecahkan", kkoHint: "membandingkan, mengurutkan, menemukan, menganalisis, memecahkan, mengaitkan, menelaah", sdKkOs: ["Membandingkan", "Mengurutkan", "Menemukan", "Menganalisis", "Memecahkan", "Mengaitkan", "Menelaah"] },
  { code: "C5", name: "Mengevaluasi", band: "HOTS • SD", desc: "Menilai, membuktikan, menyimpulkan hasil, mempertahankan pendapat", kkoHint: "memilih berdasarkan kriteria, menilai, membuktikan, mempertahankan pendapat, menyimpulkan hasil", sdKkOs: ["Memilih berdasarkan kriteria", "Menilai", "Membuktikan", "Mempertahankan pendapat", "Menyimpulkan hasil"] },
  { code: "C6", name: "Mencipta", band: "HOTS • SD", desc: "Membuat, menyusun, merancang, menggambar, membangun karya", kkoHint: "membuat, menyusun, merancang, menggambar, membangun, menciptakan, menghasilkan karya", sdKkOs: ["Membuat", "Menyusun", "Merancang", "Menggambar", "Membangun", "Menciptakan", "Menghasilkan karya"] },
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
const JUMLAH_PERTEMUAN_OPTIONS = ["2 Pertemuan", "3 Pertemuan", "4 Pertemuan", "5 Pertemuan", "6 Pertemuan", "7 Pertemuan", "8 Pertemuan", "9 Pertemuan", "10 Pertemuan"];

const DOC_TABS = Object.freeze([
  { id: "kaldik", label: "Kaldik", fullName: "Kalender Pendidikan & Alokasi JP (Kaldik)", icon: CalendarDays },
  { id: "tp", label: "TP", fullName: "Tujuan Pembelajaran (TP)", icon: FileCheck2 },
  { id: "atp", label: "ATP", fullName: "Alur Tujuan Pembelajaran (ATP)", icon: Layers },
  { id: "prota", label: "Prota", fullName: "Program Tahunan (Prota)", icon: CalendarDays },
  { id: "promes", label: "Promes", fullName: "Program Semester (Promes)", icon: CalendarRange },
  { id: "kktp", label: "KKTP", fullName: "Kriteria Ketercapaian TP (KKTP)", icon: ClipboardCheck },
  { id: "rpm", label: "Modul Ajar / RPM", fullName: "Rencana Pembelajaran Mendalam (RPM)", icon: BookOpen },
  { id: "lkpd", label: "LKPD Siswa", fullName: "Lembar Kerja Peserta Didik (LKPD)", icon: Box },
  { id: "materi", label: "Materi, Glosarium & Pustaka", fullName: "Materi Pembelajaran, Glosarium & Daftar Pustaka", icon: BookMarked },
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

const EMPTY_DOCS = () => ({ kaldik: "", tp: "", atp: "", prota: "", promes: "", kktp: "", rpm: "", lkpd: "", materi: "" });
const EMPTY_TEMPLATES = () => ({ kaldik: "", tp: "", atp: "", prota: "", promes: "", kktp: "", rpm: "", lkpd: "", materi: "" });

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
  try { const val = window.localStorage.getItem(key); return val !== null ? val : fallback; } catch { return fallback; }
}
function safeLocalSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch {}
}
function safeLocalRemove(key) {
  try { window.localStorage.removeItem(key); } catch {}
}

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, errorMessage: "" }; }
  static getDerivedStateFromError(error) { return { hasError: true, errorMessage: error?.message || "Terjadi kesalahan tampilan." }; }
  handleResetStorage = () => {
    ["siperangkat_v2_5_draft", "siperangkat_v14_3_draft", "siperangkat_v10_draft"].forEach((k) => safeLocalRemove(k));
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
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function sanitizeGeneratedHtml(rawHtml) {
  if (!rawHtml) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");
    ["script", "iframe", "object", "embed", "form", "link", "meta", "style"].forEach((tag) => doc.querySelectorAll(tag).forEach((el) => el.remove()));
    doc.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = (attr.value || "").trim().toLowerCase();
        if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) el.removeAttribute(attr.name);
      });
    });
    return doc.body.innerHTML.trim();
  } catch { return rawHtml; }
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
  return htmlString.replace(/<img[^>]+src=["']data:image\/[^"']+["'][^>]*>/gi, '<div style="padding:10px;border:1px dashed #93c5fd;border-radius:8px;color:#1e3a8a;font-size:11px;">[Ilustrasi 3D AI]</div>');
}
function parseManualTpEntries(rawText, currentSemester = SEMESTER_GANJIL) {
  if (!rawText || !rawText.trim()) return [];
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const annual = isAnnualSemester(currentSemester);
  const items = [];
  lines.forEach((line) => {
    let explicitSem = null;
    let working = line;
    const m = working.match(/^\[?\(?(semester\s*[12](?:\s*\((?:ganjil|genap)\))?|sem[\.\s]*[12]|s[12])[\]\):\-\|]\s*(.+)$/i);
    if (m) { explicitSem = normalizeSingleSemester(m[1], SEMESTER_GANJIL); working = m[2].trim(); }
    working = working.replace(/^(TP[\.\-\s]*\d+\s*[:\.\-\)]\s*|\d+[\.\-\)]\s*|[•\-\*]\s*)/i, "").trim();
    if (working.length >= 6) items.push({ explicitSem, fullText: working, text: toDirectKkoSentence(working) });
  });
  const half = Math.ceil(items.length / 2);
  return items.map((item, idx) => ({
    code: `TP.${idx + 1}`,
    semester: item.explicitSem || (annual ? (idx < half ? SEMESTER_GANJIL : SEMESTER_GENAP) : normalizeSingleSemester(currentSemester, SEMESTER_GANJIL)),
    fullText: item.fullText,
    text: item.text,
  }));
}
function toDirectKkoSentence(tpSentence) {
  const cleaned = (tpSentence || "").trim().replace(/^TP[\.\-\s]*\d+\s*[:\.\-\)]\s*/i, "").replace(/^(setelah\s+[^,]+,\s*|melalui\s+[^,]+,\s*|dengan\s+[^,]+,\s*)?(peserta\s+didik|siswa|murid)\s+(diharapkan\s+)?(mampu|dapat|bisa|akan)\s+(untuk\s+)?/i, "").trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : (tpSentence || "").trim();
}
function isValidTpText(text) {
  if (!text) return false;
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length >= 10 && !/^(total|jumlah|rekap|catatan|keterangan)\b/i.test(clean);
}
function extractTpEntriesFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  if (!htmlString) return [];
  const defaultSem = normalizeSingleSemester(fallbackSemester, SEMESTER_GANJIL);
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    const results = [];
    doc.querySelectorAll("table tr").forEach((tr) => {
      const cells = Array.from(tr.querySelectorAll("td")).map((td) => (td.textContent || "").replace(/\s+/g, " ").trim());
      const tpCode = cells.find((c) => /^TP[\.\-\s]*\d+$/i.test(c));
      if (tpCode) {
        const candidate = cells.find((c) => isValidTpText(c) && !/^Semester/i.test(c));
        if (candidate) {
          const semCell = cells.find((c) => /^Semester\s*[12]/i.test(c));
          results.push({ code: tpCode, semester: semCell ? normalizeSingleSemester(semCell, defaultSem) : defaultSem, fullText: candidate, text: toDirectKkoSentence(candidate) });
        }
      }
    });
    return results;
  } catch { return []; }
}
function extractTpListFromHtml(htmlString, fallbackSemester = SEMESTER_GANJIL) {
  return extractTpEntriesFromHtml(htmlString, fallbackSemester).map((i) => i.text);
}
function summarizeHtmlText(htmlString, maxChars = 2500) {
  if (!htmlString) return "";
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  return (doc.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, maxChars);
}

async function callGeminiText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Gemini API Key belum diisi.");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.55, maxOutputTokens: 16384 } }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return { html: cleanHtmlOutput(text), providerName: "Google Gemini (gemini-2.5-flash)" };
}
async function callOpenAIText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("OpenAI API Key belum diisi.");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], temperature: 0.55 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `OpenAI HTTP ${res.status}`);
  return { html: cleanHtmlOutput(data?.choices?.[0]?.message?.content || ""), providerName: "ChatGPT (gpt-4o-mini)" };
}
async function callClaudeText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Claude API Key belum diisi.");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 16384, temperature: 0.55, messages: [{ role: "user", content: prompt }] }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `Claude HTTP ${res.status}`);
  const text = (data?.content || []).map((b) => b.text || "").join("");
  return { html: cleanHtmlOutput(text), providerName: "Claude (Anthropic)" };
}
async function callAIWithFallback(prompt, config) {
  const { aiOrder, geminiKey, openaiKey, claudeKey } = config;
  const keys = { gemini: (geminiKey || "").trim(), openai: (openaiKey || "").trim(), claude: (claudeKey || "").trim() };
  const seq = aiOrder === "auto" ? ["gemini", "openai", "claude"].filter((p) => keys[p]) : [aiOrder];
  if (!seq.length) throw new Error("Silakan masukkan minimal satu API Key AI terlebih dahulu.");
  let lastErr = null;
  for (const p of seq) {
    try {
      if (p === "gemini") return await callGeminiText(prompt, keys.gemini);
      if (p === "openai") return await callOpenAIText(prompt, keys.openai);
      if (p === "claude") return await callClaudeText(prompt, keys.claude);
    } catch (e) { lastErr = e; }
  }
  throw new Error(lastErr?.message || "Semua mesin AI gagal merespons.");
}

const KALDIK_MONTH_NAMES_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const KALDIK_CATEGORY_META = Object.freeze({
  libur_nasional: { label: "Libur Nasional", badge: "bg-rose-100 text-rose-800 border-rose-200", hex: "#ffe4e6" },
  libur_semester: { label: "Libur Semester", badge: "bg-amber-100 text-amber-800 border-amber-200", hex: "#fef3c7" },
  asesmen: { label: "Ujian / Asesmen", badge: "bg-indigo-100 text-indigo-800 border-indigo-200", hex: "#e0e7ff" },
  kegiatan: { label: "Kegiatan Sekolah", badge: "bg-emerald-100 text-emerald-800 border-emerald-200", hex: "#d1fae5" },
});
function parseKaldikAcademicYear(taStr = "2026/2027") {
  const m = String(taStr || "").match(/(\d{4})\D+(\d{4})/);
  if (m) return { startYear: parseInt(m[1], 10), endYear: parseInt(m[2], 10) };
  const s = String(taStr || "").match(/(\d{4})/);
  const startYear = s ? parseInt(s[1], 10) : 2026;
  return { startYear, endYear: startYear + 1 };
}
function toKaldikISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function isKaldikSchoolDay(date, days) {
  const d = date.getDay();
  return d !== 0 && !(Number(days) === 5 && d === 6);
}
function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  d.setDate(d.getDate() + diff);
  return d;
}
function calculateKaldik({ tahunPelajaran = "2026/2027", effectiveDaysPerWeek = 5, events = [], jpPerWeek = 4, crossMonthMode = "majority" }) {
  const { startYear, endYear } = parseKaldikAcademicYear(tahunPelajaran);
  const safeDays = Number(effectiveDaysPerWeek) === 6 ? 6 : 5;
  const safeJp = Math.max(1, Number(jpPerWeek) || 1);
  const eventMap = new Map();
  (events || []).forEach((ev) => {
    if (!ev?.startDate || !ev?.endDate) return;
    const cur = new Date(`${ev.startDate}T00:00:00`);
    const end = new Date(`${ev.endDate}T00:00:00`);
    while (cur <= end) {
      const iso = toKaldikISODate(cur);
      eventMap.set(iso, [...(eventMap.get(iso) || []), ev]);
      cur.setDate(cur.getDate() + 1);
    }
  });
  const specs = [
    ...Array.from({ length: 6 }, (_, i) => ({ year: startYear, monthIndex: 6 + i, semester: 1 })),
    ...Array.from({ length: 6 }, (_, i) => ({ year: endYear, monthIndex: i, semester: 2 })),
  ];
  const months = specs.map(({ year, monthIndex, semester }) => {
    const firstMonday = getMondayOfWeek(new Date(year, monthIndex, 1));
    const lastDay = new Date(year, monthIndex + 1, 0);
    const weeks = [];
    const cursor = new Date(firstMonday);
    while (cursor <= lastDay) {
      let schoolDays = 0, markedDays = 0;
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + i);
        const inMonth = d.getMonth() === monthIndex && d.getFullYear() === year;
        const iso = toKaldikISODate(d);
        const evs = eventMap.get(iso) || [];
        const isEff = inMonth && isKaldikSchoolDay(d, safeDays);
        if (isEff) { schoolDays++; if (evs.length) markedDays++; }
        days.push({ iso, day: d.getDate(), inMonth, isEffDay: isEff, events: evs });
      }
      const status = schoolDays === 0 ? "neutral" : markedDays >= schoolDays ? "non_effective" : "effective";
      weeks.push({ days, schoolDaysInMonth: schoolDays, markedSchoolDaysInMonth: markedDays, effectiveDaysInMonth: Math.max(0, schoolDays - markedDays), status, isPartial: status === "effective" && markedDays > 0 });
      cursor.setDate(cursor.getDate() + 7);
    }
    const totalWeeks = weeks.filter((w) => w.status !== "neutral").length;
    const nonEffectiveWeeks = weeks.filter((w) => w.status === "non_effective").length;
    const effectiveWeeks = weeks.filter((w) => w.status === "effective").length;
    const partialMarkedDays = weeks.reduce((s, w) => s + (w.isPartial ? w.markedSchoolDaysInMonth : 0), 0);
    return { key: `${year}-${monthIndex + 1}`, year, monthIndex, monthName: KALDIK_MONTH_NAMES_ID[monthIndex], semester, weeks, totalWeeks, nonEffectiveWeeks, effectiveWeeks, partialMarkedDays };
  });
  const sum = (sem) => {
    const list = sem ? months.filter((m) => m.semester === sem) : months;
    const effectiveWeeks = list.reduce((a, m) => a + m.effectiveWeeks, 0);
    return {
      totalWeeks: list.reduce((a, m) => a + m.totalWeeks, 0),
      nonEffectiveWeeks: list.reduce((a, m) => a + m.nonEffectiveWeeks, 0),
      effectiveWeeks,
      partialMarkedDays: list.reduce((a, m) => a + m.partialMarkedDays, 0),
      jp: effectiveWeeks * safeJp,
    };
  };
  return { tahunPelajaran: `${startYear}/${endYear}`, effectiveDaysPerWeek: safeDays, jpPerWeek: safeJp, crossMonthMode, months, sem1: sum(1), sem2: sum(2), annual: sum(null) };
}
function buildKaldikSummaryForPrompt(kaldik, events = [], scope = "full") {
  const lines = [`KALDIK ${kaldik.tahunPelajaran} (${kaldik.effectiveDaysPerWeek} hari/mgg, ${kaldik.jpPerWeek} JP/mgg)`];
  if (scope === "full" || scope === "sem1") lines.push(`Sem 1: ${kaldik.sem1.effectiveWeeks} mgg efektif (${kaldik.sem1.jp} JP)`);
  if (scope === "full" || scope === "sem2") lines.push(`Sem 2: ${kaldik.sem2.effectiveWeeks} mgg efektif (${kaldik.sem2.jp} JP)`);
  if (events.length) lines.push("Kegiatan: " + events.map((e) => `${e.title} (${e.startDate}..${e.endDate})`).join(", "));
  return lines.join(" | ");
}
function buildKaldikDocumentHtml(kaldik, events, info, aiConclusionHtml = "") {
  const rows = kaldik.months.map((m) => `<tr><td>${escapeHtml(m.monthName)} ${m.year} (Sem ${m.semester})</td><td style="text-align:center;">${m.totalWeeks}</td><td style="text-align:center;">${m.nonEffectiveWeeks}</td><td style="text-align:center;font-weight:bold;">${m.effectiveWeeks}</td><td style="text-align:center;">${m.effectiveWeeks * kaldik.jpPerWeek} JP</td></tr>`).join("");
  return `<h2>KALENDER PENDIDIKAN (KALDIK)<small>${escapeHtml(info.namaSekolah || "Satuan Pendidikan")} — TP ${escapeHtml(kaldik.tahunPelajaran)}</small></h2><table><thead><tr><th>Bulan</th><th>Minggu</th><th>Tidak Efektif</th><th>Efektif</th><th>Estimasi JP</th></tr></thead><tbody>${rows}</tbody></table>${aiConclusionHtml ? `<h3>Kesimpulan AI</h3><div>${aiConclusionHtml}</div>` : ""}`;
}
function WibClock({ darkChrome }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const timeStr = now.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).replace(/\./g, ":");
  return <><Clock className={`w-3.5 h-3.5 ${darkChrome ? "text-indigo-300" : "text-indigo-600"}`} /><span className="font-mono font-bold tabular-nums">{timeStr} WIB</span></>;
}


function SiPerangkatWorkspace() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(hasFirebaseConfig);
  const [appBadge, setAppBadge] = useState(() => safeLocalGet("siperangkat_custom_badge") || DEFAULT_APP_BADGE);
  const [appTitle, setAppTitle] = useState(() => safeLocalGet("siperangkat_custom_title") || DEFAULT_APP_TITLE);
  const [appSubtitle, setAppSubtitle] = useState(() => safeLocalGet("siperangkat_custom_subtitle") || DEFAULT_APP_SUBTITLE);
  const [isEditingHeader, setIsEditingHeader] = useState(false);

  const [aiOrder, setAiOrder] = useState(() => safeLocalGet("ai_order") || "auto");
  const [geminiKey, setGeminiKey] = useState(() => safeLocalGet("gemini_api_key") || "");
  const [openaiKey, setOpenaiKey] = useState(() => safeLocalGet("openai_api_key") || "");
  const [claudeKey, setClaudeKey] = useState(() => safeLocalGet("claude_api_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [darkChrome, setDarkChrome] = useState(() => safeLocalGet("siperangkat_dark_chrome") !== "0");
  const [focusMode, setFocusMode] = useState(() => safeLocalGet("siperangkat_focus_mode") === "1");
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
  const [kaldikDaysPerWeek, setKaldikDaysPerWeek] = useState(5);
  const [kaldikJpPerWeek, setKaldikJpPerWeek] = useState(4);
  const [kaldikCrossMonthMode, setKaldikCrossMonthMode] = useState("majority");
  const [kaldikEvents, setKaldikEvents] = useState([]);
  const [kaldikAiConclusionHtml, setKaldikAiConclusionHtml] = useState("");

  const [mataPelajaran, setMataPelajaran] = useState("");
  const [cp, setCp] = useState("");
  const [lingkupSem1_1, setLingkupSem1_1] = useState("");
  const [lingkupSem2_1, setLingkupSem2_1] = useState("");
  const [tpSebelumnya, setTpSebelumnya] = useState("");
  const [manualTpInput, setManualTpInput] = useState("");
  const [jumlahTp, setJumlahTp] = useState("4");
  const [selectedCognitiveLevels, setSelectedCognitiveLevels] = useState(["C1", "C2", "C3", "C4", "C5", "C6"]);
  const [dimensiTerpilih, setDimensiTerpilih] = useState(["Penalaran Kritis", "Kolaborasi", "Komunikasi"]);

  const [activeTab, setActiveTab] = useState("kaldik");
  const [supervisiDocs, setSupervisiDocs] = useState(EMPTY_DOCS);
  const [templateDocs, setTemplateDocs] = useState(EMPTY_DOCS);
  const [activeDocModeByTab, setActiveDocModeByTab] = useState({ kaldik: "supervisi", tp: "supervisi", atp: "supervisi", prota: "supervisi", promes: "supervisi", kktp: "supervisi", rpm: "supervisi", lkpd: "supervisi", materi: "supervisi" });
  const [schoolTemplates, setSchoolTemplates] = useState(EMPTY_TEMPLATES);
  const [templateFileNames, setTemplateFileNames] = useState(EMPTY_TEMPLATES);
  const [tpList, setTpList] = useState([]);
  const [selectedTpIndex, setSelectedTpIndex] = useState(0);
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
  const [showKeyModalState, setShowSetupModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const editorRef = useRef(null);
  const templateFileInputRef = useRef(null);

  useEffect(() => { safeLocalSet("siperangkat_focus_mode", focusMode ? "1" : "0"); }, [focusMode]);
  useEffect(() => { safeLocalSet("siperangkat_dark_chrome", darkChrome ? "1" : "0"); }, [darkChrome]);
  useEffect(() => {
    if (hasFirebaseConfig && auth) {
      const u = onAuthStateChanged(auth, (cu) => { setUser(cu); setAuthLoading(false); });
      return () => u();
    }
    setAuthLoading(false);
  }, []);

  const kaldikResult = React.useMemo(
    () => calculateKaldik({ tahunPelajaran, effectiveDaysPerWeek: kaldikDaysPerWeek, events: kaldikEvents, jpPerWeek: kaldikJpPerWeek, crossMonthMode: kaldikCrossMonthMode }),
    [tahunPelajaran, kaldikDaysPerWeek, kaldikEvents, kaldikJpPerWeek, kaldikCrossMonthMode]
  );

  const currentDocMode = activeDocModeByTab[activeTab] || "supervisi";
  const currentDocHtml = currentDocMode === "template" ? templateDocs[activeTab] || "" : supervisiDocs[activeTab] || "";

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== currentDocHtml) {
      editorRef.current.innerHTML = currentDocHtml;
    }
  }, [activeTab, currentDocMode, currentDocHtml]);

  const notify = useCallback((type, text) => setStatusMsg({ type, text }), []);

  function getActiveAlokasiDisplay() {
    if (isAnnualSemester(semester)) return formatCombinedJpLabel(jpSemester1, jpSemester2, durasiPertemuan);
    const jpVal = semester === SEMESTER_GENAP ? jpSemester2 : jpSemester1;
    return `${jpVal} (${durasiPertemuan})`;
  }

  function buildSignatureBlock() {
    const kepsek = namaKepsek.trim() || "......................................................";
    const guru = namaGuru.trim() || "......................................................";
    const kota = kotaSekolah.trim() || "....................";
    const yr = getSignatureYearLabel(tahunPelajaran);
    return `<table style="margin-top:20px;"><tbody><tr><td style="width:50%;border:none;">Mengetahui,<br/>Kepala ${escapeHtml(namaSekolah || "Satuan Pendidikan")}<br/><br/><br/><br/><strong><u>${escapeHtml(kepsek)}</u></strong></td><td style="width:50%;border:none;">${escapeHtml(kota)}, .................... ${escapeHtml(yr)}<br/>Guru Mata Pelajaran<br/><br/><br/><br/><strong><u>${escapeHtml(guru)}</u></strong></td></tr></tbody></table>`;
  }

  function buildSupervisiPrompt(tabId) {
    const baseCtx = `Sekolah: ${namaSekolah || "-"} | Mapel: ${mataPelajaran || "-"} | Fase/Kelas: ${fase}/${kelas} | Semester: ${semester} | Alokasi: ${getActiveAlokasiDisplay()} | CP: ${cp || "-"}`;
    const sig = buildSignatureBlock();
    if (tabId === "kaldik") return `Buat dokumen HTML KALDIK untuk ${baseCtx}. Ringkasan: ${buildKaldikSummaryForPrompt(kaldikResult, kaldikEvents, "full")}. ${sig}`;
    if (tabId === "tp") return `Buat dokumen HTML daftar ${jumlahTp} Tujuan Pembelajaran (TP) untuk ${baseCtx}. ${sig}`;
    if (tabId === "atp") return `Buat dokumen HTML Alur Tujuan Pembelajaran (ATP) untuk ${baseCtx}. ${sig}`;
    if (tabId === "prota") return `Buat dokumen HTML Program Tahunan (PROTA) untuk ${baseCtx}. ${sig}`;
    if (tabId === "promes") return `Buat dokumen HTML Program Semester (PROMES, cakupan ${promesScope}) untuk ${baseCtx}. ${sig}`;
    if (tabId === "kktp") return `Buat dokumen HTML KKTP dengan pendekatan ${pendekatanKktp} untuk ${baseCtx}. ${sig}`;
    if (tabId === "rpm") return `Buat dokumen HTML Modul Ajar / RPM Deep Learning (${modelPembelajaran}, ${jumlahPertemuan}) untuk ${baseCtx}. ${sig}`;
    if (tabId === "lkpd") return `Buat dokumen HTML LKPD Siswa (tipe: ${lkpdType}, level: ${levelLkpd}) untuk ${baseCtx}. ${sig}`;
    return `Buat dokumen HTML Materi Ajar, Glosarium & Daftar Pustaka untuk ${baseCtx}. ${sig}`;
  }

  async function handleGenerateTab(tabId = activeTab, mode = "supervisi") {
    setIsGenerating(true);
    notify("info", `Menyusun dokumen ${tabId.toUpperCase()}...`);
    try {
      const prompt = `${buildSupervisiPrompt(tabId)}${feedbackRevisi ? `\nRevisi: ${feedbackRevisi}` : ""}`;
      const { html, providerName } = await callAIWithFallback(prompt, { aiOrder, geminiKey, openaiKey, claudeKey });
      if (mode === "template") {
        setTemplateDocs((p) => ({ ...p, [tabId]: html }));
      } else {
        setSupervisiDocs((p) => ({ ...p, [tabId]: html }));
      }
      setActiveDocModeByTab((p) => ({ ...p, [tabId]: mode }));
      if (tabId === "tp") {
        const extracted = extractTpListFromHtml(html, semester);
        if (extracted.length) setTpList(extracted);
      }
      notify("success", `Dokumen ${tabId.toUpperCase()} selesai (${providerName}).`);
    } catch (e) {
      notify("error", e.message || "Gagal menyusun dokumen.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSaveApiKeys(e) {
    e.preventDefault();
    safeLocalSet("ai_order", aiOrder);
    safeLocalSet("gemini_api_key", geminiKey.trim());
    safeLocalSet("openai_api_key", openaiKey.trim());
    safeLocalSet("claude_api_key", claudeKey.trim());
    setShowKeyModal(false);
    notify("success", "API Key AI disimpan.");
  }

  async function handleTestApiConnection() {
    setTestingKeyStatus({ type: "loading", text: "Menguji koneksi..." });
    try {
      const res = await callAIWithFallback("Balas singkat: OK", { aiOrder, geminiKey, openaiKey, claudeKey });
      setTestingKeyStatus({ type: "success", text: `Terhubung ke ${res.providerName}` });
    } catch (e) {
      setTestingKeyStatus({ type: "error", text: e.message });
    }
  }

  function handleExportDoc() {
    const html = editorRef.current ? editorRef.current.innerHTML : currentDocHtml;
    const blob = new Blob(["\ufeff", `<html><meta charset="utf-8"/><body>${html}</body></html>`], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTab.toUpperCase()}_${kelas.replace(/\s+/g, "_")}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintDoc() {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<html><head><title>${activeTab.toUpperCase()}</title><style>body{font-family:"Times New Roman",serif;padding:24px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #1e293b;padding:6px;}</style></head><body>${editorRef.current ? editorRef.current.innerHTML : currentDocHtml}</body></html>`);
    win.document.close();
    win.onload = () => win.print();
  }

  async function fetchHistory(uid) {
    if (!db || !uid) return;
    setLoadingHistory(true);
    try {
      const q = query(collection(db, "perangkat_ajar"), where("userId", "==", uid));
      const snap = await getDocs(q);
      setHistoryList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } finally {
      setLoadingHistory(false);
    }
  }

  async function handleSaveCloud() {
    if (!user || !db) { notify("error", "Login Google diperlukan untuk simpan cloud."); return; }
    await addDoc(collection(db, "perangkat_ajar"), { userId: user.uid, mataPelajaran, kelas, semester, supervisiDocs, createdAt: serverTimestamp() });
    fetchHistory(user.uid);
    notify("success", "Tersimpan ke Cloud.");
  }

  async function handleDeleteCloud(id) {
    if (!db) return;
    await deleteDoc(doc(db, "perangkat_ajar", id));
    setHistoryList((p) => p.filter((x) => x.id !== id));
  }

  return (
    <div className={`min-h-screen ${darkChrome ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <header className={`sticky top-0 z-30 border-b px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 ${darkChrome ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-slate-200"}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{appBadge}</span>
          <div className="min-w-0">
            <h1 className="text-sm font-extrabold truncate">{appTitle}</h1>
            {!focusMode && <p className="text-[11px] opacity-70 truncate">{appSubtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
            <WibClock darkChrome={darkChrome} />
          </div>

          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            aria-label={focusMode ? "Keluar Mode Fokus" : "Mode Fokus"}
            title={focusMode ? "Keluar Mode Fokus" : "Mode Fokus"}
            className={`p-2 rounded-lg border transition ${focusMode ? "bg-teal-600 text-white border-teal-500" : darkChrome ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"}`}
          >
            {focusMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          <button type="button" onClick={() => setDarkChrome((v) => !v)} title="Tema Gelap/Terang" className={`p-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700 text-amber-300" : "bg-white border-slate-300 text-slate-700"}`}>
            {darkChrome ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button type="button" onClick={() => setShowKeyModal(true)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5" /> API Key
          </button>

          {hasFirebaseConfig && !authLoading && (
            user ? (
              <button type="button" onClick={handleLogout} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white flex items-center gap-1">
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            ) : (
              <button type="button" onClick={handleLoginGoogle} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white">
                Login Google
              </button>
            )
          )}
        </div>
      </header>

      {statusMsg && (
        <div className={`mx-auto max-w-7xl mt-3 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between border ${statusMsg.type === "error" ? "bg-rose-50 text-rose-800 border-rose-200" : statusMsg.type === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-sky-50 text-sky-800 border-sky-200"}`}>
          <span className="flex items-center gap-2">
            {statusMsg.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {statusMsg.text}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      <main className="mx-auto max-w-7xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {!focusMode && (
          <aside className="lg:col-span-4 space-y-3">
            <div className={`rounded-2xl border p-4 space-y-3 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-500" /> Identitas &amp; Kurikulum
                </h2>
                <button type="button" onClick={() => setBentoOpen((v) => !v)} className="text-xs opacity-70">
                  {bentoOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
              {bentoOpen && (
                <div className="space-y-2.5 text-xs">
                  <input value={namaSekolah} onChange={(e) => setNamaSekolah(e.target.value)} placeholder="Nama Satuan Pendidikan" className={`w-full px-3 py-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`} />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={mataPelajaran} onChange={(e) => setMataPelajaran(e.target.value)} placeholder="Mata Pelajaran" className={`w-full px-3 py-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`} />
                    <input value={kelas} onChange={(e) => setKelas(e.target.value)} placeholder="Kelas (mis. Kelas 4)" className={`w-full px-3 py-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`} />
                  </div>
                  <select value={semester} onChange={(e) => setSemester(e.target.value)} className={`w-full px-3 py-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`}>
                    {SEMESTER_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                  <textarea value={cp} onChange={(e) => setCp(e.target.value)} rows={3} placeholder="Capaian Pembelajaran (CP)..." className={`w-full px-3 py-2 rounded-lg border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`} />
                </div>
              )}
            </div>
          </aside>
        )}

        <section className={`${focusMode ? "lg:col-span-12" : "lg:col-span-8"} space-y-3`}>
          <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            {DOC_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const meta = TAB_ACCENT_META[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${isActive ? meta.active : darkChrome ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 ${darkChrome ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => handleGenerateTab(activeTab, currentDocMode)}
                className="px-4 py-2 rounded-xl text-xs font-extrabold bg-teal-600 hover:bg-teal-500 text-white flex items-center gap-1.5 disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Susun {activeTab.toUpperCase()}
              </button>
              <input value={feedbackRevisi} onChange={(e) => setFeedbackRevisi(e.target.value)} placeholder="Catatan revisi singkat..." className={`px-3 py-1.5 rounded-xl text-xs border ${darkChrome ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-300"}`} />
            </div>

            <div className="flex items-center gap-1.5">
              <button type="button" onClick={handleExportDoc} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Word
              </button>
              <button type="button" onClick={handlePrintDoc} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-700 text-white hover:bg-slate-600 flex items-center gap-1">
                <Printer className="w-3.5 h-3.5" /> Cetak
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-white text-slate-900 p-6 sm:p-8 min-h-[540px] shadow-sm">
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              className="outline-none prose max-w-none text-[11.5pt] leading-relaxed"
            />
          </div>
        </section>
      </main>

      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveApiKeys} className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Pengaturan API Key AI</h3>
              <button type="button" onClick={() => setShowKeyModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <select value={aiOrder} onChange={(e) => setAiOrder(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs">
              <option value="auto">Otomatis (Fallback)</option>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI (ChatGPT)</option>
              <option value="claude">Anthropic (Claude)</option>
            </select>
            <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="Gemini API Key" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="OpenAI API Key" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            <input type="password" value={claudeKey} onChange={(e) => setClaudeKey(e.target.value)} placeholder="Claude API Key" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            {testingKeyStatus && <p className="text-xs font-semibold text-indigo-700">{testingKeyStatus.text}</p>}
            <div className="flex items-center justify-between pt-2">
              <button type="button" onClick={handleTestApiConnection} className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-200 hover:bg-slate-300">Tes Koneksi</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-900 text-white hover:bg-indigo-800">Simpan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function SiPerangkatApp() {
  return (
    <AppErrorBoundary>
      <SiPerangkatWorkspace />
    </AppErrorBoundary>
  );
}
