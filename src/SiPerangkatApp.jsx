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
} from "lucide-react";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const DIMENSI_PROFIL_LULUSAN = [
  "Keimanan dan Ketakwaan terhadap Tuhan YME",
  "Kewargaan",
  "Penalaran Kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
];

const FASE_OPTIONS = [
  "Fase Fondasi (PAUD)",
  "Fase A (Kelas 1–2)",
  "Fase B (Kelas 3–4)",
  "Fase C (Kelas 5–6)",
  "Fase D (Kelas 7–9)",
  "Fase E (Kelas 10)",
  "Fase F (Kelas 11–12)",
];

const MODEL_PEMBELAJARAN_OPTIONS = [
  "Problem-Based Learning (PBL)",
  "Project-Based Learning (PjBL)",
  "Discovery Learning",
  "Inquiry Learning",
  "Cooperative Learning",
  "Pembelajaran Berdiferensiasi & Deep Learning",
];

const PENDEKATAN_KKTP_OPTIONS = [
  "Rubrik Penilaian",
  "Deskripsi Kriteria",
  "Interval Nilai",
];

const DOC_TABS = [
  { id: "tp", label: "1. TP", fullName: "Tujuan Pembelajaran (TP)", icon: FileCheck2 },
  { id: "atp", label: "2. ATP", fullName: "Alur Tujuan Pembelajaran (ATP)", icon: Layers },
  { id: "kktp", label: "3. KKTP", fullName: "Kriteria Ketercapaian TP (KKTP)", icon: ClipboardCheck },
  { id: "rpm", label: "4. Modul Ajar / RPM", fullName: "Rencana Pembelajaran Mendalam (RPM)", icon: BookOpen },
  { id: "lkpd", label: "5. LKPD Siswa", fullName: "Lembar Kerja Peserta Didik (LKPD)", icon: Box },
];

const EMPTY_DOCS = () => ({ tp: "", atp: "", kktp: "", rpm: "", lkpd: "" });
const EMPTY_TEMPLATES = () => ({ tp: "", atp: "", kktp: "", rpm: "", lkpd: "" });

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
  return cleaned;
}

function extractTpListFromHtml(htmlString) {
  if (!htmlString) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  const rows = Array.from(doc.querySelectorAll("table tbody tr"));
  const results = [];
  rows.forEach((tr) => {
    const cells = Array.from(tr.querySelectorAll("td")).map((td) =>
      (td.innerText || td.textContent || "").trim()
    );
    if (cells.length >= 3) {
      const candidate = cells[3] || cells[2] || cells[1] || "";
      if (
        candidate.length > 12 &&
        !/^(rumusan tujuan pembelajaran|tujuan pembelajaran|kode tp|no\.?)$/i.test(candidate)
      ) {
        results.push(candidate);
      }
    }
  });
  return results;
}

function summarizeHtmlText(htmlString, maxChars = 2600) {
  if (!htmlString) return "";
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  return (doc.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, maxChars);
}

async function loadMammothLibrary() {
  if (window.mammoth) return window.mammoth;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Gagal memuat pembaca file Word (.docx)."));
    document.head.appendChild(script);
  });
  return window.mammoth;
}

async function extractTextFromUploadedFile(file) {
  const name = (file.name || "").toLowerCase();
  if (name.endsWith(".docx")) {
    const mammoth = await loadMammothLibrary();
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
    if (extracted.length > 40) return extracted.slice(0, 8000);
    return `[File PDF Terlampir: ${file.name}. Harap susun struktur dokumen yang rapi, formal, dan baku sesuai standar dokumen sekolah untuk jenis ini.]`;
  }
  return (await file.text()).trim();
}

function buildFallbackIso3DSvg(captionText = "Diagram Isometrik 3D") {
  return `
    <svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${captionText}">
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

async function generate3DImageBase64(sceneDescription, geminiApiKey) {
  const key = (geminiApiKey || "").trim();
  if (!key) return null;

  const imagePrompt = `Create a clean, vibrant, child-friendly 3D clay / 3D educational studio illustration on a bright soft background for a school worksheet. Scene: ${sceneDescription}. High detail, soft studio lighting, clear visual objects for students to observe, no tiny cluttered text.`;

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
          return `data:${mime};base64,${imgPart.inlineData.data}`;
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
      if (b64) return `data:image/png;base64,${b64}`;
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

    let aiImgUrl = null;
    if (mode3d !== "iso3d") {
      aiImgUrl = await generate3DImageBase64(promptScene, geminiApiKey);
    }

    if (aiImgUrl) {
      box.innerHTML = `<img src="${aiImgUrl}" alt="${caption}" /><div class="lkpd-img-caption">${caption}</div>`;
      renderedCount++;
    } else {
      const existingSvg = box.querySelector("svg");
      const visualMarkup = existingSvg ? existingSvg.outerHTML : buildFallbackIso3DSvg(caption);
      box.innerHTML = `${visualMarkup}<div class="lkpd-img-caption">${caption}</div>`;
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
        img.onerror = reject;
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

async function callGeminiText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Gemini API Key belum diisi.");
  const candidateModels = [
    "gemini-3-flash-preview",
    "gemini-2.5-flash",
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
            generationConfig: { temperature: 0.6, maxOutputTokens: 32768 },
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

async function callOpenAIText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("OpenAI API Key belum diisi.");
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `OpenAI HTTP ${response.status}`);
  }
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text.trim()) throw new Error("Respons kosong dari OpenAI.");
  return { html: cleanHtmlOutput(text), providerName: "ChatGPT (gpt-4o-mini)" };
}

async function callClaudeText(prompt, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) throw new Error("Claude API Key belum diisi.");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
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
      temperature: 0.6,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Claude HTTP ${response.status}`);
  }
  const text = (data?.content || []).map((b) => b.text || "").join("");
  if (!text.trim()) throw new Error("Respons kosong dari Claude.");
  return { html: cleanHtmlOutput(text), providerName: "Claude (Anthropic)" };
}

