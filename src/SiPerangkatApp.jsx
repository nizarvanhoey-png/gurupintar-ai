import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Sparkles,
  FileText,
  Layers,
  CheckSquare,
  BookOpen,
  Upload,
  Download,
  RefreshCw,
  Settings,
  LogOut,
  Plus,
  Trash2,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  Key,
  Save,
  Printer,
  Edit3,
  ChevronRight,
  UserCheck,
  Sliders,
} from 'lucide-react';

// Konfigurasi Firebase Proyek "Guru Pintar"
const firebaseConfig = {
  apiKey: "AIzaSyDiQlTghKL6fX9gp-X8RISj9oZkq01DkzQ",
  authDomain: "guru-pintar-9ebb0.firebaseapp.com",
  projectId: "guru-pintar-9ebb0",
  storageBucket: "guru-pintar-9ebb0.firebasestorage.app",
  messagingSenderId: "655220389870",
  appId: "1:655220389870:web:fa9f6f15e99aac3afa00ff",
  measurementId: "G-HV5VPPQDWE",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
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

const KOMPONEN_RPM_DEFAULT = {
  ringkasanMateri: true,
  lkpd: true,
  instrumenAsesmen: true,
  rubrikPenilaian: true,
  lembarObservasi: true,
  pengayaanRemedial: true,
  glosariumDaftarPustaka: true,
};

const MODEL_PEMBELAJARAN_OPTIONS = [
  "Biarkan AI Memilih yang Paling Sesuai",
  "Problem-Based Learning (PBL)",
  "Project-Based Learning (PjBL)",
  "Discovery Learning",
  "Inquiry Learning",
  "Cooperative Learning",
  "Differentiated Instruction (Pembelajaran Berdiferensiasi)",
  "Deep Learning (Mindful, Meaningful, Joyful Learning)",
];

const TINGKAT_KKO_OPTIONS = [
  { value: "berjenjang", label: "Campuran / Berjenjang (C1 → C6)" },
  { value: "ringan", label: "Ringan — LOTS (C1–C2: Mengingat & Memahami)" },
  { value: "sedang", label: "Sedang — MOTS (C3: Menerapkan)" },
  { value: "berat", label: "Berat — HOTS (C4–C6: Menganalisis, Mengevaluasi, Mencipta)" },
];

const createEmptyProject = (userName = "") => ({
  id: "proj_" + Date.now(),
  title: "Perangkat Ajar Baru",
  updatedAt: new Date().toISOString(),
  identitas: {
    namaSekolah: "",
    namaGuru: userName,
    fase: "Fase B",
    kelas: "Kelas 4",
    semester: "Semester 1 (Ganjil)",
    mataPelajaran: "",
    alokasiWaktu: "2 x 35 Menit (1 Pertemuan)",
    cp: "",
    ruangLingkup1: "",
    ruangLingkup2: "",
    ruangLingkup3: "",
    ruangLingkup4: "",
    tpSebelumnya: "",
    jumlahTp: "4",
    tingkatKko: "berjenjang",
    modelPembelajaran: "Problem-Based Learning (PBL)",
    jumlahPertemuanRpm: "2 Pertemuan",
    pendekatanKktp: "Rubrik Penilaian",
    dimensiProfilLulusan: [
      "Penalaran Kritis",
      "Kolaborasi",
      "Komunikasi",
    ],
    komponenRpm: { ...KOMPONEN_RPM_DEFAULT },
  },
  kerangkaTp: { name: "", text: "" },
  kerangkaAtp: { name: "", text: "" },
  kerangkaKktp: { name: "", text: "" },
  kerangkaRpm: { name: "", text: "" },
  tpList: [],
  customTpInput: "",
  selectedTpForRpm: 0,
  docs: {
    tp: "",
    atp: "",
    kktp: "",
    rpm: "",
  },
});

export default function SiPerangkatApp() {
  const [user, setUser] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const [geminiModel, setGeminiModel] = useState(() => localStorage.getItem("gemini_model") || "auto");
  const [showApiModal, setShowApiModal] = useState(false);

  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [view, setView] = useState("dashboard");
  const [activeTab, setActiveTab] = useState("tp");

  const [isGenerating, setIsGenerating] = useState(false);
  const [feedbackPrompt, setFeedbackPrompt] = useState("");
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });
  const [isSaving, setIsSaving] = useState(false);

  const editorRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsDemoMode(false);
        await loadUserProjects(firebaseUser.uid, false);
      } else if (!isDemoMode) {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [isDemoMode]);

  const showToast = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: "", text: "" }), 5000);
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      setIsDemoMode(false);
      await loadUserProjects(result.user.uid, false);
    } catch (err) {
      console.error(err);
      setAuthError(
        "Login Google gagal atau popup diblokir browser. Pastikan domain ini sudah ditambahkan di Firebase Authorized Domains, atau gunakan Mode Lokal di bawah."
      );
    }
  };

  const handleEnterDemoMode = async () => {
    const demoUser = {
      uid: "local_demo_user",
      displayName: "Guru (Mode Lokal)",
      email: "lokal@gurupintar.id",
    };
    setUser(demoUser);
    setIsDemoMode(true);
    await loadUserProjects(demoUser.uid, true);
  };

  const handleLogout = async () => {
    if (!isDemoMode) {
      await signOut(auth);
    }
    setUser(null);
    setIsDemoMode(false);
    setProjects([]);
    setActiveProject(null);
    setView("dashboard");
  };

  const loadUserProjects = async (uid, localOnly) => {
    try {
      if (localOnly) {
        const saved = JSON.parse(localStorage.getItem("siperangkat_projects_" + uid) || "[]");
        setProjects(saved);
        return;
      }
      const q = query(collection(db, "perangkat_ajar"), where("uid", "==", uid));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
      setProjects(list);
    } catch (err) {
      console.error("Gagal memuat proyek:", err);
      const fallback = JSON.parse(localStorage.getItem("siperangkat_projects_" + uid) || "[]");
      setProjects(fallback);
    }
  };

  const saveProjectToStorage = async (proj) => {
    if (!user) return;
    setIsSaving(true);
    const updatedProj = {
      ...proj,
      uid: user.uid,
      updatedAt: new Date().toISOString(),
    };
    setActiveProject(updatedProj);

    const updatedList = projects.some((p) => p.id === updatedProj.id)
      ? projects.map((p) => (p.id === updatedProj.id ? updatedProj : p))
      : [updatedProj, ...projects];
    setProjects(updatedList);
    localStorage.setItem("siperangkat_projects_" + user.uid, JSON.stringify(updatedList));

    if (!isDemoMode) {
      try {
        await setDoc(doc(db, "perangkat_ajar", updatedProj.id), {
          ...updatedProj,
          serverUpdatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Cloud sync warning:", err);
      }
    }
    setTimeout(() => setIsSaving(false), 400);
  };

  const handleCreateNewProject = async () => {
    const newProj = createEmptyProject(user?.displayName || "");
    await saveProjectToStorage(newProj);
    setActiveProject(newProj);
    setActiveTab("tp");
    setView("editor");
  };

  const handleDeleteProject = async (projId, e) => {
    e.stopPropagation();
    if (!window.confirm("Hapus perangkat ajar ini secara permanen?")) return;
    const filtered = projects.filter((p) => p.id !== projId);
    setProjects(filtered);
    localStorage.setItem("siperangkat_projects_" + user.uid, JSON.stringify(filtered));
    if (!isDemoMode) {
      try {
        await deleteDoc(doc(db, "perangkat_ajar", projId));
      } catch (err) {
        console.error(err);
      }
    }
    showToast("success", "Perangkat ajar berhasil dihapus.");
  };

  const updateIdentitas = (field, value) => {
    if (!activeProject) return;
    const updated = {
      ...activeProject,
      title:
        field === "mataPelajaran" && value
          ? `${value} — ${activeProject.identitas.kelas}`
          : activeProject.title,
      identitas: {
        ...activeProject.identitas,
        [field]: value,
      },
    };
    saveProjectToStorage(updated);
  };

  const toggleDimensiProfil = (dimensi) => {
    const current = activeProject.identitas.dimensiProfilLulusan || [];
    const exists = current.includes(dimensi);
    const next = exists ? current.filter((d) => d !== dimensi) : [...current, dimensi];
    updateIdentitas("dimensiProfilLulusan", next);
  };

  const toggleKomponenRpm = (key) => {
    const current = activeProject.identitas.komponenRpm || KOMPONEN_RPM_DEFAULT;
    updateIdentitas("komponenRpm", {
      ...current,
      [key]: !current[key],
    });
  };

  const handleFileUpload = async (e, targetKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawText = typeof reader.result === "string" ? reader.result : "";
      const cleaned = rawText
        .replace(/[^\x20-\x7E\n\r\t\u00A0-\u024F]/g, " ")
        .replace(/\s{3,}/g, " ")
        .slice(0, 8000);
      const updated = {
        ...activeProject,
        [targetKey]: {
          name: file.name,
          text: cleaned || `[File kerangka terlampir: ${file.name}]`,
        },
      };
      saveProjectToStorage(updated);
      showToast("success", `Kerangka "${file.name}" berhasil dimuat.`);
    };
    reader.readAsText(file);
  };

  const handleApplyCustomTp = () => {
    const raw = activeProject.customTpInput || "";
    const lines = raw
      .split("\n")
      .map((l) => l.replace(/^[\d\.\-\*\)]+\s*/, "").trim())
      .filter((l) => l.length > 5);
    if (lines.length === 0) {
      showToast("error", "Tuliskan minimal 1 butir TP mandiri terlebih dahulu.");
      return;
    }
    const { identitas } = activeProject;
    const htmlTable = `
      <h2 style="text-align:center; margin-bottom:4px;">TUJUAN PEMBELAJARAN (TP)</h2>
      <p style="text-align:center; margin-top:0; color:#475569;">${identitas.namaSekolah || "Satuan Pendidikan"} • ${identitas.mataPelajaran || "Mata Pelajaran"} (${identitas.fase} / ${identitas.kelas} - ${identitas.semester})</p>
      <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-top:12px;">
        <thead>
          <tr style="background-color:#f1f5f9;">
            <th style="width:12%;">Kode TP</th>
            <th>Rumusan Tujuan Pembelajaran (TP)</th>
          </tr>
        </thead>
        <tbody>
          ${lines
            .map(
              (tp, i) => `
            <tr>
              <td style="text-align:center;"><strong>TP.${i + 1}</strong></td>
              <td>${tp}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
    const updated = {
      ...activeProject,
      tpList: lines,
      selectedTpForRpm: 0,
      docs: {
        ...activeProject.docs,
        tp: htmlTable,
      },
    };
    saveProjectToStorage(updated);
    showToast("success", `${lines.length} TP mandiri berhasil diterapkan untuk ATP, KKTP & RPM!`);
  };

  const extractTpListFromHtml = (html) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    const rows = Array.from(temp.querySelectorAll("tbody tr"));
    const extracted = [];
    rows.forEach((tr) => {
      const cells = tr.querySelectorAll("td");
      if (cells.length >= 2) {
        const text = cells[1].innerText.trim();
        if (text.length > 8) extracted.push(text);
      }
    });
    if (extracted.length > 0) return extracted;
    const items = Array.from(temp.querySelectorAll("li")).map((li) => li.innerText.trim());
    return items.filter((t) => t.length > 8);
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const sanitizeAndFormatHtml = (rawText) => {
    let cleaned = (rawText || "")
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    if (!cleaned) return "";

    // Pastikan tidak ada teks narasi pembuka/penutup di luar tag HTML utama
    const firstTagIdx = cleaned.search(/<(h1|h2|h3|div|table|p)/i);
    if (firstTagIdx > 0) {
      cleaned = cleaned.slice(firstTagIdx);
    }

    // Normalisasi seluruh tabel agar border, padding, dan lebar selalu rapi & tidak berantakan saat tampil maupun cetak Word/PDF
    const temp = document.createElement("div");
    temp.innerHTML = cleaned;

    temp.querySelectorAll("table").forEach((tbl) => {
      tbl.setAttribute("border", "1");
      tbl.setAttribute("cellpadding", "8");
      tbl.setAttribute("cellspacing", "0");
      tbl.style.width = "100%";
      tbl.style.borderCollapse = "collapse";
      tbl.style.marginTop = "10px";
      tbl.style.marginBottom = "16px";
      tbl.style.fontSize = "10.5pt";
    });

    temp.querySelectorAll("th").forEach((th) => {
      th.style.border = "1px solid #334155";
      th.style.padding = "8px";
      th.style.backgroundColor = "#f1f5f9";
      th.style.fontWeight = "bold";
      th.style.textAlign = "left";
      th.style.verticalAlign = "top";
    });

    temp.querySelectorAll("td").forEach((td) => {
      td.style.border = "1px solid #475569";
      td.style.padding = "8px";
      td.style.verticalAlign = "top";
    });

    return temp.innerHTML.trim();
  };

  const generateGeminiContent = async (modelName, cleanKey, promptText, enableThinking = true) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 240000); // Batas tunggu 4 menit agar AI leluasa berpikir mendalam & menyusun dokumen utuh tanpa terburu-buru

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${cleanKey}`;
      const generationConfig = {
        temperature: 0.65,
        maxOutputTokens: 65536,
      };
      if (enableThinking && /gemini-(3|2\.5)/i.test(modelName)) {
        generationConfig.thinkingConfig = /gemini-3/i.test(modelName)
          ? { thinkingLevel: "HIGH" }
          : { thinkingBudget: 8192 };
      }

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errMsg = data?.error?.message || `HTTP ${response.status}`;
        const err = new Error(errMsg);
        err.status = response.status;
        throw err;
      }

      const rawText =
        data?.candidates?.[0]?.content?.parts
          ?.filter((p) => !p.thought)
          ?.map((p) => p.text || "")
          .join("") || "";

      const formattedHtml = sanitizeAndFormatHtml(rawText);

      if (!formattedHtml) {
        throw new Error("Respons AI kosong, mencoba model cadangan...");
      }

      return formattedHtml;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const discoverFreeModels = async (cleanKey) => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`
      );
      if (!res.ok) return [];
      const data = await res.json();
      const models = (data?.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
        .map((m) => m.name.replace(/^models\//, ""))
        .filter(
          (id) =>
            /gemini/i.test(id) &&
            !/pro|embedding|imagen|veo|tts|audio|robotics|computer-use|deep-research/i.test(id)
        );
      const rank = (id) => {
        if (/gemini-3-flash/i.test(id)) return 1;
        if (/gemini-2\.5-flash$/i.test(id)) return 2;
        if (/gemini-flash-latest/i.test(id)) return 3;
        if (/gemini-3\.1-flash-lite/i.test(id)) return 4;
        return 10;
      };
      return models.sort((a, b) => rank(a) - rank(b));
    } catch {
      return [];
    }
  };

  const callGeminiAI = async (promptText) => {
    const cleanKey = apiKey.trim();
    if (!cleanKey) {
      setShowApiModal(true);
      throw new Error("Silakan masukkan Gemini API Key terlebih dahulu.");
    }

    const legacyModels = ["auto", "gemini-2.5-pro", "gemini-3.1-pro-preview", "gemini-3.1-pro"];
    const preferred =
      geminiModel && !legacyModels.includes(geminiModel)
        ? geminiModel
        : null;

    // Utamakan model dengan kemampuan penalaran mendalam tertinggi di jalur gratis
    const deepQualityChain = Array.from(
      new Set([
        preferred,
        "gemini-3-flash-preview",
        "gemini-2.5-flash",
        "gemini-flash-latest",
      ])
    ).filter(Boolean);

    let lastError = null;

    for (let i = 0; i < deepQualityChain.length; i++) {
      const modelToTry = deepQualityChain[i];
      try {
        const resultHtml = await generateGeminiContent(modelToTry, cleanKey, promptText, true);
        if (resultHtml) return resultHtml;
      } catch (err) {
        lastError = err;
        if (err.status === 400 && /API key not valid/i.test(err.message || "")) {
          throw new Error("API Key tidak valid. Periksa kembali kode API Key Anda di Google AI Studio.");
        }
        if (err.status === 400 && /thinking/i.test(err.message || "")) {
          try {
            const retryPlain = await generateGeminiContent(modelToTry, cleanKey, promptText, false);
            if (retryPlain) return retryPlain;
          } catch (err2) {
            lastError = err2;
          }
        }
        await sleep(700);
      }
    }

    const discovered = await discoverFreeModels(cleanKey);
    for (const dynModel of discovered) {
      if (deepQualityChain.includes(dynModel)) continue;
      try {
        const dynHtml = await generateGeminiContent(dynModel, cleanKey, promptText, false);
        if (dynHtml) return dynHtml;
      } catch (err) {
        lastError = err;
      }
    }

    throw new Error(
      `Gagal memproses dokumen (${lastError?.message || "Server sedang sibuk"}). Silakan klik tombol Susun kembali.`
    );
  };

  const parseManualTpLines = (rawText) => {
    return (rawText || "")
      .split("\n")
      .map((l) => l.replace(/^[\d\.\-\*\)]+\s*/, "").trim())
      .filter((l) => l.length > 5);
  };

  const handleGenerateDocument = async (tabType, isRevision = false) => {
    let workingProject = activeProject;
    const manualLines = parseManualTpLines(workingProject.customTpInput);

    // Jika guru mengisi TP manual tetapi belum menekan tombol konfirmasi, otomatis sinkronkan terlebih dahulu
    if (manualLines.length > 0 && workingProject.tpList.length === 0) {
      const { identitas: idn } = workingProject;
      const autoHtmlTable = `
        <h2 style="text-align:center; margin-bottom:4px;">TUJUAN PEMBELAJARAN (TP)</h2>
        <p style="text-align:center; margin-top:0; color:#475569;">${idn.namaSekolah || "Satuan Pendidikan"} • ${idn.mataPelajaran || "Mata Pelajaran"} (${idn.fase} / ${idn.kelas} - ${idn.semester})</p>
        <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-top:12px;">
          <thead>
            <tr style="background-color:#f1f5f9;">
              <th style="width:12%;">Kode TP</th>
              <th>Rumusan Tujuan Pembelajaran (TP)</th>
            </tr>
          </thead>
          <tbody>
            ${manualLines
              .map(
                (tp, i) => `
              <tr>
                <td style="text-align:center;"><strong>TP.${i + 1}</strong></td>
                <td>${tp}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      `;
      workingProject = {
        ...workingProject,
        tpList: manualLines,
        selectedTpForRpm: 0,
        docs: {
          ...workingProject.docs,
          tp: workingProject.docs.tp || autoHtmlTable,
        },
      };
      await saveProjectToStorage(workingProject);
    }

    const {
      identitas,
      kerangkaTp,
      kerangkaAtp,
      kerangkaKktp,
      kerangkaRpm,
      tpList,
      docs,
      selectedTpForRpm,
    } = workingProject;
    if (!identitas.cp.trim() && tabType === "tp") {
      showToast("error", "Harap tempelkan teks Capaian Pembelajaran (CP) terlebih dahulu.");
      return;
    }

    setIsGenerating(true);
    try {
      const ruangLingkupGabungan = [
        identitas.ruangLingkup1,
        identitas.ruangLingkup2,
        identitas.ruangLingkup3,
        identitas.ruangLingkup4,
      ]
        .filter((r) => r && r.trim() !== "")
        .map((r, i) => `${i + 1}. ${r.trim()}`)
        .join("\n");

      const baseContext = `
DATA IDENTITAS ADMINISTRASI:
- Nama Sekolah: ${identitas.namaSekolah || "-"}
- Nama Guru: ${identitas.namaGuru || "-"}
- Fase / Kelas / Semester: ${identitas.fase} / ${identitas.kelas} / ${identitas.semester}
- Mata Pelajaran: ${identitas.mataPelajaran || "-"}
- Alokasi Waktu: ${identitas.alokasiWaktu || "-"}
- Capaian Pembelajaran (CP):
"""
${identitas.cp}
"""
- Fokus Ruang Lingkup Materi Semester Ini:
${ruangLingkupGabungan || "(Sesuaikan proporsional dari CP)"}
- Daftar TP / Materi Kelas atau Semester Sebelumnya (WAJIB DIHINDARI / JANGAN DIULANG):
${identitas.tpSebelumnya || "Tidak ada"}
`;

      // Ekstrak ringkasan teks bersih dari dokumen sebelumnya untuk estafet konteks (Chained Context)
      const stripHtml = (htmlStr) => {
        if (!htmlStr) return "";
        const d = document.createElement("div");
        d.innerHTML = htmlStr;
        return (d.innerText || "").replace(/\s{3,}/g, "\n").trim().slice(0, 4500);
      };
      const konteksTpSebelumnya = stripHtml(docs.tp);
      const konteksAtpSebelumnya = stripHtml(docs.atp);
      const konteksKktpSebelumnya = stripHtml(docs.kktp);

      const dimensiTerpilih =
        (identitas.dimensiProfilLulusan || []).join(", ") ||
        "Penalaran Kritis, Kolaborasi, Komunikasi";

      const deepLearningCoreFramework = `
LANDASAN PEDAGOGIS WAJIB — KURIKULUM PEMBELAJARAN MENDALAM (DEEP LEARNING KEMENDIKDASMEN):
Seluruh rancangan dokumen WAJIB merujuk dan mengintegrasikan kerangka resmi **Pembelajaran Mendalam (Deep Learning)**:
1. **3 Prinsip Pembelajaran Mendalam**:
   - **Berkesadaran (Mindful Learning)**: Peserta didik hadir utuh, sadar tujuan belajar, meregulasi diri, serta peka terhadap nilai moral/spiritual dan dampak tindakannya.
   - **Bermakna (Meaningful Learning)**: Konsep terhubung erat dengan pengalaman nyata kehidupan sehari-hari siswa, lintas disiplin ilmu, dan pemecahan masalah autentik (bukan hafalan mati).
   - **Menggembirakan (Joyful Learning)**: Suasana belajar positif, penuh rasa ingin tahu, menantang secara sehat, kolaboratif, dan membangkitkan motivasi intrinsik.
2. **3 Pengalaman Belajar Siklus Deep Learning**:
   - **Memahami** (konstruksi pengetahuan awal, esensial, aplikatif, dan nilai/humanistik),
   - **Mengaplikasikan** (pendalaman dan perluasan pengetahuan dalam konteks nyata / proyek / simulasi / pemecahan kasus),
   - **Merefleksikan** (evaluasi diri terhadap proses berpikir, pemaknaan nilai, dan rencana perbaikan tindakan).
3. **4 Kerangka Pembelajaran**: Praktik Pedagogis, Kemitraan Pembelajaran, Lingkungan Pembelajaran, dan Pemanfaatan Digital.
4. **8 Dimensi Profil Lulusan**: (${dimensiTerpilih}).

ATURAN KERAPIAN FORMAT HTML (WAJIB DIPATUHI AGAR DOKUMEN TIDAK BERANTAKAN):
- Keluarkan HANYA kode HTML murni tanpa blok markdown \`\`\`html atau penjelasan di luar dokumen.
- Gunakan hierarki judul yang jelas: <h2> untuk judul utama dokumen, <h3> untuk sub-bab, <p> untuk paragraf penjelasan, <ul>/<ol> untuk daftar poin rapi, dan <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse;"> untuk seluruh matriks/tabel.
- Pastikan setiap tag <table>, <thead>, <tbody>, <tr>, <th>, dan <td> tertutup sempurna. Jangan pernah meletakkan tabel bersarang (nested table) yang merusak tata letak saat dicetak ke Word/PDF!
`;

      let prompt = "";

      if (tabType === "tp") {
        const kkoDesc =
          TINGKAT_KKO_OPTIONS.find((k) => k.value === identitas.tingkatKko)?.label || identitas.tingkatKko;
        prompt = `Anda adalah pakar perancang kurikulum nasional dan pengembang Kurikulum Pembelajaran Mendalam (Deep Learning) Kemendikdasmen. Susun dokumen **PEMETAAN CAPAIAN PEMBELAJARAN & TUJUAN PEMBELAJARAN (TP)** yang SANGAT MENDALAM, ANALITIS, KONTEKSTUAL, dan TERUKUR.
${baseContext}
${deepLearningCoreFramework}
INSTRUKSI KHUSUS PENYUSUNAN TP BERBASIS DEEP LEARNING:
1. **Header & Tabel Identitas Dokumen**:
   Judul tengah <h2>PEMETAAN CAPAIAN PEMBELAJARAN & TUJUAN PEMBELAJARAN (TP)<br/><small>Pendekatan Pembelajaran Mendalam (Deep Learning)</small></h2> diikuti tabel identitas lengkap (${identitas.namaSekolah || "-"}, ${identitas.namaGuru || "-"}, ${identitas.mataPelajaran || "-"}, ${identitas.fase} / ${identitas.kelas}, ${identitas.semester}, ${identitas.alokasiWaktu}).

2. **Bagian I — Analisis Bedah Capaian Pembelajaran (CP) & Pemetaan Pengetahuan Deep Learning**:
   Buat tabel 4 kolom yang membedah CP dan ruang lingkup materi secara mendalam:
   - **Elemen / Lingkup Materi**
   - **Kompetensi Kunci & Level Kognitif (KKO)**
   - **Pengetahuan Esensial & Aplikatif (Konsep Inti + Konteks Nyata Sehari-hari)**
   - **Pengetahuan Nilai & Karakter (Olah Pikir, Olah Hati, Olah Rasa, Olah Raga)**

3. **Bagian II — Rumusan Tujuan Pembelajaran (TP) Mendalam & Operasional**:
   Rumuskan TEPAT **${identitas.jumlahTp} butir Tujuan Pembelajaran (TP)** dengan tingkat kognitif: **${kkoDesc}**.
   Setiap rumusan TP WAJIB memenuhi kaidah **ABCD** (*Audience*, *Behavior* dengan KKO terukur, *Condition* melalui pengalaman belajar bermakna, *Degree* kriteria ketepatan) dan mencerminkan semangat *Deep Learning*.
   Sajikan dalam tabel 6 kolom rapi:
   - **Kode TP** (TP.1, TP.2, dst.)
   - **Lingkup Materi & Sub-Topik**
   - **Rumusan Tujuan Pembelajaran (Unsur ABCD Lengkap)**
   - **Level Kognitif & Fokus Pengalaman Belajar** (Memahami / Mengaplikasikan / Merefleksikan)
   - **Indikator Ketercapaian Awal (Bukti Belajar Teramati)** (minimal 3 indikator spesifik per TP)
   - **Dimensi Profil Lulusan yang Dikuatkan**

4. **Bagian III — Pemetaan Integrasi 3 Prinsip Deep Learning pada TP**:
   Buat tabel 3 kolom (**Kode TP | Wujud Prinsip Berkesadaran & Bermakna | Wujud Prinsip Menggembirakan**) yang menjelaskan secara konkret bagaimana setiap TP dibelajarkan secara mendalam.

5. **Lembar Pengesahan**: Tabel tanpa garis luar berisi kolom tanda tangan Kepala Sekolah (${identitas.namaSekolah || "Kepala Sekolah"}) dan Guru Mata Pelajaran (${identitas.namaGuru || "Nama Guru"}).
${kerangkaTp?.text ? `6. Sinkronkan juga dengan kerangka baku TP sekolah berikut:
${kerangkaTp.text}` : ""}`;
      } else if (tabType === "atp") {
        const daftarTpTeks =
          tpList.length > 0
            ? tpList.map((t, i) => `TP.${i + 1}: ${t}`).join("\n")
            : konteksTpSebelumnya || "Turunkan dari CP di atas";
        prompt = `Anda adalah pakar perancang kurikulum nasional dan pengembang Kurikulum Pembelajaran Mendalam (Deep Learning) Kemendikdasmen. Susun dokumen **ALUR TUJUAN PEMBELAJARAN (ATP) BERBASIS PEMBELAJARAN MENDALAM** yang SANGAT MENDALAM, SISTEMATIS, dan SIAP SUPERVISI AKADEMIK.
${baseContext}
${deepLearningCoreFramework}
DAFTAR TUJUAN PEMBELAJARAN (TP) ACUAN:
${daftarTpTeks}
${konteksTpSebelumnya ? `
DETAIL PEMETAAN TP DARI TAHAP SEBELUMNYA:
${konteksTpSebelumnya}
` : ""}

INSTRUKSI KHUSUS PENYUSUNAN ATP BERBASIS DEEP LEARNING:
1. **Header & Rasional Alur Pembelajaran Mendalam**:
   Judul tengah <h2>ALUR TUJUAN PEMBELAJARAN (ATP)<br/><small>Berbasis Pembelajaran Mendalam (Deep Learning)</small></h2>, tabel identitas lengkap, dan narasi **Rasional Pengurutan Alur** yang menjelaskan progresi penguasaan konsep dari tahap *Memahami* (konkret/dasar) menuju *Mengaplikasikan* (kontekstual/kompleks) dan *Merefleksikan* (transfer nilai).

2. **Bagian I — Matriks Utama Alur Tujuan Pembelajaran (ATP) (7 Kolom Lengkap)**:
   Urutkan seluruh TP secara logis untuk ${identitas.kelas} ${identitas.semester}:
   - **Urutan Alur & Kode TP**
   - **Rumusan Tujuan Pembelajaran (TP)**
   - **Alur Konten / Materi Esensial & Konteks Kehidupan Nyata** (rinci sub-topik nyata + isu/fenomena sehari-hari yang dikaji)
   - **Alur Pengalaman Belajar Deep Learning (Memahami → Mengaplikasikan → Merefleksikan)** (tuliskan gambaran konkret aktivitas pembelajaran mendalam pada setiap TP, bukan kalimat umum)
   - **Kerangka Pembelajaran & Bentuk Asesmen** (sebutkan praktik pedagogis, kemitraan/lingkungan/digital, serta teknik asesmen formatif & sumatif)
   - **Dimensi Profil Lulusan** (WAJIB gunakan istilah resmi *Dimensi Profil Lulusan*, JANGAN menulis *Dimensi Profil Pelajar Pancasila*)
   - **Alokasi Waktu (JP)** (distribusikan total ${identitas.alokasiWaktu || "JP"} secara proporsional hingga genap)

3. **Bagian II — Peta Konsep Prasyarat & Keterkaitan Lintas Disiplin Ilmu**:
   Buat tabel 3 kolom (**Kode TP | Pengetahuan Prasyarat dari Fase/Materi Sebelumnya | Keterkaitan Lintas Mata Pelajaran & Pembiasaan Karakter**) untuk memperkuat prinsip *Meaningful Learning*.

4. **Bagian III — Rekapitulasi Alokasi Waktu & Lembar Pengesahan**:
   Tabel rekap pembagian JP per TP + JP Asesmen Sumatif/Proyek Penguatan, diikuti kolom tanda tangan Kepala Sekolah dan Guru Mata Pelajaran (${identitas.namaGuru || "Nama Guru"}).
${kerangkaAtp?.text ? `5. Sinkronkan juga dengan kerangka baku ATP sekolah berikut:
${kerangkaAtp.text}` : ""}`;
      } else if (tabType === "kktp") {
        const daftarTpTeks =
          tpList.length > 0
            ? tpList.map((t, i) => `TP.${i + 1}: ${t}`).join("\n")
            : konteksTpSebelumnya || "Turunkan dari CP di atas";

        let instruksiFormatKktp = "";
        if (identitas.pendekatanKktp === "Deskripsi Kriteria") {
          instruksiFormatKktp = `
PENDEKATAN WAJIB: **PENDEKATAN 1 — DESKRIPSI KRITERIA (BUKAN TABEL RUBRIK 4 LEVEL DAN BUKAN INTERVAL SKOR!)**
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka & Pembelajaran Mendalam:
- Untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Sub-Judul TP (<h3>)** dan **Tabel Deskripsi Kriteria** berisi 4 kolom:
  1. **Dimensi Pengalaman Belajar** (Memahami / Mengaplikasikan / Merefleksikan)
  2. **Kriteria / Indikator Ketercapaian Konkret & Teramati** (minimal 5 butir kriteria spesifik materi per TP yang mengukur pemahaman esensial, aplikasi nyata, dan refleksi nilai)
  3. **Memadai (✓)** (kotak ceklis `☐` + syarat bukti nyata yang wajib tampak pada karya/perilaku siswa)
  4. **Tidak Memadai (✓)** (kotak ceklis `☐` + indikator miskonsepsi/kekurangan yang perlu didampingi)
- Di bawah setiap tabel TP, tuliskan **Kesimpulan Ketuntasan & Intervensi Deep Learning**: aturan minimal kriteria yang harus *Memadai* (misal minimal 4 dari 5 kriteria memadai) serta bentuk pendampingan personal jika belum memadai.`;
        } else if (identitas.pendekatanKktp === "Interval Nilai") {
          instruksiFormatKktp = `
PENDEKATAN WAJIB: **PENDEKATAN 3 — INTERVAL NILAI (BERBASIS RENTANG SKOR KUANTITATIF & TINDAK LANJUT)**
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka & Pembelajaran Mendalam:
- Pertama, buat **Tabel Acuan Skala Interval Nilai & Tindak Lanjut Pedagogik** (4 kolom: **Rentang Nilai / Interval | Predikat | Deskripsi Capaian Deep Learning | Tindak Lanjut Pembelajaran** untuk rentang `0 – 40%` [Belum Mencapai, Remedial di Seluruh Bagian], `41 – 65%` [Belum Mencapai Ketuntasan, Remedial di Bagian yang Diperlukan], `66 – 85%` [Sudah Mencapai Ketuntasan, Tidak Perlu Remedial], dan `86 – 100%` [Sudah Mencapai Ketuntasan, Perlu Pengayaan / Tantangan HOTS]).
- Kedua, untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Sub-Judul TP (<h3>)** dan **Tabel Penjabaran Indikator & Bobot Skor per TP** berisi 5 kolom: **Indikator Asesmen Terukur (5 indikator mencakup Memahami, Mengaplikasikan, Merefleksikan) | Bentuk Bukti / Instrumen | Bobot Skor Maksimal (Total 100) | Batas Minimal Ketuntasan (KKTP) | Strategi Remedial & Pengayaan Spesifik Materi**.`;
        } else {
          instruksiFormatKktp = `
PENDEKATAN WAJIB: **PENDEKATAN 2 — RUBRIK PENILAIAN (4 TINGKAT KUALITAS PERFORMA DEEP LEARNING)**
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka & Pembelajaran Mendalam:
- Untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Sub-Judul TP (<h3>)** dan **Tabel Rubrik 4 Tingkat** berisi 5 kolom:
  1. **Aspek / Indikator Penilaian** (4 aspek spesifik materi yang mencakup kedalaman *Memahami Konsep*, *Mengaplikasikan dalam Konteks Nyata*, *Penalaran Kritis/Kreativitas*, dan *Merefleksikan Nilai/Sikap*)
  2. **Baru Berkembang / Perlu Bimbingan (Skor 1)** — deskriptor konkret perilaku/hasil kerja siswa yang masih keliru atau sekadar menghafal permukaan
  3. **Layak / Cukup (Skor 2)** — deskriptor konkret siswa yang mampu menjelaskan konsep dasar namun belum konsisten mengaplikasikan secara mandiri
  4. **Cakap / Baik (Skor 3)** — deskriptor konkret siswa yang mampu memahami esensi, menerapkan pada kasus nyata dengan tepat, dan merefleksikan maknanya (Batas Tuntas)
  5. **Mahir / Sangat Baik (Skor 4)** — deskriptor konkret siswa yang mampu menganalisis masalah kompleks, mencipta solusi orisinal, serta menjadi tutor sebaya
- Di bawah setiap tabel TP, tuliskan **Rumus Konversi Nilai & Kriteria Ketuntasan** (peserta didik tuntas jika minimal mencapai level *Cakap* pada seluruh aspek).`;
        }

        prompt = `Anda adalah pakar asesmen Kurikulum Merdeka dan Pembelajaran Mendalam (Deep Learning) Kemendikdasmen. Susun dokumen **KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)** yang SANGAT MENDALAM, SPESIFIK MATERI (TIDAK GENERIK), dan RAPI.
${baseContext}
${deepLearningCoreFramework}
DAFTAR TUJUAN PEMBELAJARAN (TP) YANG DINILAI:
${daftarTpTeks}
${konteksAtpSebelumnya ? `
KONTEKS ALUR MATERI & PENGALAMAN BELAJAR DARI ATP:
${konteksAtpSebelumnya}
` : ""}

1. **Header & Identitas Dokumen**:
   Judul tengah <h2>KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)<br/><small>Pendekatan: ${identitas.pendekatanKktp} (Kurikulum Pembelajaran Mendalam)</small></h2> dilengkapi tabel identitas lengkap.

2. **Penjabaran KKTP per Tujuan Pembelajaran**:
${instruksiFormatKktp}

3. **Program Tindak Lanjut Asesmen (Remedial & Pengayaan Berdiferensiasi)** dan **Lembar Pengesahan** (Kepala Sekolah & Guru Mata Pelajaran).
${kerangkaKktp?.text ? `4. Sinkronkan juga dengan kerangka baku KKTP sekolah berikut:
${kerangkaKktp.text}` : ""}`;
      } else if (tabType === "rpm") {
        const targetTp =
          tpList[selectedTpForRpm] || tpList[0] || "Tujuan Pembelajaran sesuai CP";
        const komp = identitas.komponenRpm || KOMPONEN_RPM_DEFAULT;
        const daftarLampiranDiminta = [
          komp.lkpd
            ? "- **LAMPIRAN 1: LEMBAR KERJA PESERTA DIDIK (LKPD) LENGKAP PER PERTEMUAN** — Susun LKPD terpisah untuk setiap pertemuan (LKPD 1, LKPD 2, dst. sesuai jumlah pertemuan). Setiap LKPD wajib memuat: (A) Judul aktivitas menarik, kolom Nama Kelompok/Anggota/Kelas, dan Petunjuk Kerja jelas; (B) Peta konsep / isian pemantik tahap *Memahami*; (C) Tabel kerja analisis/permainan/proyek tahap *Mengaplikasikan* dengan 5–6 baris kasus/benda/fenomena nyata yang sudah terisi item soal siap dikerjakan siswa (bukan titik-titik kosong belaka); dan (D) Lembar refleksi diri (*Merefleksikan*) + jurnal pembiasaan 7 hari di rumah dengan kolom paraf orang tua."
            : null,
          komp.rubrikPenilaian || komp.lembarObservasi
            ? "- **LAMPIRAN 2: RUBRIK PENILAIAN & LEMBAR OBSERVASI DEEP LEARNING** — (A) Tabel Rubrik Unjuk Kerja skala 4 (4 = Mahir/Sangat Baik, 3 = Cakap/Baik, 2 = Layak/Cukup, 1 = Baru Berkembang/Perlu Bimbingan) dengan 4 aspek penilaian spesifik sesuai materi, deskriptor perilaku konkret di setiap sel, rumus skor akhir, dan batas ketuntasan; serta (B) Tabel Lembar Observasi Prinsip Pembelajaran Mendalam (*Berkesadaran*, *Bermakna*, *Menggembirakan*) skala 1–4."
            : null,
          komp.instrumenAsesmen
            ? "- **LAMPIRAN 3: INSTRUMEN ASESMEN SUMATIF HOTS SIAP UJI** — Susun soal evaluasi utuh (bukan kerangka soal!) terdiri dari: Bagian A (5 soal Pilihan Ganda opsi a, b, c, d berbasis studi kasus nyata), Bagian B (3 soal Isian Singkat), dan Bagian C (2 soal Uraian HOTS), diikuti **Kunci Jawaban Lengkap**, **Pembahasan Singkat**, dan **Pedoman Penskoran & Rumus Nilai Akhir**."
            : null,
          komp.ringkasanMateri || komp.glosariumDaftarPustaka
            ? "- **LAMPIRAN 4: BAHAN BACAAN GURU DAN PESERTA DIDIK SERTA GLOSARIUM** — (1) Dalil/Teks Rujukan Utama (jika mapel agama wajib menulis teks ayat/hadis Arab lengkap berharakat beserta terjemahannya; jika mapel umum tulis konsep/dalil/teori/regulasi kunci beserta penjelasannya), (2) Ringkasan Materi mendalam dan terstruktur per sub-topik, (3) Glosarium istilah penting, serta (4) Daftar Pustaka & Sumber Belajar."
            : null,
        ]
          .filter(Boolean)
          .join("\n");

        prompt = `Anda adalah master teacher dan perancang utama Kurikulum Pembelajaran Mendalam (Deep Learning) Kemendikdasmen. Susun **RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR** yang SANGAT MENDALAM, KONKRET, OPERASIONAL, KREATIF, dan RAPI TERTATA.
DILARANG KERAS menulis kalimat normatif/umum yang dangkal seperti "Guru menjelaskan materi" atau "Siswa berdiskusi dalam kelompok" tanpa merinci APA materinya, APA nama permainannya, APA isi kartu/kasusnya secara nyata, dan BAGAIMANA langkah pelaksanaannya secara detail!

${baseContext}
${deepLearningCoreFramework}
${konteksTpSebelumnya ? `KONTEKS ANALISIS TP DARI TAHAP 1:
${konteksTpSebelumnya}
` : ""}
${konteksAtpSebelumnya ? `KONTEKS ALUR MATERI & JP DARI ATP:
${konteksAtpSebelumnya}
` : ""}
${konteksKktpSebelumnya ? `INDIKATOR & KRITERIA KETERCAPAIAN DARI KKTP:
${konteksKktpSebelumnya}
` : ""}
SPESIFIKASI MODUL AJAR / RPM:
- Tujuan Pembelajaran (TP) Fokus: **${targetTp}**
- Model Pembelajaran Pilihan Guru: **${identitas.modelPembelajaran}**
- Jumlah Pertemuan dalam RPM Ini: **${identitas.jumlahPertemuanRpm}** (WAJIB dijabarkan secara utuh dan rinci untuk SEMUA pertemuan dari Pertemuan 1 hingga selesai, jangan diringkas atau digabung!)
- Dimensi Profil Lulusan yang Dikuatkan: **${dimensiTerpilih}**

STRUKTUR WAJIB RENCANA PEMBELAJARAN MENDALAM (RPM) (GUNAKAN TABEL TERPISAH PER BAGIAN AGAR RAPI & TIDAK BERANTAKAN):

1. **HEADER DOKUMEN (<h2>RENCANA PEMBELAJARAN MENDALAM (RPM)</h2>)**:
   Tabel identitas 2 kolom yang rapi: Nama Penyusun (${identitas.namaGuru || "………………………………, S.Pd."}), Satuan Pendidikan (${identitas.namaSekolah || "………………………………"}), Mata Pelajaran (${identitas.mataPelajaran || "-"}), Fase / Kelas / Semester (${identitas.fase} / ${identitas.kelas} / ${identitas.semester}), Materi Pokok, dan Alokasi Waktu (${identitas.alokasiWaktu} / ${identitas.jumlahPertemuanRpm}).

2. **BAGIAN I. IDENTIFIKASI (<h3>I. IDENTIFIKASI</h3> — Tabel 2 Kolom: Komponen | Uraian Mendalam)**:
   - **Identifikasi Murid**: Jabarkan usia psikologis peserta didik pada fase tersebut, kesiapan belajar awal, kebiasaan nyata siswa sehari-hari terkait topik ini, keberagaman gaya belajar (visual, auditori, kinestetik), kebutuhan pendampingan khusus, serta strategi asesmen diagnostik awal.
   - **Karakteristik Materi Pelajaran**: Jenis pengetahuan (faktual, konseptual, prosedural, metakognitif), relevansi dengan kehidupan nyata siswa, tingkat kesulitan, serta integrasi nilai karakter (Olah Pikir, Olah Hati, Olah Rasa, Olah Raga).
   - **Dimensi Profil Lulusan**: Tuliskan setiap dimensi terpilih (**${dimensiTerpilih}**) beserta deskripsi nyata bagaimana sikap tersebut dilatih pada topik ini.
   - **Tujuan Pembelajaran & Indikator per Pertemuan**: Tuliskan **Tujuan Pembelajaran (TP) Utama**, lalu pecah menjadi **Tujuan & Indikator Operasional per Pertemuan** (mengandung ABCD) untuk setiap pertemuan dari **${identitas.jumlahPertemuanRpm}**.

3. **BAGIAN II. DESAIN PEMBELAJARAN (<h3>II. DESAIN PEMBELAJARAN</h3> — Tabel 2 Kolom: Kerangka | Rancangan Operasional)**:
   - **Praktik Pedagogik**: Model pembelajaran (**${identitas.modelPembelajaran}**), metode interaktif spesifik (nama permainan edukatif, pembelajaran stasiun, detektif kasus, simulasi/roleplay), **Pembelajaran Berdiferensiasi** (diferensiasi konten, proses, dan produk), serta **Integrasi 3 Prinsip Pembelajaran Mendalam** (*Berkesadaran*, *Bermakna*, *Menggembirakan*).
   - **Kemitraan Pembelajaran**: Kolaborasi guru lintas mapel, peran orang tua/wali di rumah, serta pihak sekolah/komunitas terkait.
   - **Lingkungan Pembelajaran**: Pengaturan ruang kelas/sudut belajar kontekstual, pemanfaatan lingkungan sekitar sekolah, dan budaya kelas yang aman serta suportif.
   - **Pemanfaatan Digital**: Pemanfaatan proyektor/video/kuis interaktif beserta **alternatif konkret tanpa perangkat digital** (kartu bergambar, benda nyata, poster cetak).

4. **BAGIAN III. PENGALAMAN BELAJAR (<h3>III. PENGALAMAN BELAJAR (Berkesadaran, Bermakna, Menggembirakan)</h3>)**:
   Buat sub-judul <h4>Pertemuan ke-1</h4>, <h4>Pertemuan ke-2</h4>, dst. untuk **SEMUA PERTEMUAN** dalam **${identitas.jumlahPertemuanRpm}**. Untuk setiap pertemuan, buat tabel 3 kolom (**Tahap & Alokasi Waktu | Langkah-Langkah Pembelajaran Mendalam (Aktivitas Guru & Murid) | Prinsip Deep Learning & Keterangan**) yang memuat:
   - **1. Pendahuluan**: Salam, doa, aktivitas kesadaran diri (*mindful check-in* / latihan napas / fokus) yang relevan dengan materi **[Berkesadaran]**, pertanyaan pemantik kontekstual dari masalah sehari-hari **[Bermakna]**, asesmen awal singkat, dan penyampaian tujuan serta tantangan belajar **[Menggembirakan]**.
   - **2. Kegiatan Inti** (Wajib mengikuti siklus 3 Pengalaman Belajar Deep Learning dan sintaks **${identitas.modelPembelajaran}**):
     * **Tahap A — MEMAHAMI**: Eksplorasi konsep konkret, tanya jawab kritis (tuliskan contoh pertanyaan pemantik HOTS-nya), pembacaan teks/dalil/sumber belajar (sebutkan rinciannya), dan pengisian peta konsep di LKPD.
     * **Tahap B — MENGAPLIKASIKAN**: Aktivitas kelompok interaktif yang seru dan terstruktur (sebutkan nama permainannya, isi kartu/stasiunnya secara spesifik, aturan mainnya, pembagian peran anggota kelompok, hingga presentasi/gallery walk dan umpan balik) **[Menggembirakan]** **[Bermakna]**.
     * **Tahap C — MEREFLEKSIKAN**: Penulisan refleksi diri (berikan 3 contoh pertanyaan/kalimat rumpang refleksinya), berbagi pengalaman belajar antar-murid, dan penguatan makna/nilai oleh guru **[Berkesadaran]**.
   - **3. Penutup**: Kesimpulan bersama murid, kuis formatif kilat (tuliskan contoh 3 soal beserta jawabannya), tugas observasi/pembiasaan di rumah bersama orang tua, doa penutup, dan salam.

5. **BAGIAN IV. ASESMEN PEMBELAJARAN (<h3>IV. ASESMEN PEMBELAJARAN</h3>)**:
   Buat tabel 4 kolom (**Jenis Asesmen | Teknik & Instrumen | Kriteria Ketercapaian | Tindak Lanjut (Remedial & Pengayaan)**) yang mencakup Asesmen Awal (Diagnostik), Asesmen Proses (Formatif LKPD & Observasi), dan Asesmen Akhir (Sumatif Tes & Unjuk Kerja).

6. **LAMPIRAN LENGKAP (<h3>LAMPIRAN PERANGKAT PEMBELAJARAN</h3> — SESUAI CEKLIS GURU)**:
${daftarLampiranDiminta}

7. **LEMBAR PENGESAHAN**:
   Tabel 2 kolom tanda tangan Kepala Sekolah (${identitas.namaSekolah || "Nama Sekolah"}) dan Guru Mata Pelajaran (${identitas.namaGuru || "Nama Guru"}).
${kerangkaRpm?.text ? `
PENTING — SINKRONKAN JUGA DENGAN KERANGKA TAMBAHAN DARI SEKOLAH BERIKUT:
${kerangkaRpm.text}` : ""}`;
      }

      if (isRevision && feedbackPrompt.trim()) {
        prompt += `\n\nINSTRUKSI REVISI DARI GURU TERHADAP DRAF SEBELUMNYA:\nDraf sebelumnya:\n${docs[tabType]}\n\nPermintaan perbaikan guru: "${feedbackPrompt.trim()}"\nPerbarui dokumen di atas sesuai permintaan guru dengan tetap mempertahankan format HTML yang rapi.`;
      }

      const resultHtml = await callGeminiAI(prompt);
      let updatedTpList = tpList;
      if (tabType === "tp") {
        const parsed = extractTpListFromHtml(resultHtml);
        if (parsed.length > 0) updatedTpList = parsed;
      }

      const updated = {
        ...workingProject,
        tpList: updatedTpList,
        docs: {
          ...workingProject.docs,
          [tabType]: resultHtml,
        },
      };
      await saveProjectToStorage(updated);
      if (isRevision) setFeedbackPrompt("");
      showToast("success", `Dokumen ${tabType.toUpperCase()} berhasil disusun oleh AI!`);
    } catch (err) {
      showToast("error", err.message || "Terjadi kesalahan saat memproses AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditorBlur = () => {
    if (!editorRef.current || !activeProject) return;
    const html = editorRef.current.innerHTML;
    if (html !== activeProject.docs[activeTab]) {
      const updated = {
        ...activeProject,
        docs: {
          ...activeProject.docs,
          [activeTab]: html,
        },
      };
      saveProjectToStorage(updated);
    }
  };

  const handleDownloadWord = () => {
    const content = activeProject?.docs?.[activeTab] || "";
    if (!content) {
      showToast("error", "Belum ada isi dokumen untuk diunduh.");
      return;
    }
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>${activeTab.toUpperCase()}</title>
    <style>
      body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
      table { border-collapse: collapse; width: 100%; margin: 10px 0; }
      th, td { border: 1px solid #000; padding: 6px 8px; vertical-align: top; }
      th { background-color: #f1f5f9; }
    </style>
    </head><body>`;
    const footer = "</body></html>";
    const blob = new Blob(["\ufeff", header + content + footer], {
      type: "application/msword",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeTab.toUpperCase()}_${(activeProject.identitas.mataPelajaran || "PerangkatAjar").replace(/\s+/g, "_")}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("success", "File Word (.doc) berhasil diunduh!");
  };

  const handleDownloadPdf = () => {
    const content = activeProject?.docs?.[activeTab] || "";
    if (!content) {
      showToast("error", "Belum ada isi dokumen untuk dicetak.");
      return;
    }
    const printWin = window.open("", "_blank");
    if (!printWin) {
      showToast("error", "Popup diblokir browser. Izinkan popup untuk mencetak PDF.");
      return;
    }
    printWin.document.write(`
      <html>
        <head>
          <title>${activeTab.toUpperCase()} - ${activeProject.identitas.mataPelajaran || "Perangkat Ajar"}</title>
          <style>
            body { font-family: 'Times New Roman', serif; font-size: 11.5pt; line-height: 1.45; color: #111; padding: 24px; }
            h2, h3 { color: #0f172a; }
            table { border-collapse: collapse; width: 100%; margin: 12px 0; page-break-inside: auto; }
            tr { page-break-inside: avoid; }
            th, td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; text-align: left; }
            th { background-color: #f1f5f9; }
            @media print { @page { margin: 1.5cm; } }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 350);
  };

  const saveApiSettings = () => {
    localStorage.setItem("gemini_api_key", apiKey.trim());
    localStorage.setItem("gemini_model", geminiModel);
    setShowApiModal(false);
    showToast("success", "Pengaturan Gemini API Key tersimpan.");
  };

  // Palet warna dinamis untuk setiap tab dokumen & kartu proyek
  const TAB_THEMES = {
    tp: {
      badge: "bg-sky-100 text-sky-700 border-sky-200",
      activeTab: "border-sky-500 text-sky-700 bg-gradient-to-t from-sky-50 to-white shadow-xs",
      iconColor: "text-sky-600",
      btnGradient: "from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-600 hover:via-blue-700 hover:to-indigo-700",
      panelBg: "bg-gradient-to-r from-sky-50/70 via-blue-50/40 to-white border-sky-100",
    },
    atp: {
      badge: "bg-violet-100 text-violet-700 border-violet-200",
      activeTab: "border-violet-500 text-violet-700 bg-gradient-to-t from-violet-50 to-white shadow-xs",
      iconColor: "text-violet-600",
      btnGradient: "from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-700 hover:via-purple-700 hover:to-fuchsia-700",
      panelBg: "bg-gradient-to-r from-violet-50/70 via-purple-50/40 to-white border-violet-100",
    },
    kktp: {
      badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
      activeTab: "border-emerald-500 text-emerald-700 bg-gradient-to-t from-emerald-50 to-white shadow-xs",
      iconColor: "text-emerald-600",
      btnGradient: "from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-600 hover:via-teal-700 hover:to-cyan-700",
      panelBg: "bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-white border-emerald-100",
    },
    rpm: {
      badge: "bg-amber-100 text-amber-800 border-amber-200",
      activeTab: "border-amber-500 text-amber-800 bg-gradient-to-t from-amber-50 to-white shadow-xs",
      iconColor: "text-amber-600",
      btnGradient: "from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600",
      panelBg: "bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-rose-50/30 border-amber-200/70",
    },
  };

  const CARD_ACCENTS = [
    {
      bar: "from-sky-400 via-blue-500 to-indigo-500",
      badge: "bg-sky-100 text-sky-700 border-sky-200",
      ring: "hover:border-sky-400 hover:shadow-sky-100/80",
    },
    {
      bar: "from-violet-500 via-purple-500 to-fuchsia-500",
      badge: "bg-violet-100 text-violet-700 border-violet-200",
      ring: "hover:border-violet-400 hover:shadow-violet-100/80",
    },
    {
      bar: "from-emerald-400 via-teal-500 to-cyan-500",
      badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
      ring: "hover:border-emerald-400 hover:shadow-emerald-100/80",
    },
    {
      bar: "from-amber-400 via-orange-500 to-rose-500",
      badge: "bg-amber-100 text-amber-800 border-amber-200",
      ring: "hover:border-amber-400 hover:shadow-amber-100/80",
    },
  ];

  const currentTheme = TAB_THEMES[activeTab] || TAB_THEMES.tp;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-lg border border-indigo-100 text-indigo-600 font-semibold">
          <RefreshCw className="w-5 h-5 animate-spin text-fuchsia-500" />
          Memuat SiPerangkat AI...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-fuchsia-50 to-amber-100 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Dekorasi lingkaran warna-warni latar belakang */}
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-sky-300/30 blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-fuchsia-300/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-amber-300/30 blur-3xl pointer-events-none" />

        <div className="max-w-lg w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white p-8 relative z-10">
          <div className="h-2 w-full rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-amber-400 mb-6" />

          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Kurikulum Merdeka & Deep Learning
              </span>
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-600 bg-clip-text text-transparent mt-1">
                SiPerangkat AI
              </h1>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Asisten cerdas dan penuh warna untuk menyusun <strong>TP, ATP, KKTP, dan Modul Ajar / RPM</strong> siap cetak dalam hitungan detik.
          </p>

          {/* Pills Fitur Berwarna */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              1. Pemetaan TP & KKO
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
              2. Alur TP (ATP)
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              3. Rubrik KKTP
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              4. RPM & LKPD Lengkap
            </span>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:from-indigo-700 hover:via-violet-700 hover:to-fuchsia-700 text-white font-bold py-3.5 px-4 rounded-2xl transition shadow-lg shadow-indigo-200 cursor-pointer"
            >
              <UserCheck className="w-5 h-5" />
              Masuk dengan Akun Google (Gmail)
            </button>

            <button
              onClick={handleEnterDemoMode}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-slate-100 to-indigo-50/70 hover:from-slate-200 hover:to-indigo-100 text-slate-700 font-semibold py-2.5 px-4 rounded-2xl transition text-sm border border-slate-200 cursor-pointer"
            >
              Masuk Mode Lokal (Tanpa Login Cloud)
            </button>
          </div>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
              {authError}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-[11px] text-slate-500">
            <div className="bg-sky-50/60 rounded-xl p-2">
              <strong className="text-sky-700 block">Privat</strong>
              Simpan per Akun
            </div>
            <div className="bg-emerald-50/60 rounded-xl p-2">
              <strong className="text-emerald-700 block">Fleksibel</strong>
              Upload Format Sekolah
            </div>
            <div className="bg-amber-50/60 rounded-xl p-2">
              <strong className="text-amber-700 block">Siap Cetak</strong>
              Ekspor Word & PDF
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/30 to-amber-50/20 text-slate-800">
      {/* Header Berwarna dengan Garis Pelangi Atas */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-violet-500 via-fuchsia-500 to-amber-400" />
        <div className="px-4 lg:px-6 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView("dashboard")}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white flex items-center justify-center shadow-md shadow-indigo-200 group-hover:scale-105 transition">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-600 bg-clip-text text-transparent text-base block leading-tight">
                  SiPerangkat AI
                </span>
                <span className="text-[11px] font-medium text-slate-500">Guru Pintar Workspace</span>
              </div>
            </button>

            {view === "editor" && activeProject && (
              <div className="hidden md:flex items-center gap-2 ml-4 pl-4 border-l border-slate-200">
                <button
                  onClick={() => setView("dashboard")}
                  className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold transition cursor-pointer"
                >
                  ← Proyek Saya
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={activeProject.title}
                  onChange={(e) => saveProjectToStorage({ ...activeProject, title: e.target.value })}
                  className="text-sm font-bold text-slate-800 bg-transparent border-b-2 border-transparent hover:border-indigo-300 focus:border-violet-500 focus:outline-none px-1"
                />
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium ml-1">
                  {isSaving ? "Menyimpan..." : "✓ Tersimpan"}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowApiModal(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition shadow-2xs cursor-pointer ${
                apiKey
                  ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 border-emerald-300 hover:from-emerald-100 hover:to-teal-100"
                  : "bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border-amber-300 hover:from-amber-100 hover:to-orange-100 animate-pulse"
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              {apiKey ? "API Key Aktif" : "Atur API Key"}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {(user.displayName || "G").charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-800">{user.displayName || "Guru"}</div>
                <div className="text-[10px] text-slate-400">{user.email}</div>
              </div>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {statusMsg.text && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-sm font-semibold ${
              statusMsg.type === "error"
                ? "bg-gradient-to-r from-rose-50 to-red-50 text-rose-800 border-rose-300"
                : "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 border-emerald-300"
            }`}
          >
            {statusMsg.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        </div>
      )}

      {view === "dashboard" && (
        <main className="max-w-5xl w-full mx-auto p-6 flex-1 space-y-6">
          {/* Hero Banner Warna-warni di Dashboard */}
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 sm:p-8 text-white shadow-xl shadow-indigo-200/70 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
            <div className="absolute right-24 bottom-0 w-40 h-40 bg-amber-300/20 rounded-full translate-y-1/2 pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-amber-200 mb-2">
                  Selamat Datang, {user.displayName || "Bapak/Ibu Guru"}!
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Ruang Kerja Perangkat Ajar
                </h1>
                <p className="text-sm text-indigo-100 mt-1 max-w-xl">
                  Susun TP, ATP, KKTP, dan Modul Ajar Pembelajaran Mendalam (RPM) dengan tampilan rapi dan siap cetak.
                </p>
              </div>

              <button
                onClick={handleCreateNewProject}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold px-5 py-3.5 rounded-2xl shadow-lg transition transform hover:-translate-y-0.5 text-sm shrink-0 cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                Buat Perangkat Ajar Baru
              </button>
            </div>

            {/* Ringkasan Statistik Cepat */}
            <div className="relative z-10 grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/15 text-xs">
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-4 py-2.5">
                <span className="text-indigo-100 block">Total Proyek</span>
                <strong className="text-lg font-extrabold text-white">{projects.length} Perangkat</strong>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-4 py-2.5">
                <span className="text-indigo-100 block">Dokumen RPM Siap</span>
                <strong className="text-lg font-extrabold text-amber-200">
                  {projects.filter((p) => p.docs?.rpm).length} Modul
                </strong>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-4 py-2.5">
                <span className="text-indigo-100 block">Status Mesin AI</span>
                <strong className="text-lg font-extrabold text-emerald-200">
                  {apiKey ? "Siap Kilat ⚡" : "Perlu API Key"}
                </strong>
              </div>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-indigo-200 rounded-3xl p-12 text-center shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-100 via-violet-100 to-amber-100 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                <FolderOpen className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-800 text-base">Belum Ada Perangkat Ajar</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
                Mulai susun perangkat ajar pertama Anda hanya dengan memasukkan CP dan identitas kelas.
              </p>
              <button
                onClick={handleCreateNewProject}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Mulai Sekarang
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((proj, index) => {
                const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
                const docBadges = [
                  { label: "TP", done: Boolean(proj.docs?.tp), cls: "bg-sky-100 text-sky-700" },
                  { label: "ATP", done: Boolean(proj.docs?.atp), cls: "bg-violet-100 text-violet-700" },
                  { label: "KKTP", done: Boolean(proj.docs?.kktp), cls: "bg-emerald-100 text-emerald-700" },
                  { label: "RPM", done: Boolean(proj.docs?.rpm), cls: "bg-amber-100 text-amber-800" },
                ];
                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      setActiveProject(proj);
                      setView("editor");
                    }}
                    className={`bg-white border border-slate-200 ${accent.ring} rounded-2xl overflow-hidden cursor-pointer transition shadow-sm hover:shadow-lg group flex flex-col justify-between`}
                  >
                    <div>
                      <div className={`h-2 w-full bg-gradient-to-r ${accent.bar}`} />
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${accent.badge}`}>
                            {proj.identitas?.fase || "Fase"} • {proj.identitas?.kelas || "Kelas"}
                          </span>
                          <button
                            onClick={(e) => handleDeleteProject(proj.id, e)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h3 className="font-extrabold text-slate-900 mt-3 line-clamp-1 text-base">
                          {proj.title || "Perangkat Ajar Tanpa Judul"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {proj.identitas?.mataPelajaran || "Mata pelajaran belum diisi"} •{" "}
                          {proj.identitas?.semester || ""}
                        </p>

                        {/* Indikator Kelengkapan 4 Dokumen */}
                        <div className="flex items-center gap-1.5 mt-3.5">
                          {docBadges.map((b) => (
                            <span
                              key={b.label}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                b.done ? b.cls : "bg-slate-100 text-slate-400"
                              }`}
                            >
                              {b.done ? "✓ " : ""}
                              {b.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        Diubah:{" "}
                        {proj.updatedAt
                          ? new Date(proj.updatedAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}
                      </span>
                      <span className="text-indigo-600 font-bold group-hover:translate-x-1 transition">
                        Buka Editor →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {view === "editor" && activeProject && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          <aside className="w-full lg:w-[390px] xl:w-[420px] bg-white border-r border-slate-200 overflow-y-auto p-5 space-y-5 shrink-0">
            <div className="bg-gradient-to-r from-indigo-50 via-violet-50 to-sky-50 p-3.5 rounded-2xl border border-indigo-100">
              <h2 className="text-sm font-extrabold text-indigo-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <Sliders className="w-3.5 h-3.5" />
                </span>
                1. Identitas & Pemetaan Kurikulum
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Isi data dasar di bawah ini sebagai acuan otomatis AI.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  type="text"
                  placeholder="Contoh: SDN 1 Merdeka"
                  value={activeProject.identitas.namaSekolah}
                  onChange={(e) => updateIdentitas("namaSekolah", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Guru</label>
                <input
                  type="text"
                  placeholder="Nama lengkap & gelar"
                  value={activeProject.identitas.namaGuru}
                  onChange={(e) => updateIdentitas("namaGuru", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fase</label>
                <select
                  value={activeProject.identitas.fase}
                  onChange={(e) => updateIdentitas("fase", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-2.5 py-2 bg-white focus:border-indigo-500"
                >
                  <option>Fase Fondasi (PAUD)</option>
                  <option>Fase A (Kelas 1–2)</option>
                  <option>Fase B (Kelas 3–4)</option>
                  <option>Fase C (Kelas 5–6)</option>
                  <option>Fase D (Kelas 7–9)</option>
                  <option>Fase E (Kelas 10)</option>
                  <option>Fase F (Kelas 11–12)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kelas Target</label>
                <input
                  type="text"
                  placeholder="Contoh: Kelas 4"
                  value={activeProject.identitas.kelas}
                  onChange={(e) => updateIdentitas("kelas", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Semester</label>
                <select
                  value={activeProject.identitas.semester}
                  onChange={(e) => updateIdentitas("semester", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-2.5 py-2 bg-white focus:border-indigo-500"
                >
                  <option>Semester 1 (Ganjil)</option>
                  <option>Semester 2 (Genap)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alokasi Waktu</label>
                <input
                  type="text"
                  placeholder="Contoh: 36 JP / Semester"
                  value={activeProject.identitas.alokasiWaktu}
                  onChange={(e) => updateIdentitas("alokasiWaktu", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 focus:border-indigo-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Mata Pelajaran</label>
                <input
                  type="text"
                  placeholder="Contoh: Bahasa Inggris / IPAS / Matematika"
                  value={activeProject.identitas.mataPelajaran}
                  onChange={(e) => updateIdentitas("mataPelajaran", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="bg-sky-50/60 p-3.5 rounded-2xl border border-sky-200/80">
              <label className="block text-xs font-extrabold text-sky-900 mb-1">
                Capaian Pembelajaran (CP)
              </label>
              <textarea
                rows={4}
                placeholder="Tempelkan (paste) teks Capaian Pembelajaran dari regulasi terbaru di sini..."
                value={activeProject.identitas.cp}
                onChange={(e) => updateIdentitas("cp", e.target.value)}
                className="w-full text-xs bg-white border border-sky-200 rounded-xl p-3 focus:outline-none focus:border-sky-500 leading-relaxed"
              />
            </div>

            <div className="bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-200/80 space-y-2.5">
              <div className="text-xs font-extrabold text-emerald-900">
                Fokus Ruang Lingkup Materi (Hingga 4 Topik)
              </div>
              <p className="text-[11px] text-emerald-700/80">
                Pisahkan pokok bahasan semester ini agar TP terarah dan tidak tumpang tindih.
              </p>
              {[1, 2, 3, 4].map((num) => (
                <input
                  key={num}
                  type="text"
                  placeholder={`Materi / Topik ${num}${num === 1 ? " (Utama)" : " (Opsional)"}`}
                  value={activeProject.identitas[`ruangLingkup${num}`] || ""}
                  onChange={(e) => updateIdentitas(`ruangLingkup${num}`, e.target.value)}
                  className="w-full text-xs bg-white border border-emerald-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-emerald-500"
                />
              ))}
            </div>

            <div className="space-y-3 bg-amber-50/50 p-3.5 rounded-2xl border border-amber-200/80">
              <div>
                <label className="block text-xs font-extrabold text-amber-900 mb-1">
                  Filter TP Kelas/Semester Sebelumnya (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Tempel TP yang sudah diajarkan di kelas/semester sebelumnya agar tidak diulang AI..."
                  value={activeProject.identitas.tpSebelumnya}
                  onChange={(e) => updateIdentitas("tpSebelumnya", e.target.value)}
                  className="w-full text-xs bg-white border border-amber-200 rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-amber-900 mb-1">
                    Jumlah TP Diinginkan
                  </label>
                  <select
                    value={activeProject.identitas.jumlahTp}
                    onChange={(e) => updateIdentitas("jumlahTp", e.target.value)}
                    className="w-full text-xs border border-amber-200 rounded-xl px-2.5 py-2 bg-white"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={String(n)}>
                        {n} Butir TP
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-900 mb-1">
                    Tingkat KKO (TP)
                  </label>
                  <select
                    value={activeProject.identitas.tingkatKko}
                    onChange={(e) => updateIdentitas("tingkatKko", e.target.value)}
                    className="w-full text-xs border border-amber-200 rounded-xl px-2.5 py-2 bg-white"
                  >
                    {TINGKAT_KKO_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="border-2 border-dashed border-violet-200 bg-gradient-to-br from-violet-50/60 to-fuchsia-50/40 rounded-2xl p-3.5 space-y-2.5">
              <div>
                <div className="text-xs font-extrabold text-violet-950">
                  Kerangka Baku Sekolah (Terpisah per Dokumen)
                </div>
                <p className="text-[11px] text-slate-500">
                  Opsional. Unggah contoh/format `.docx` atau `.pdf` sesuai jenis dokumen.
                </p>
              </div>

              {[
                { key: "kerangkaTp", label: "1. Kerangka Baku TP", btnCls: "bg-sky-50 hover:bg-sky-100 text-sky-700" },
                { key: "kerangkaAtp", label: "2. Kerangka Baku ATP", btnCls: "bg-violet-50 hover:bg-violet-100 text-violet-700" },
                { key: "kerangkaKktp", label: "3. Kerangka Baku KKTP", btnCls: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700" },
              ].map((item) => (
                <div key={item.key} className="bg-white p-2.5 rounded-xl border border-violet-100 shadow-2xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-700">{item.label}</span>
                    {activeProject[item.key]?.name && (
                      <button
                        type="button"
                        onClick={() =>
                          saveProjectToStorage({
                            ...activeProject,
                            [item.key]: { name: "", text: "" },
                          })
                        }
                        className="text-[10px] font-semibold text-rose-500 hover:underline cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <label className={`flex items-center justify-center gap-1.5 ${item.btnCls} text-[11px] font-semibold py-1.5 px-2.5 rounded-lg cursor-pointer transition truncate`}>
                    <Upload className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {activeProject[item.key]?.name || `Upload ${item.label}`}
                    </span>
                    <input
                      type="file"
                      accept=".doc,.docx,.pdf,.txt"
                      onChange={(e) => handleFileUpload(e, item.key)}
                      className="hidden"
                    />
                  </label>
                </div>
              ))}
            </div>
          </aside>

          <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-slate-100/70 to-indigo-50/30">
            {/* Tab Navigasi Warna-Warni per Dokumen */}
            <div className="bg-white border-b border-slate-200 px-4 pt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: "tp", label: "1. Tujuan Pembelajaran (TP)", icon: FileText },
                  { id: "atp", label: "2. Alur TP (ATP)", icon: Layers },
                  { id: "kktp", label: "3. KKTP", icon: CheckSquare },
                  { id: "rpm", label: "4. Modul Ajar / RPM", icon: BookOpen },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const theme = TAB_THEMES[tab.id];
                  const hasDoc = Boolean(activeProject.docs?.[tab.id]);
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        const pendingLines = parseManualTpLines(activeProject.customTpInput);
                        if (tab.id !== "tp" && pendingLines.length > 0 && activeProject.tpList.length === 0) {
                          handleApplyCustomTp();
                        }
                        setActiveTab(tab.id);
                      }}
                      className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition whitespace-nowrap cursor-pointer ${
                        active
                          ? theme.activeTab
                          : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? theme.iconColor : "text-slate-400"}`} />
                      {tab.label}
                      {hasDoc && (
                        <span className={`w-2 h-2 rounded-full ${active ? "bg-emerald-500" : "bg-slate-300"}`} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pb-2">
                <button
                  onClick={handleDownloadWord}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Word (.doc)
                </button>
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak / PDF
                </button>
              </div>
            </div>

            <div className={`${currentTheme.panelBg} border-b px-5 py-3.5 space-y-3`}>
              {activeTab === "tp" && (
                <details className="bg-white/90 border border-sky-200 rounded-2xl p-3 shadow-2xs">
                  <summary className="text-xs font-bold text-sky-900 cursor-pointer flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                    Input TP Mandiri (Opsional — Jika Anda Sudah Membuat TP Sendiri)
                  </summary>
                  <div className="mt-2.5 space-y-2">
                    <textarea
                      rows={3}
                      placeholder="Tuliskan atau tempel daftar TP buatan Anda sendiri di sini (satu baris untuk satu TP)..."
                      value={activeProject.customTpInput || ""}
                      onChange={(e) =>
                        setActiveProject((prev) => ({ ...prev, customTpInput: e.target.value }))
                      }
                      onBlur={() => saveProjectToStorage(activeProject)}
                      className="w-full text-xs border border-sky-200 rounded-xl p-2.5 bg-white"
                    />
                    <button
                      onClick={handleApplyCustomTp}
                      className="px-3.5 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs rounded-xl transition cursor-pointer"
                    >
                      Gunakan TP Mandiri Ini untuk ATP, KKTP & RPM
                    </button>
                  </div>
                </details>
              )}

              {activeTab === "kktp" && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold text-emerald-900">Pendekatan KKTP:</span>
                    {[
                      {
                        mode: "Rubrik Penilaian",
                        desc: "Tabel 4 tingkat kualitas performa (Baru Berkembang, Layak, Cakap, Mahir) per aspek penilaian.",
                      },
                      {
                        mode: "Deskripsi Kriteria",
                        desc: "Daftar indikator kualitas hasil belajar berstatus Memadai / Tidak Memadai (tanpa angka/level).",
                      },
                      {
                        mode: "Interval Nilai",
                        desc: "Skala rentang skor kuantitatif (0–40%, 41–65%, 66–85%, 86–100%) beserta bobot indikator & tindak lanjut.",
                      },
                    ].map((item) => (
                      <button
                        key={item.mode}
                        onClick={() => updateIdentitas("pendekatanKktp", item.mode)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          activeProject.identitas.pendekatanKktp === item.mode
                            ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-600 shadow-xs"
                            : "bg-white text-slate-600 border-emerald-200 hover:bg-emerald-50"
                        }`}
                      >
                        {item.mode}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-emerald-800 bg-white/80 px-3 py-1.5 rounded-xl border border-emerald-200/80">
                    <strong>Format aktif:</strong>{" "}
                    {activeProject.identitas.pendekatanKktp === "Deskripsi Kriteria"
                      ? "Tabel Kriteria Ketuntasan (Memadai / Tidak Memadai) + kesimpulan jumlah kriteria minimal per TP."
                      : activeProject.identitas.pendekatanKktp === "Interval Nilai"
                      ? "Tabel Skala Interval Nilai (0–40%, 41–65%, 66–85%, 86–100%) + bobot skor setiap indikator soal per TP."
                      : "Tabel Rubrik 4 Tingkat (Baru Berkembang, Layak, Cakap, Mahir) dengan deskriptor perilaku konkret per aspek."}
                  </p>
                </div>
              )}

              {activeTab === "rpm" && (
                <div className="space-y-3 bg-white/90 p-4 rounded-2xl border border-amber-200 shadow-2xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold text-amber-950 mb-1">
                        Pilih TP Target RPM ({activeProject.tpList.length} TP tersedia)
                      </label>
                      <select
                        value={activeProject.selectedTpForRpm || 0}
                        onChange={(e) =>
                          saveProjectToStorage({
                            ...activeProject,
                            selectedTpForRpm: Number(e.target.value),
                          })
                        }
                        className="w-full text-xs border border-amber-200 rounded-xl px-2.5 py-2 bg-white"
                      >
                        {activeProject.tpList.length > 0 ? (
                          activeProject.tpList.map((tp, idx) => (
                            <option key={idx} value={idx}>
                              TP.{idx + 1}: {tp.slice(0, 65)}...
                            </option>
                          ))
                        ) : (
                          <option value={0}>Belum ada daftar TP (susun TP dulu)</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-amber-950 mb-1">
                        Model Pembelajaran
                      </label>
                      <select
                        value={activeProject.identitas.modelPembelajaran}
                        onChange={(e) => updateIdentitas("modelPembelajaran", e.target.value)}
                        className="w-full text-xs border border-amber-200 rounded-xl px-2.5 py-2 bg-white"
                      >
                        {MODEL_PEMBELAJARAN_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-amber-950 mb-1">
                        Jumlah Pertemuan per RPM
                      </label>
                      <select
                        value={activeProject.identitas.jumlahPertemuanRpm}
                        onChange={(e) => updateIdentitas("jumlahPertemuanRpm", e.target.value)}
                        className="w-full text-xs border border-amber-200 rounded-xl px-2.5 py-2 bg-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                          <option key={n} value={`${n} Pertemuan`}>
                            {n} Pertemuan
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-extrabold text-amber-950 mb-1.5">
                      8 Dimensi Profil Lulusan (Pengganti Profil Lulusan):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DIMENSI_PROFIL_LULUSAN.map((dim, idx) => {
                        const checked = (activeProject.identitas.dimensiProfilLulusan || []).includes(dim);
                        const chipGradients = [
                          "from-sky-500 to-blue-600 border-sky-600",
                          "from-violet-500 to-purple-600 border-violet-600",
                          "from-emerald-500 to-teal-600 border-emerald-600",
                          "from-amber-500 to-orange-500 border-amber-600",
                          "from-rose-500 to-pink-600 border-rose-600",
                        ];
                        const activeChip = chipGradients[idx % chipGradients.length];
                        return (
                          <button
                            key={dim}
                            type="button"
                            onClick={() => toggleDimensiProfil(dim)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                              checked
                                ? `bg-gradient-to-r ${activeChip} text-white shadow-2xs`
                                : "bg-white text-slate-600 border-slate-300 hover:bg-amber-50"
                            }`}
                          >
                            {checked ? "✓ " : "+ "}
                            {dim}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-extrabold text-amber-950 mb-1.5">
                      Ceklis Komponen & Lampiran Wajib di Dalam RPM:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      {[
                        { key: "ringkasanMateri", label: "Ringkasan Materi" },
                        { key: "lkpd", label: "LKPD Siap Cetak" },
                        { key: "instrumenAsesmen", label: "Instrumen Asesmen" },
                        { key: "rubrikPenilaian", label: "Rubrik Penilaian" },
                        { key: "lembarObservasi", label: "Lembar Observasi" },
                        { key: "pengayaanRemedial", label: "Pengayaan & Remedial" },
                        { key: "glosariumDaftarPustaka", label: "Glosarium & Pustaka" },
                      ].map((item) => {
                        const isChecked =
                          (activeProject.identitas.komponenRpm || KOMPONEN_RPM_DEFAULT)[item.key] ?? true;
                        return (
                          <label
                            key={item.key}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border cursor-pointer transition ${
                              isChecked
                                ? "bg-amber-50/90 border-amber-300 text-amber-950"
                                : "bg-white border-slate-200 text-slate-600"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleKomponenRpm(item.key)}
                              className="accent-amber-600"
                            />
                            <span className="font-semibold">{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-orange-700 font-bold cursor-pointer hover:underline">
                      <Upload className="w-3.5 h-3.5" />
                      {activeProject.kerangkaRpm?.name
                        ? `Kerangka RPM: ${activeProject.kerangkaRpm.name}`
                        : "Upload Kerangka Baku Khusus Modul Ajar / RPM (Opsional)"}
                      <input
                        type="file"
                        accept=".doc,.docx,.pdf,.txt"
                        onChange={(e) => handleFileUpload(e, "kerangkaRpm")}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  onClick={() => handleGenerateDocument(activeTab, false)}
                  disabled={isGenerating}
                  className={`flex items-center justify-center gap-2 bg-gradient-to-r ${currentTheme.btnGradient} disabled:opacity-60 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs shadow-md transition shrink-0 cursor-pointer`}
                >
                  {isGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {isGenerating ? "AI Sedang Merancang Mendalam (Mohon Tunggu ±30–90 dtk)..." : `Susun ${activeTab.toUpperCase()} Mendalam (Deep Learning)`}
                </button>

                {activeProject.docs[activeTab] && (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Instruksi revisi AI (misal: Tambahkan ice breaking di awal / buat bahasa lebih sederhana)..."
                      value={feedbackPrompt}
                      onChange={(e) => setFeedbackPrompt(e.target.value)}
                      className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 shadow-2xs"
                    />
                    <button
                      onClick={() => handleGenerateDocument(activeTab, true)}
                      disabled={isGenerating || !feedbackPrompt.trim()}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition shrink-0 cursor-pointer"
                    >
                      Revisi AI
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              <div className="max-w-4xl mx-auto bg-white shadow-md border border-slate-200/90 rounded-2xl overflow-hidden min-h-[650px]">
                <div className={`h-1.5 w-full bg-gradient-to-r ${currentTheme.btnGradient}`} />
                <div className="p-6 sm:p-10">
                  {activeProject.docs[activeTab] ? (
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={handleEditorBlur}
                      dangerouslySetInnerHTML={{ __html: activeProject.docs[activeTab] }}
                      className="prose prose-sm max-w-none focus:outline-none leading-relaxed text-slate-800 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-slate-900 [&_h2]:mb-3 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-indigo-900 [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-xs [&_h4]:font-extrabold [&_h4]:text-amber-800 [&_h4]:mt-4 [&_h4]:mb-1.5 [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-slate-400 [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:text-left [&_th]:text-xs [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_td]:text-xs [&_td]:align-top [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                    />
                  ) : (
                    <div className="h-[480px] flex flex-col items-center justify-center text-center text-slate-400">
                      <div className={`w-16 h-16 rounded-2xl ${currentTheme.badge} border flex items-center justify-center mb-4`}>
                        <FileText className="w-8 h-8" />
                      </div>
                      <p className="text-base font-bold text-slate-700">
                        Dokumen {activeTab.toUpperCase()} Belum Disusun
                      </p>
                      <p className="text-xs max-w-md mt-1.5 text-slate-500 leading-relaxed">
                        Lengkapi identitas di panel kiri, lalu klik tombol{" "}
                        <strong className="text-indigo-600">Susun {activeTab.toUpperCase()} dengan AI</strong>{" "}
                        di atas. Setelah muncul, Anda tetap bisa mengetik edit langsung di kertas ini.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      {showApiModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="h-2 w-full bg-gradient-to-r from-sky-400 via-violet-500 to-amber-400" />
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Settings className="w-4 h-4" />
                  </span>
                  Pengaturan Mesin Gemini AI
                </h3>
                <button
                  onClick={() => setShowApiModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Dapatkan gratis di{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 font-semibold underline"
                    >
                      Google AI Studio
                    </a>
                    . Tersimpan lokal di browser Anda.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model AI</label>
                  <select
                    value={geminiModel}
                    onChange={(e) => setGeminiModel(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white"
                  >
                    <option value="auto">Otomatis — Kualitas Maksimal & Stabil (Direkomendasikan)</option>
                    <option value="gemini-3-flash-preview">Gemini 3 Flash (Cerdas & Lengkap)</option>
                    <option value="gemini-flash-latest">Gemini Flash Latest (Sangat Stabil)</option>
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash (Cadangan Stabil)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowApiModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={saveApiSettings}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl shadow-sm cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Simpan Pengaturan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
