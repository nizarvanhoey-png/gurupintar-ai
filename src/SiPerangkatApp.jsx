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
    script.src = "[https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js](https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js)";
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
    <svg viewBox="0 0 520 220" xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)" role="img" aria-label="${captionText}">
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
        `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){modelName}:generateContent?key=${encodeURIComponent(key)}`,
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
      `[https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=$](https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=$){encodeURIComponent(key)}`,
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
        `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){model}:generateContent?key=${encodeURIComponent(key)}`,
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
  const response = await fetch("[https://api.openai.com/v1/chat/completions](https://api.openai.com/v1/chat/completions)", {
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
  const response = await fetch("[https://api.anthropic.com/v1/messages](https://api.anthropic.com/v1/messages)", {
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
      if (provider === "claude") return await callClaudeText(prompt, availableKeys.claude