async function callAIWithFallback(prompt, config) {
  const { aiOrder, geminiKey, openaiKey, claudeKey } = config;
  const availableKeys = {
    gemini: (geminiKey || "").trim(),
    openai: (openaiKey || "").trim(),
    claude: (claudeKey || "").trim(),
  };

  const sequence =
    aiOrder === "auto"
      ? ["gemini", "openai", "claude"].filter((p) => availableKeys[p])
      : [aiOrder];

  if (sequence.length === 0) {
    throw new Error("Silakan masukkan minimal satu API Key AI terlebih dahulu.");
  }

  let lastErr = null;
  for (const provider of sequence) {
    try {
      if (provider === "gemini") return await callGeminiText(prompt, availableKeys.gemini);
      if (provider === "openai") return await callOpenAIText(prompt, availableKeys.openai);
      if (provider === "claude") return await callClaudeText(prompt, availableKeys.claude);
    } catch (err) {
      lastErr = err;
    }
  }

  throw new Error(lastErr?.message || "Semua mesin AI gagal merespons.");
}

export default function SiPerangkatApp() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [aiOrder, setAiOrder] = useState(() => localStorage.getItem("ai_order") || "auto");
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const [openaiKey, setOpenaiKey] = useState(() => localStorage.getItem("openai_api_key") || "");
  const [claudeKey, setClaudeKey] = useState(() => localStorage.getItem("claude_api_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);

  const [namaSekolah, setNamaSekolah] = useState("");
  const [namaGuru, setNamaGuru] = useState("");
  const [fase, setFase] = useState("Fase B (Kelas 3–4)");
  const [kelas, setKelas] = useState("Kelas 4");
  const [semester, setSemester] = useState("Semester 1 (Ganjil)");
  const [alokasiWaktu, setAlokasiWaktu] = useState("36 JP (2 x 35 Menit / Pertemuan)");
  const [mataPelajaran, setMataPelajaran] = useState("");
  const [cp, setCp] = useState("");
  const [ruangLingkup1, setRuangLingkup1] = useState("");
  const [ruangLingkup2, setRuangLingkup2] = useState("");
  const [ruangLingkup3, setRuangLingkup3] = useState("");
  const [ruangLingkup4, setRuangLingkup4] = useState("");
  const [tpSebelumnya, setTpSebelumnya] = useState("");
  const [jumlahTp, setJumlahTp] = useState("4");
  const [tingkatKko, setTingkatKko] = useState("Berjenjang (C1–C6: Memahami hingga Mencipta)");
  const [dimensiTerpilih, setDimensiTerpilih] = useState([
    "Penalaran Kritis",
    "Kolaborasi",
    "Komunikasi",
  ]);

  const [activeTab, setActiveTab] = useState("tp");
  const [supervisiDocs, setSupervisiDocs] = useState(EMPTY_DOCS);
  const [templateDocs, setTemplateDocs] = useState(EMPTY_DOCS);
  const [activeDocModeByTab, setActiveDocModeByTab] = useState(() => ({
    tp: "supervisi",
    atp: "supervisi",
    kktp: "supervisi",
    rpm: "supervisi",
    lkpd: "supervisi",
  }));

  const [schoolTemplates, setSchoolTemplates] = useState(EMPTY_TEMPLATES);
  const [templateFileNames, setTemplateFileNames] = useState(EMPTY_TEMPLATES);

  const [tpList, setTpList] = useState([]);
  const [selectedTpIndex, setSelectedTpIndex] = useState(0);

  const [pendekatanKktp, setPendekatanKktp] = useState("Rubrik Penilaian");
  const [modelPembelajaran, setModelPembelajaran] = useState("Problem-Based Learning (PBL)");
  const [jumlahPertemuan, setJumlahPertemuan] = useState("2 Pertemuan");

  const [lkpdType, setLkpdType] = useState("ilustrasi3d");
  const [levelLkpd, setLevelLkpd] = useState("Reguler / Standar Kelas");
  const [modeGambar3d, setModeGambar3d] = useState("hybrid");

  const [feedbackRevisi, setFeedbackRevisi] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const [historyList, setHistoryList] = useState([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const editorRef = useRef(null);
  const templateFileInputRef = useRef(null);

  const currentDocMode = activeDocModeByTab[activeTab] || "supervisi";
  const currentDocHtml =
    currentDocMode === "template" ? templateDocs[activeTab] : supervisiDocs[activeTab];

  useEffect(() => {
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
      const savedDraft = localStorage.getItem("siperangkat_v4_draft");
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.namaSekolah !== undefined) setNamaSekolah(parsed.namaSekolah);
        if (parsed.namaGuru !== undefined) setNamaGuru(parsed.namaGuru);
        if (parsed.fase) setFase(parsed.fase);
        if (parsed.kelas) setKelas(parsed.kelas);
        if (parsed.semester) setSemester(parsed.semester);
        if (parsed.alokasiWaktu) setAlokasiWaktu(parsed.alokasiWaktu);
        if (parsed.mataPelajaran !== undefined) setMataPelajaran(parsed.mataPelajaran);
        if (parsed.cp !== undefined) setCp(parsed.cp);
        if (parsed.ruangLingkup1 !== undefined) setRuangLingkup1(parsed.ruangLingkup1);
        if (parsed.ruangLingkup2 !== undefined) setRuangLingkup2(parsed.ruangLingkup2);
        if (parsed.ruangLingkup3 !== undefined) setRuangLingkup3(parsed.ruangLingkup3);
        if (parsed.ruangLingkup4 !== undefined) setRuangLingkup4(parsed.ruangLingkup4);
        if (parsed.tpSebelumnya !== undefined) setTpSebelumnya(parsed.tpSebelumnya);
        if (parsed.jumlahTp) setJumlahTp(parsed.jumlahTp);
        if (parsed.tingkatKko) setTingkatKko(parsed.tingkatKko);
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
        if (Array.isArray(parsed.tpList)) setTpList(parsed.tpList);
        if (typeof parsed.selectedTpIndex === "number") setSelectedTpIndex(parsed.selectedTpIndex);
        if (parsed.pendekatanKktp) setPendekatanKktp(parsed.pendekatanKktp);
        if (parsed.modelPembelajaran) setModelPembelajaran(parsed.modelPembelajaran);
        if (parsed.jumlahPertemuan) setJumlahPertemuan(parsed.jumlahPertemuan);
        if (parsed.lkpdType) setLkpdType(parsed.lkpdType);
        if (parsed.levelLkpd) setLevelLkpd(parsed.levelLkpd);
        if (parsed.modeGambar3d) setModeGambar3d(parsed.modeGambar3d);
      }
    } catch {
      // Abaikan error storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "siperangkat_v4_draft",
        JSON.stringify({
          namaSekolah,
          namaGuru,
          fase,
          kelas,
          semester,
          alokasiWaktu,
          mataPelajaran,
          cp,
          ruangLingkup1,
          ruangLingkup2,
          ruangLingkup3,
          ruangLingkup4,
          tpSebelumnya,
          jumlahTp,
          tingkatKko,
          dimensiTerpilih,
          supervisiDocs,
          templateDocs,
          activeDocModeByTab,
          schoolTemplates,
          templateFileNames,
          tpList,
          selectedTpIndex,
          pendekatanKktp,
          modelPembelajaran,
          jumlahPertemuan,
          lkpdType,
          levelLkpd,
          modeGambar3d,
        })
      );
    } catch {
      // Abaikan quota storage penuh
    }
  }, [
    namaSekolah,
    namaGuru,
    fase,
    kelas,
    semester,
    alokasiWaktu,
    mataPelajaran,
    cp,
    ruangLingkup1,
    ruangLingkup2,
    ruangLingkup3,
    ruangLingkup4,
    tpSebelumnya,
    jumlahTp,
    tingkatKko,
    dimensiTerpilih,
    supervisiDocs,
    templateDocs,
    activeDocModeByTab,
    schoolTemplates,
    templateFileNames,
    tpList,
    selectedTpIndex,
    pendekatanKktp,
    modelPembelajaran,
    jumlahPertemuan,
    lkpdType,
    levelLkpd,
    modeGambar3d,
  ]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (currentDocHtml || "")) {
      editorRef.current.innerHTML = currentDocHtml || "";
    }
  }, [activeTab, currentDocMode, currentDocHtml]);

  function notify(type, text) {
    setStatusMsg({ type, text });
  }

  async function handleLoginGoogle() {
    try {
      await signInWithPopup(auth, googleProvider);
      notify("success", "Berhasil masuk dengan akun Google.");
    } catch (err) {
      notify("error", `Gagal login Google: ${err.message}`);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      notify("success", "Anda telah keluar dari akun.");
    } catch (err) {
      notify("error", `Gagal keluar: ${err.message}`);
    }
  }

  function handleSaveApiKeys(e) {
    e.preventDefault();
    localStorage.setItem("ai_order", aiOrder);
    localStorage.setItem("gemini_api_key", geminiKey.trim());
    localStorage.setItem("openai_api_key", openaiKey.trim());
    localStorage.setItem("claude_api_key", claudeKey.trim());
    setShowKeyModal(false);
    notify("success", "Pengaturan API Key AI berhasil disimpan.");
  }

  function toggleDimensi(dim) {
    setDimensiTerpilih((prev) =>
      prev.includes(dim) ? prev.filter((item) => item !== dim) : [...prev, dim]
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

  function handleEditorBlur() {
    if (!editorRef.current) return;
    const editedHtml = editorRef.current.innerHTML;
    if (currentDocMode === "template") {
      setTemplateDocs((prev) => ({ ...prev, [activeTab]: editedHtml }));
    } else {
      setSupervisiDocs((prev) => {
        const updated = { ...prev, [activeTab]: editedHtml };
        if (activeTab === "tp") {
          const parsed = extractTpListFromHtml(editedHtml);
          if (parsed.length > 0) setTpList(parsed);
        }
        return updated;
      });
    }
  }

  function buildCommonContext() {
    const lingkupList = [ruangLingkup1, ruangLingkup2, ruangLingkup3, ruangLingkup4]
      .map((s) => s.trim())
      .filter(Boolean);
    const dimensiLabel =
      dimensiTerpilih.length > 0
        ? dimensiTerpilih.join(", ")
        : "Penalaran Kritis, Kolaborasi, Komunikasi";

    return `
IDENTITAS SATUAN PENDIDIKAN & KURIKULUM:
- Satuan Pendidikan: ${namaSekolah || "Satuan Pendidikan"}
- Guru Penyusun: ${namaGuru || "Guru Mata Pelajaran"}
- Mata Pelajaran: ${mataPelajaran || "Mata Pelajaran"}
- Fase / Kelas / Semester: ${fase} / ${kelas} / ${semester}
- Alokasi Waktu: ${alokasiWaktu}
- Fokus Ruang Lingkup Materi: ${lingkupList.length > 0 ? lingkupList.join("; ") : "Sesuai Capaian Pembelajaran"}
- Filter Materi/TP Sebelumnya (Hindari Duplikasi): ${tpSebelumnya.trim() || "Tidak ada"}
- Dimensi Profil Lulusan: ${dimensiLabel}
- Capaian Pembelajaran (CP) Fase:
"${cp.trim()}"
`.trim();
  }

  function buildSupervisiPrompt(tabId, commonCtx) {
    const baseRules = `
PERAN & STANDAR SUPERVISI AKADEMIK:
Anda adalah Ahli Kurikulum dan Pengawas Sekolah Senior yang menyusun perangkat pembelajaran sesuai standar resmi BSKAP Kemendikdasmen (Panduan Pembelajaran dan Asesmen & Pembelajaran Mendalam / Deep Learning).
- Gunakan bahasa pedagogis yang lugas, runtut, dan berstandar supervisi.
- Keluarkan HANYA kode HTML murni (<h2>, <h3>, <h4>, <p>, <table>, <ul>, <ol>) tanpa blok markdown \`\`\`html atau teks pengantar di luar dokumen.
- Gunakan istilah resmi Dimensi Profil Lulusan, alur pengalaman belajar Memahami - Mengaplikasikan - Merefleksikan, dan prinsip Berkesadaran, Bermakna, Menggembirakan.

${commonCtx}
`.trim();

    if (tabId === "tp") {
      return `${baseRules}

SUSUN DOKUMEN: ANALISIS CAPAIAN PEMBELAJARAN & TUJUAN PEMBELAJARAN (TP) STANDAR SUPERVISI
Struktur wajib:
1. <h2>ANALISIS CAPAIAN PEMBELAJARAN &amp; TUJUAN PEMBELAJARAN (TP)<small>Standar Supervisi Akademik BSKAP — Pembelajaran Mendalam</small></h2>
2. Tabel Identitas Dokumen.
3. <h3>A. Pemetaan Elemen Capaian Pembelajaran (CP)</h3>: Tabel 2 kolom (Elemen CP | Deskripsi Capaian Pembelajaran).
4. <h3>B. Matriks Rumusan Tujuan Pembelajaran (TP)</h3>: Susun TEPAT ${jumlahTp} butir TP (level KKO: ${tingkatKko}) dalam tabel 5 kolom (Kode TP | Lingkup Materi | Kompetensi & KKO | Rumusan TP Berkaidah ABCD | Dimensi Profil Lulusan & Pengalaman Belajar).
5. <h3>C. Integrasi Prinsip Pembelajaran Mendalam</h3>: Tabel 3 kolom (Kode TP | Berkesadaran & Bermakna | Menggembirakan).
6. Lembar Pengesahan (Kepala Satuan Pendidikan & Guru Mata Pelajaran).`;
    }

    if (tabId === "atp") {
      const tpRef =
        tpList.length > 0
          ? tpList.map((t, idx) => `TP.${idx + 1}: ${t}`).join("\n")
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      return `${baseRules}

DAFTAR TP ACUAN:
${tpRef}

SUSUN DOKUMEN: ALUR TUJUAN PEMBELAJARAN (ATP) STANDAR SUPERVISI
Struktur wajib:
1. <h2>ALUR TUJUAN PEMBELAJARAN (ATP)<small>Standar Supervisi Akademik BSKAP — Pembelajaran Mendalam</small></h2>
2. Tabel Identitas ATP.
3. <h3>A. Rasional Alur Pembelajaran</h3>: Paragraf penjelasan urutan TP dari konkret/dasar menuju kompleks/aplikatif.
4. <h3>B. Matriks Alur Tujuan Pembelajaran (ATP)</h3>: Tabel 6 kolom (Alur & Kode TP | Rumusan TP | Materi Pokok & Konteks Nyata | Pengalaman Belajar Deep Learning: Memahami–Mengaplikasikan–Merefleksikan | Asesmen & Dimensi Profil Lulusan | Alokasi JP) beserta baris Total JP yang selaras dengan ${alokasiWaktu}.
5. Lembar Pengesahan (Kepala Satuan Pendidikan & Guru Mata Pelajaran).`;
    }

    if (tabId === "kktp") {
      const tpRef =
        tpList.length > 0
          ? tpList.map((t, idx) => `TP.${idx + 1}: ${t}`).join("\n")
          : supervisiDocs.tp || "Turunkan dari CP di atas";
      return `${baseRules}

DAFTAR TP YANG DINILAI:
${tpRef}

SUSUN DOKUMEN: KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)
Pendekatan Resmi: ${pendekatanKktp} (Standar PPA BSKAP).
Struktur wajib:
1. <h2>KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)<small>Pendekatan: ${pendekatanKktp} — Standar PPA BSKAP</small></h2>
2. Tabel Identitas KKTP.
3. <h3>A. Kriteria Ketercapaian per Tujuan Pembelajaran</h3>: Tabel kriteria jelas sesuai pendekatan ${pendekatanKktp}.
4. <h3>B. Tindak Lanjut Pembelajaran Berdiferensiasi</h3>: Tabel tindak lanjut remedial & pengayaan.
5. Lembar Pengesahan (Kepala Satuan Pendidikan & Guru Mata Pelajaran).`;
    }

    if (tabId === "rpm") {
      const tpTarget = tpList[selectedTpIndex] || tpList[0] || "Tujuan Pembelajaran sesuai CP";
      return `${baseRules}

TP FOKUS RPM: ${tpTarget}
MODEL PEMBELAJARAN: ${modelPembelajaran}
JUMLAH PERTEMUAN: ${jumlahPertemuan}

SUSUN DOKUMEN: RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR STANDAR SUPERVISI
Struktur wajib:
1. <h2>RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR<small>Standar Supervisi Akademik BSKAP — Pembelajaran Mendalam</small></h2>
2. <h3>A. Informasi Umum</h3>
3. <h3>B. Identifikasi Pembelajaran Mendalam</h3>
4. <h3>C. Desain Pembelajaran (Praktik Pedagogis, Kemitraan, Lingkungan, Pemanfaatan Digital)</h3>
5. <h3>D. Pengalaman Belajar per Pertemuan (${jumlahPertemuan})</h3>: Rincian Pendahuluan, Inti (Memahami, Mengaplikasikan, Merefleksikan), dan Penutup.
6. <h3>E. Asesmen Pembelajaran &amp; Lampiran Ringkas</h3>
7. Lembar Pengesahan (Kepala Satuan Pendidikan & Guru Mata Pelajaran).`;
    }

    const tpTarget = tpList[selectedTpIndex] || tpList[0] || "Tujuan Pembelajaran sesuai CP";
    const rpmSummary = summarizeHtmlText(supervisiDocs.rpm || templateDocs.rpm, 2200);
    const kktpSummary = summarizeHtmlText(supervisiDocs.kktp || templateDocs.kktp, 1400);

    let lkpdSpec = "";
    if (lkpdType === "ilustrasi3d") {
      lkpdSpec = `
JENIS LKPD: **LKPD GAMBAR ILUSTRASI 3D & VISUAL INTERAKTIF**
- Sertakan **2 blok ilustrasi 3D** dengan struktur persis:
  <div class="lkpd-illustration-box" data-3d-prompt="Concrete English 3D educational scene description matching the lesson topic" data-3d-caption="Gambar 1: Judul Ilustrasi 3D">
    ${buildFallbackIso3DSvg("Ilustrasi 3D")}
  </div>
- Sertakan tabel pengamatan visual 3D, latihan melabeli bagian objek 3D, dan ruang sketsa perspektif siswa.`;
    } else if (lkpdType === "soal") {
      lkpdSpec = `
JENIS LKPD: **LKPD TULISAN SOAL & LATIHAN BERTINGKAT**
- Sajikan stimulus bacaan/situasi singkat lalu susun soal bertingkat (Memahami, Mengaplikasikan, Merefleksikan) dalam tabel/ruang isian jawaban siswa yang siap dicetak.`;
    } else {
      lkpdSpec = `
JENIS LKPD: **LKPD BERBASIS PROJEK (PjBL)**
- Sajikan rumusan masalah nyata, tabel perencanaan kelompok (alat, bahan, linimasa), catatan uji coba/produk, dan lembar refleksi.`;
    }

    return `${baseRules}

TP ACUAN LKPD: ${tpTarget}
TINGKAT DIFERENSIASI LKPD: ${levelLkpd}
RINGKASAN RPM ACUAN: ${rpmSummary || "Selaras siklus Memahami - Mengaplikasikan - Merefleksikan"}
RINGKASAN KKTP ACUAN: ${kktpSummary || "Rubrik 4 tingkat: Baru Berkembang, Layak, Cakap, Mahir"}

${lkpdSpec}

SUSUN DOKUMEN: LEMBAR KERJA PESERTA DIDIK (LKPD) SIAP CETAK
Struktur wajib:
1. <h2>LEMBAR KERJA PESERTA DIDIK (LKPD)<small>${namaSekolah || "Satuan Pendidikan"} — ${mataPelajaran || "Mata Pelajaran"} (${kelas} / ${semester})</small></h2>
2. Tabel Identitas Pengerjaan Siswa &amp; Petunjuk Belajar.
3. Aktivitas Utama LKPD (Tahap Memahami, Mengaplikasikan, Merefleksikan) beserta ruang jawaban siswa.
4. Bagian Khusus Guru di bagian akhir: <h3>PEDOMAN PENSKORAN, KUNCI JAWABAN &amp; RUBRIK PENILAIAN (UNTUK GURU)</h3>.`;
  }

  function buildTemplatePrompt(tabId, commonCtx) {
    const rawTemplate = schoolTemplates[tabId] || "";
    const fileLabel = templateFileNames[tabId] || `Templat_${tabId.toUpperCase()}`;
    const tpRef =
      tpList.length > 0
        ? tpList.map((t, idx) => `TP.${idx + 1}: ${t}`).join("\n")
        : summarizeHtmlText(supervisiDocs.tp || templateDocs.tp, 1800) || "Turunkan dari CP";

    const extra3dInstruction =
      tabId === "lkpd" && lkpdType === "ilustrasi3d"
        ? `
Tambahkan juga 2 blok ilustrasi 3D pada bagian aktivitas visual LKPD dengan format:
<div class="lkpd-illustration-box" data-3d-prompt="Concrete English 3D educational scene description matching the lesson topic" data-3d-caption="Gambar 1: Judul Ilustrasi 3D">
  ${buildFallbackIso3DSvg("Ilustrasi 3D")}
</div>`
        : "";

    return `
PERAN & TUGAS:
Anda bertugas mengisi dan menyusun dokumen **${tabId.toUpperCase()}** dengan mengikuti **secara ketat struktur, urutan bagian, nama kolom/tabel, istilah, dan format baku dari file templat sekolah** berikut ini, sambil mengisi seluruh isinya menggunakan data kurikulum & TP yang tersedia.
- Jangan menghapus atau mengganti struktur/bagian/kolom baku yang diminta oleh templat sekolah.
- Keluarkan HANYA kode HTML murni yang rapi dan siap cetak/diunduh ke Word.
${extra3dInstruction}

${commonCtx}

DATA TP & KONTEKS PEMBELAJARAN ACUAN:
${tpRef}
Model Pembelajaran: ${modelPembelajaran} | Jumlah Pertemuan: ${jumlahPertemuan} | Pendekatan KKTP: ${pendekatanKktp}

ISI FILE TEMPLAT BAKU SEKOLAH (${fileLabel}):
"""
${rawTemplate.slice(0, 12000)}
"""
`.trim();
  }

  async function handleGenerate(targetMode, isRevision = false) {
    if (!cp.trim() && activeTab === "tp") {
      notify("error", "Harap isi teks Capaian Pembelajaran (CP) terlebih dahulu.");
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
      const commonCtx = buildCommonContext();
      let prompt =
        targetMode === "template"
          ? buildTemplatePrompt(activeTab, commonCtx)
          : buildSupervisiPrompt(activeTab, commonCtx);

      const previousHtml =
        targetMode === "template" ? templateDocs[activeTab] : supervisiDocs[activeTab];

      if (isRevision && feedbackRevisi.trim() && previousHtml) {
        prompt += `\n\nCATATAN REVISI PENGGUNA:\nDokumen saat ini:\n${previousHtml}\n\nPermintaan revisi: "${feedbackRevisi.trim()}"\nPerbarui dokumen secara akurat dan tetap pertahankan struktur/kerapiannya.`;
      }

      notify(
        "info",
        `Menyusun ${activeTab.toUpperCase()} (${
          targetMode === "template" ? "Sesuai Templat Baku" : "Standar Supervisi"
        })...`
      );

      let { html, providerName } = await callAIWithFallback(prompt, {
        aiOrder,
        geminiKey,
        openaiKey,
        claudeKey,
      });

      let extra3dInfo = "";
      if (activeTab === "lkpd" && lkpdType === "ilustrasi3d") {
        notify("info", "Menyiapkan ilustrasi 3D untuk LKPD...");
        const hydrated = await hydrate3DIllustrations(html, modeGambar3d, geminiKey);
        html = hydrated.html;
        extra3dInfo =
          hydrated.renderedCount > 0
            ? ` + ${hydrated.renderedCount} Render 3D AI`
            : " + Diagram Isometrik 3D";
      }

      if (targetMode === "template") {
        setTemplateDocs((prev) => ({ ...prev, [activeTab]: html }));
      } else {
        setSupervisiDocs((prev) => ({ ...prev, [activeTab]: html }));
        if (activeTab === "tp") {
          const parsed = extractTpListFromHtml(html);
          if (parsed.length > 0) setTpList(parsed);
        }
      }

      if (isRevision) setFeedbackRevisi("");

      if (user) {
        try {
          await addDoc(collection(db, "perangkat_pembelajaran"), {
            uid: user.uid,
            docType: activeTab,
            docMode: targetMode,
            title: `${activeTab.toUpperCase()} (${
              targetMode === "template" ? "Templat Baku" : "Standar Supervisi"
            }) — ${mataPelajaran || fase}`,
            namaSekolah,
            namaGuru,
            fase,
            kelas,
            semester,
            mataPelajaran,
            htmlContent: html,
            createdAt: serverTimestamp(),
          });
          await fetchHistory(user.uid);
        } catch {
          // Dokumen tetap tampil meski riwayat cloud gagal disimpan
        }
      }

      notify(
        "success",
        `${activeTab.toUpperCase()} (${
          targetMode === "template" ? "Templat Baku" : "Standar Supervisi"
        }) selesai disusun oleh ${providerName}${extra3dInfo}.`
      );
    } catch (err) {
      notify("error", err.message || "Terjadi kesalahan saat menyusun dokumen.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function fetchHistory(uid) {
    setLoadingHistory(true);
    try {
      const q = query(
        collection(db, "perangkat_pembelajaran"),
        where("uid", "==", uid)
      );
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
    const tab = item.docType && EMPTY_DOCS().hasOwnProperty(item.docType) ? item.docType : "tp";
    const mode = item.docMode === "template" ? "template" : "supervisi";
    setActiveTab(tab);
    setActiveDocModeByTab((prev) => ({ ...prev, [tab]: mode }));
    if (mode === "template") {
      setTemplateDocs((prev) => ({ ...prev, [tab]: item.htmlContent || "" }));
    } else {
      setSupervisiDocs((prev) => ({ ...prev, [tab]: item.htmlContent || "" }));
      if (tab === "tp") {
        const parsed = extractTpListFromHtml(item.htmlContent || "");
        if (parsed.length > 0) setTpList(parsed);
      }
    }
    if (item.namaSekolah) setNamaSekolah(item.namaSekolah);
    if (item.namaGuru) setNamaGuru(item.namaGuru);
    if (item.fase) setFase(item.fase);
    if (item.kelas) setKelas(item.kelas);
    if (item.semester) setSemester(item.semester);
    if (item.mataPelajaran) setMataPelajaran(item.mataPelajaran);
    setShowHistoryDrawer(false);
    notify("success", `Riwayat "${item.title}" dimuat ke editor.`);
  }

  async function handleDeleteHistoryItem(id) {
    try {
      await deleteDoc(doc(db, "perangkat_pembelajaran", id));
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
      notify("success", "Riwayat dihapus.");
    } catch (err) {
      notify("error", `Gagal menghapus riwayat: ${err.message}`);
    }
  }

  async function handleDownloadWord() {
    const rawHtml = editorRef.current?.innerHTML || currentDocHtml;
    if (!rawHtml || !rawHtml.trim()) {
      notify("error", "Belum ada dokumen untuk diunduh ke Word.");
      return;
    }

    const preparedHtml = await convertSvgIllustrationsToPng(rawHtml);
    const modeSuffix = currentDocMode === "template" ? "Templat_Baku" : "Standar_Supervisi";
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: "Times New Roman", serif; font-size: 11.5pt; line-height: 1.45; }
          h2 { text-align: center; font-size: 14pt; border-bottom: 2px solid #0f172a; padding-bottom: 6px; }
          h3 { font-size: 12pt; background: #eff6ff; padding: 4px 8px; }
          table { border-collapse: collapse; width: 100%; margin: 8px 0; }
          th, td { border: 1px solid #1e293b; padding: 6px 8px; vertical-align: top; }
          th { background: #e2e8f0; }
          .lkpd-illustration-box { text-align: center; border: 1px solid #cbd5e1; padding: 8px; margin: 8px 0; }
          .lkpd-img-caption { font-size: 10.5pt; font-weight: bold; margin-top: 4px; }
        </style>
      </head>
      <body>${preparedHtml}</body>
      </html>
    `;
    const blob = new Blob(["\ufeff", wordHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeTab.toUpperCase()}_${modeSuffix}.doc`;
    link.click();
    URL.revokeObjectURL(url);
    notify("success", `File Word (${activeTab.toUpperCase()}_${modeSuffix}.doc) berhasil diunduh.`);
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
    win.document.write(`
      <html>
        <head>
          <title>${activeTab.toUpperCase()} — SiPerangkat AI</title>
          <style>
            body { font-family: "Times New Roman", serif; font-size: 11pt; line-height: 1.45; padding: 20px; color: #0f172a; }
            h2 { text-align: center; font-size: 14pt; border-bottom: 3px double #0f172a; padding-bottom: 8px; }
            h3 { font-size: 11.5pt; background: #eff6ff; border-left: 4px solid #1e3a8a; padding: 5px 8px; }
            table { border-collapse: collapse; width: 100%; margin: 10px 0; }
            tr { page-break-inside: avoid; }
            th, td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; }
            th { background: #e2e8f0; }
            .lkpd-illustration-box { border: 1px solid #93c5fd; padding: 10px; text-align: center; margin: 10px 0; }
            .lkpd-illustration-box img { max-width: 90%; max-height: 320px; }
            @media print { @page { margin: 1.5cm; } }
          </style>
        </head>
        <body>${rawHtml}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  const activeKeyCount = [geminiKey, openaiKey, claudeKey].filter((k) => k.trim()).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <header className="bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 text-white px-4 py-3 shadow-md sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-amber-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
              v4 Terpadu
            </span>
            <div>
              <h1 className="text-base font-extrabold leading-tight">
                SiPerangkat AI — Standar Supervisi, Templat Baku &amp; LKPD 3D
              </h1>
              <p className="text-[11px] text-slate-200">
                TP • ATP • KKTP • Modul Ajar / RPM • LKPD Siswa
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKeyModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/25 flex items-center gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" />
              API Key ({activeKeyCount} Aktif)
            </button>

            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/25 flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5" />
              Riwayat ({historyList.length})
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Word
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF
            </button>

            {authLoading ? null : user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 flex items-center gap-1.5"
                title={user.email || ""}
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLoginGoogle}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1.5"
              >
                Masuk Google
              </button>
            )}
          </div>
        </div>
      </header>

      {statusMsg && (
        <div
          className={`px-4 py-2 text-xs font-medium flex items-center justify-between gap-2 border-b ${
            statusMsg.type === "error"
              ? "bg-rose-50 text-rose-800 border-rose-200"
              : statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-blue-50 text-blue-800 border-blue-200"
          }`}
        >
          <div className="flex items-center gap-2 max-w-[1440px] mx-auto w-full">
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

      <div className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[370px_1fr]">
        <aside className="bg-white border-r border-slate-200 p-4 space-y-4 overflow-y-auto">
          <section className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-blue-900">
              1. Identitas Satuan Pendidikan &amp; Guru
            </h2>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nama Sekolah / Madrasah
              </label>
              <input
                type="text"
                value={namaSekolah}
                onChange={(e) => setNamaSekolah(e.target.value)}
                placeholder="Contoh: SDIT / SMPN / MA"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nama Guru &amp; Gelar
              </label>
              <input
                type="text"
                value={namaGuru}
                onChange={(e) => setNamaGuru(e.target.value)}
                placeholder="Nama lengkap beserta gelar"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Fase</label>
                <select
                  value={fase}
                  onChange={(e) => setFase(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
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
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Semester
                </label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Semester 1 (Ganjil)">Semester 1 (Ganjil)</option>
                  <option value="Semester 2 (Genap)">Semester 2 (Genap)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Alokasi Waktu
                </label>
                <input
                  type="text"
                  value={alokasiWaktu}
                  onChange={(e) => setAlokasiWaktu(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Mata Pelajaran
              </label>
              <input
                type="text"
                value={mataPelajaran}
                onChange={(e) => setMataPelajaran(e.target.value)}
                placeholder="Contoh: Bahasa Inggris / IPAS / Matematika"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
          </section>

          <section className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-blue-900">
              2. Capaian Pembelajaran (CP) &amp; Lingkup Materi
            </h2>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Teks Capaian Pembelajaran (CP)
              </label>
              <textarea
                rows={4}
                value={cp}
                onChange={(e) => setCp(e.target.value)}
                placeholder="Tempelkan teks Capaian Pembelajaran (CP) resmi di sini..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">
                Fokus Ruang Lingkup Materi (1–4 Topik)
              </label>
              <input
                type="text"
                value={ruangLingkup1}
                onChange={(e) => setRuangLingkup1(e.target.value)}
                placeholder="Ruang lingkup / topik utama 1"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <input
                type="text"
                value={ruangLingkup2}
                onChange={(e) => setRuangLingkup2(e.target.value)}
                placeholder="Ruang lingkup / topik 2 (opsional)"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <input
                type="text"
                value={ruangLingkup3}
                onChange={(e) => setRuangLingkup3(e.target.value)}
                placeholder="Ruang lingkup / topik 3 (opsional)"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <input
                type="text"
                value={ruangLingkup4}
                onChange={(e) => setRuangLingkup4(e.target.value)}
                placeholder="Ruang lingkup / topik 4 (opsional)"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Filter TP Sebelumnya (Agar Tidak Diulang)
              </label>
              <textarea
                rows={2}
                value={tpSebelumnya}
                onChange={(e) => setTpSebelumnya(e.target.value)}
                placeholder="Opsional: materi atau TP yang sudah diajarkan sebelumnya..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Jumlah Butir TP
                </label>
                <select
                  value={jumlahTp}
                  onChange={(e) => setJumlahTp(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {["3", "4", "5", "6", "8"].map((n) => (
                    <option key={n} value={n}>
                      {n} Butir TP
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Tingkat KKO
                </label>
                <select
                  value={tingkatKko}
                  onChange={(e) => setTingkatKko(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Berjenjang (C1–C6: Memahami hingga Mencipta)">
                    Berjenjang (C1–C6)
                  </option>
                  <option value="LOTS (C1–C2: Mengingat & Memahami)">LOTS (C1–C2)</option>
                  <option value="MOTS (C3: Menerapkan)">MOTS (C3)</option>
                  <option value="HOTS (C4–C6: Menganalisis, Mengevaluasi, Mencipta)">
                    HOTS (C4–C6)
                  </option>
                </select>
              </div>
            </div>
          </section>

          <section className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-blue-900">
              3. Dimensi Profil Lulusan (8 Dimensi)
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
                        ? "bg-blue-900 text-white border-blue-900"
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
        </aside>

        <main className="flex flex-col min-w-0">
          <div className="bg-white border-b border-slate-200 px-4 pt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {DOC_TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                const hasAnyDoc = Boolean(supervisiDocs[t.id] || templateDocs[t.id]);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3 py-2 text-xs font-bold rounded-t-lg border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
                      isActive
                        ? "bg-blue-50 text-blue-900 border-blue-900"
                        : "text-slate-600 hover:bg-slate-100 border-transparent"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                    {hasAnyDoc && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 pb-2">
              Alur Terhubung: TP → ATP → KKTP → RPM → LKPD
            </div>
          </div>

          <div className="bg-blue-50/80 border-b border-blue-200 p-4 space-y-3">
            {activeTab === "kktp" && (
              <div className="bg-white border border-blue-200 rounded-lg p-2.5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-blue-900">Pendekatan KKTP:</span>
                <select
                  value={pendekatanKktp}
                  onChange={(e) => setPendekatanKktp(e.target.value)}
                  className="px-2.5 py-1 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  {PENDEKATAN_KKTP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(activeTab === "rpm" || activeTab === "lkpd") && (
              <div className="bg-white border border-blue-200 rounded-lg p-3 space-y-2.5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      TP Acuan
                    </label>
                    <select
                      value={selectedTpIndex}
                      onChange={(e) => setSelectedTpIndex(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      {tpList.length === 0 ? (
                        <option value={0}>Susun TP dulu (atau otomatis dari CP)</option>
                      ) : (
                        tpList.map((tpItem, idx) => (
                          <option key={idx} value={idx}>
                            TP.{idx + 1}: {tpItem.slice(0, 65)}
                            {tpItem.length > 65 ? "..." : ""}
                          </option>
                        ))
                      )}
                    </select>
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
                          Jumlah Pertemuan
                        </label>
                        <select
                          value={jumlahPertemuan}
                          onChange={(e) => setJumlahPertemuan(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          {["1 Pertemuan", "2 Pertemuan", "3 Pertemuan", "4 Pertemuan"].map(
                            (p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Diferensiasi Murid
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
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Mode Ilustrasi 3D
                        </label>
                        <select
                          value={modeGambar3d}
                          onChange={(e) => setModeGambar3d(e.target.value)}
                          disabled={lkpdType !== "ilustrasi3d"}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                        >
                          <option value="hybrid">Otomatis: Render 3D AI → Isometrik 3D</option>
                          <option value="ai3d">Render 3D Fotorealistik (Gemini)</option>
                          <option value="iso3d">Vektor Isometrik 3D (Hemat Kuota)</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                {activeTab === "lkpd" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {[
                      {
                        id: "ilustrasi3d",
                        title: "🧊 LKPD Ilustrasi 3D",
                        desc: "Visual 3D, tabel pengamatan & pelabelan objek",
                      },
                      {
                        id: "soal",
                        title: "📝 LKPD Tulisan Soal",
                        desc: "Stimulus & soal bertingkat siap isi",
                      },
                      {
                        id: "projek",
                        title: "🛠️ LKPD Berbasis Projek",
                        desc: "Panduan PjBL, perencanaan & uji karya",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLkpdType(opt.id)}
                        className={`text-left p-2.5 rounded-lg border transition ${
                          lkpdType === opt.id
                            ? "border-blue-900 bg-blue-50 ring-2 ring-blue-900/15"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-xs font-bold text-blue-950">{opt.title}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Baris Templat Baku Sekolah per Tab + 2 Tombol Pilihan Utama */}
            <div className="bg-white border border-blue-200 rounded-lg p-3 space-y-2.5">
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
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerate("supervisi", false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                >
                  {isGenerating && currentDocMode === "supervisi" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  1. Susun Standar Supervisi
                </button>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleGenerate("template", false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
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

            {/* Baris Revisi AI */}
            <div className="flex flex-wrap gap-2 items-center">
              <input
                type="text"
                value={feedbackRevisi}
                onChange={(e) => setFeedbackRevisi(e.target.value)}
                placeholder={`Catatan revisi untuk ${activeTab.toUpperCase()} (${
                  currentDocMode === "template" ? "Versi Templat Baku" : "Versi Standar Supervisi"
                })...`}
                className="flex-1 min-w-[220px] px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <button
                type="button"
                disabled={isGenerating || !currentDocHtml}
                onClick={() => handleGenerate(currentDocMode, true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white disabled:opacity-40 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Revisi AI
              </button>
            </div>
          </div>

          {/* Sakelar Perbandingan Versi Supervisi vs Templat Baku */}
          <div className="bg-slate-200/70 border-b border-slate-300 px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Versi Ditampilkan:</span>
              <button
                type="button"
                onClick={() => setModeForCurrentTab("supervisi")}
                className={`px-3 py-1 rounded-md font-bold transition ${
                  currentDocMode === "supervisi"
                    ? "bg-blue-900 text-white"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Standar Supervisi {supervisiDocs[activeTab] ? "✓" : ""}
              </button>
              <button
                type="button"
                onClick={() => setModeForCurrentTab("template")}
                className={`px-3 py-1 rounded-md font-bold transition ${
                  currentDocMode === "template"
                    ? "bg-amber-600 text-white"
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

          <div className="flex-1 overflow-y-auto p-6">
            <style>{`
              .doc-paper h2 { text-align: center; font-size: 16px; text-transform: uppercase; color: #0f172a; border-bottom: 3px double #0f172a; padding-bottom: 10px; margin: 0 0 14px 0; }
              .doc-paper h2 small { display: block; font-size: 12px; font-weight: 600; color: #475569; text-transform: none; margin-top: 3px; }
              .doc-paper h3 { font-size: 13px; background: #eff6ff; color: #1e3a8a; border-left: 4px solid #1e3a8a; padding: 6px 10px; margin: 18px 0 8px 0; text-transform: uppercase; }
              .doc-paper h4 { font-size: 12.5px; color: #0f766e; margin: 12px 0 6px 0; font-weight: 800; }
              .doc-paper p, .doc-paper li { font-size: 12.5px; line-height: 1.55; }
              .doc-paper table { width: 100%; border-collapse: collapse; margin: 10px 0 16px 0; font-size: 12px; }
              .doc-paper th, .doc-paper td { border: 1px solid #334155; padding: 7px 9px; vertical-align: top; text-align: left; }
              .doc-paper th { background: #e2e8f0; color: #0f172a; font-weight: 700; }
              .doc-paper .lkpd-illustration-box { border: 1.5px solid #93c5fd; background: linear-gradient(180deg, #f8fafc 0%, #eff6ff 100%); border-radius: 10px; padding: 14px; margin: 12px 0; text-align: center; }
              .doc-paper .lkpd-illustration-box img { max-width: 100%; max-height: 360px; border-radius: 8px; margin: 0 auto; display: block; }
              .doc-paper .lkpd-illustration-box svg { max-width: 100%; height: auto; }
              .doc-paper .lkpd-img-caption { font-size: 11.5px; font-weight: 700; color: #1e3a8a; margin-top: 8px; }
            `}</style>

            <div className="max-w-[920px] mx-auto bg-white border border-slate-300 border-t-4 border-t-blue-900 rounded-lg p-8 shadow-sm min-h-[580px] relative">
              {!currentDocHtml && (
                <div className="text-center py-24 px-4 text-slate-500 pointer-events-none select-none">
                  <p className="text-sm font-bold text-blue-950 mb-1">
                    Belum ada dokumen{" "}
                    {currentDocMode === "template"
                      ? "Sesuai Templat Baku"
                      : "Standar Supervisi"}{" "}
                    untuk {activeTab.toUpperCase()}
                  </p>
                  <p className="text-xs max-w-md mx-auto">
                    Klik <strong>1. Susun Standar Supervisi</strong> atau{" "}
                    <strong>2. Susun Sesuai Templat Baku</strong> di atas untuk menyusun dokumen.
                  </p>
                </div>
              )}

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onBlur={handleEditorBlur}
                className="doc-paper focus:outline-none min-h-[500px]"
              />
            </div>
          </div>
        </main>
      </div>

      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-950/55 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveApiKeys}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Pengaturan API Key Mesin AI
              </h2>
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Prioritas / Pilihan Mesin AI
              </label>
              <select
                value={aiOrder}
                onChange={(e) => setAiOrder(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="auto">Otomatis Cadangan (Gemini → OpenAI → Claude)</option>
                <option value="gemini">Hanya Google Gemini</option>
                <option value="openai">Hanya OpenAI (ChatGPT)</option>
                <option value="claude">Hanya Anthropic (Claude)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Google Gemini API Key (Teks &amp; Render Ilustrasi 3D)
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                OpenAI API Key (Cadangan)
              </label>
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Anthropic Claude API Key (Cadangan)
              </label>
              <input
                type="password"
                value={claudeKey}
                onChange={(e) => setClaudeKey(e.target.value)}
                placeholder="sk-ant-..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {showHistoryDrawer && (
        <div className="fixed inset-0 bg-slate-950/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-blue-900" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Riwayat Perangkat Tersimpan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryDrawer(false)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {!user ? (
                <div className="text-center py-12 text-xs text-slate-500 space-y-2">
                  <p>Masuk dengan akun Google untuk menyinkronkan riwayat ke cloud.</p>
                  <button
                    type="button"
                    onClick={handleLoginGoogle}
                    className="px-3 py-1.5 rounded-lg bg-blue-900 text-white font-bold"
                  >
                    Masuk Google
                  </button>
                </div>
              ) : loadingHistory ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  Memuat riwayat...
                </div>
              ) : historyList.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  Belum ada riwayat dokumen tersimpan.
                </div>
              ) : (
                historyList.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-3 bg-slate-50 hover:bg-blue-50/40 transition flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadHistoryItem(item)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.title || item.docType?.toUpperCase()}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.fase || ""} • {item.kelas || ""} • {item.semester || ""}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistoryItem(item.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
