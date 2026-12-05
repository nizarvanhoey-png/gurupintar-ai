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

  const generateGeminiContent = async (modelName, cleanKey, promptText, enableThinking = true) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 150000); // Batas tunggu 150 detik untuk dokumen mendalam & lengkap

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${cleanKey}`;
      const generationConfig = {
        temperature: 0.65,
        maxOutputTokens: 32768,
      };
      if (enableThinking && /gemini-(3|2\.5)/i.test(modelName)) {
        generationConfig.thinkingConfig = /gemini-3/i.test(modelName)
          ? { thinkingLevel: "MEDIUM" }
          : { thinkingBudget: 2048 };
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
          ?.map((p) => p.text || "")
          .join("") || "";

      const cleaned = rawText
        .replace(/^```html\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      if (!cleaned) {
        throw new Error("Respons AI kosong, mencoba model cadangan...");
      }

      return cleaned;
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
        if (/gemini-flash-latest/i.test(id)) return 2;
        if (/gemini-2\.5-flash$/i.test(id)) return 3;
        if (/gemini-3\.1-flash-lite/i.test(id)) return 4;
        if (/gemini-2\.5-flash-lite/i.test(id)) return 5;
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

    // Prioritaskan model yang paling cerdas & stabil di jalur gratis agar kualitas ATP, KKTP, dan RPM maksimal
    const qualityChain = Array.from(
      new Set([
        preferred,
        "gemini-3-flash-preview",
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-3.1-flash-lite-preview",
      ])
    ).filter(Boolean);

    let lastError = null;

    for (let i = 0; i < qualityChain.length; i++) {
      const modelToTry = qualityChain[i];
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
        await sleep(600);
      }
    }

    // Pemindaian otomatis model aktif dari akun Google AI Studio pengguna jika daftar utama penuh
    const discovered = await discoverFreeModels(cleanKey);
    for (const dynModel of discovered) {
      if (qualityChain.includes(dynModel)) continue;
      try {
        const dynHtml = await generateGeminiContent(dynModel, cleanKey, promptText);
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

      let prompt = "";

      if (tabType === "tp") {
        const kkoDesc =
          TINGKAT_KKO_OPTIONS.find((k) => k.value === identitas.tingkatKko)?.label || identitas.tingkatKko;
        prompt = `Anda adalah pakar perancang kurikulum nasional dan pengawas sekolah senior di Indonesia. Susun dokumen **TUJUAN PEMBELAJARAN (TP)** yang SANGAT MENDALAM, ANALITIS, OPERASIONAL, dan TERUKUR dalam format HTML bersih (gunakan tag <h2>, <h3>, <p>, <ul>, dan <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-bottom:14px;">) tanpa blok markdown \`\`\`.
${baseContext}
INSTRUKSI KHUSUS PENYUSUNAN TP MENDALAM:
1. **Header & Identitas Dokumen**: Judul tengah "PEMETAAN CAPAIAN PEMBELAJARAN & TUJUAN PEMBELAJARAN (TP)", dilengkapi tabel identitas lengkap (${identitas.namaSekolah || "-"}, ${identitas.namaGuru || "-"}, ${identitas.mataPelajaran || "-"}, ${identitas.fase}/${identitas.kelas}, ${identitas.semester}, ${identitas.alokasiWaktu}).
2. **Tabel A — Analisis Bedah Capaian Pembelajaran (CP)**:
   Sebelum merumuskan TP, buat tabel analisis 3 kolom: **Elemen / Lingkup Materi | Kompetensi Kunci (Kata Kerja) | Konten / Konsep Esensial & Prasyarat** berdasarkan teks CP dan ruang lingkup materi di atas.
3. **Tabel B — Rumusan Tujuan Pembelajaran (TP) Operasional**:
   Pecah hasil analisis menjadi TEPAT **${identitas.jumlahTp} butir Tujuan Pembelajaran (TP)** dengan tingkat kognitif: **${kkoDesc}**.
   Setiap rumusan TP WAJIB memenuhi kaidah **ABCD** (*Audience* = Peserta didik, *Behavior* = KKO spesifik yang dapat diamati/diukur, *Condition* = melalui konteks/aktivitas/media konkret, *Degree* = standar ketepatan/kedalaman).
   Sajikan dalam tabel 6 kolom lengkap:
   - **Kode TP** (TP.1, TP.2, dst.)
   - **Lingkup Materi & Sub-Topik**
   - **Rumusan Tujuan Pembelajaran (Lengkap unsur ABCD)**
   - **Level Kognitif & KKO** (misal: C3 - Menerapkan, C4 - Menganalisis)
   - **Indikator Ketercapaian Awal (Bukti Belajar)** (minimal 2 indikator konkret per TP)
   - **Dimensi Profil Lulusan Terkait**
4. **Lembar Pengesahan**: Kolom tanda tangan Kepala Sekolah dan Guru Mata Pelajaran (${identitas.namaGuru || "Nama Guru"}).
${kerangkaTp?.text ? `5. Ikuti juga struktur/format kerangka baku TP sekolah berikut:
${kerangkaTp.text}` : ""}`;
      } else if (tabType === "atp") {
        const daftarTpTeks =
          tpList.length > 0
            ? tpList.map((t, i) => `TP.${i + 1}: ${t}`).join("\n")
            : konteksTpSebelumnya || "Turunkan dari CP di atas";
        prompt = `Anda adalah pakar perancang kurikulum nasional di Indonesia. Susun dokumen **ALUR TUJUAN PEMBELAJARAN (ATP)** yang MENDALAM, SISTEMATIS, dan SIAP SUPERVISI AKADEMIK dalam format HTML bersih (gunakan tag <h2>, <h3>, <p>, <ul>, dan <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-bottom:14px;">) tanpa blok markdown \`\`\`.
${baseContext}
DAFTAR TUJUAN PEMBELAJARAN (TP) ACUAN:
${daftarTpTeks}
${konteksTpSebelumnya ? `
DETAIL PEMETAAN TP DARI TAHAP SEBELUMNYA:
${konteksTpSebelumnya}
` : ""}

INSTRUKSI KHUSUS PENYUSUNAN ATP MENDALAM:
1. **Header & Rasional Alur**: Judul tengah "ALUR TUJUAN PEMBELAJARAN (ATP)", tabel identitas lengkap, dan paragraf singkat **Rasional Pengurutan Alur** (menjelaskan logika urutan dari konkret ke abstrak / sederhana ke kompleks).
2. **Tabel Utama Alur Tujuan Pembelajaran (ATP) — 7 Kolom Lengkap**:
   Urutkan seluruh TP secara logis untuk ${identitas.kelas} ${identitas.semester}, dengan kolom:
   - **Alur / Kode TP** (Urutan 1, 2, dst. beserta kode TP)
   - **Rumusan Tujuan Pembelajaran (TP)**
   - **Alur Konten / Materi Pokok & Sub-Materi** (jabarkan rincian sub-materi nyata, bukan hanya judul bab)
   - **Konsep Prasyarat & Keterkaitan Lintas Materi**
   - **Strategi / Aktivitas Pembelajaran Inti & Bentuk Asesmen**
   - **Dimensi Profil Lulusan**
   - **Alokasi Waktu (JP)** (distribusikan total ${identitas.alokasiWaktu || "JP"} secara proporsional hingga genap)
3. **Rekapitulasi Distribusi Alokasi Waktu** (Tabel ringkas jumlah JP per TP + JP Asesmen Sumatif / Cadangan) dan **Lembar Pengesahan** (Kepala Sekolah & Guru Mata Pelajaran).
${kerangkaAtp?.text ? `4. Ikuti juga struktur/format kerangka baku ATP sekolah berikut:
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
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka resmi, Pendekatan **Deskripsi Kriteria** menggunakan format daftar kriteria ketuntasan berstatus **Memadai / Tidak Memadai** (tanpa angka interval dan tanpa pembagian 4 level skala):
- Untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Sub-Judul TP** dan **Tabel Deskripsi Kriteria** berisi 3 kolom saja:
  1. **Kriteria / Indikator Ketercapaian (Bukti Kualitas Hasil Belajar yang Konkret & Teramati)** (minimal 4–5 butir kriteria spesifik per TP)
  2. **Memadai (✓)** (beri kotak ceklis `☐` dan catatan bukti minimal yang harus tampak)
  3. **Tidak Memadai (✓)** (beri kotak ceklis `☐` dan catatan kekurangan yang teramati)
- Di bawah setiap tabel TP, tuliskan **Kesimpulan Ketuntasan TP**: misalnya *"Peserta didik dianggap mencapai tujuan pembelajaran jika minimal 4 dari 5 kriteria di atas berstatus MEMADAI. Jika terdapat kriteria yang tidak memadai, dilakukan intervensi/remedial khusus pada kriteria tersebut."*`;
        } else if (identitas.pendekatanKktp === "Interval Nilai") {
          instruksiFormatKktp = `
PENDEKATAN WAJIB: **PENDEKATAN 3 — INTERVAL NILAI (BERBASIS RENTANG SKOR KUANTITATIF & TINDAK LANJUT)**
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka resmi, Pendekatan **Interval Nilai** menggunakan skala kuantitatif terukur untuk setiap TP:
- Pertama, buat **Tabel Acuan Skala Interval Nilai & Tindak Lanjut Pedagogik** (4 kolom: **Rentang Nilai / Interval | Predikat | Deskripsi Umum Capaian | Tindak Lanjut Pembelajaran** untuk rentang `0 – 40%` [Belum Mencapai, Remedial di Seluruh Bagian], `41 – 65%` [Belum Mencapai Ketuntasan, Remedial di Bagian yang Diperlukan], `66 – 85%` [Sudah Mencapai Ketuntasan, Tidak Perlu Remedial], dan `86 – 100%` [Sudah Mencapai Ketuntasan, Perlu Pengayaan / Tantangan Lebih]).
- Kedua, untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Tabel Penjabaran Indikator & Bobot Skor per TP** berisi kolom: **Kode & Rumusan TP | Indikator Soal / Asesmen Terukur (4–5 indikator spesifik) | Bobot Skor Maksimal (Total 100) | Batas Minimal Ketuntasan (KKTP) | Strategi Remedial & Pengayaan Spesifik Materi**.`;
        } else {
          instruksiFormatKktp = `
PENDEKATAN WAJIB: **PENDEKATAN 2 — RUBRIK PENILAIAN (4 TINGKAT KUALITAS PERFORMA)**
Sesuai Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka resmi, Pendekatan **Rubrik Penilaian** memetakan gradasi kualitas performa siswa ke dalam 4 tingkatan deskriptif untuk setiap aspek penilaian:
- Untuk **SETIAP TP** (TP.1, TP.2, dst.), buat **Sub-Judul TP** dan **Tabel Rubrik 4 Tingkat** berisi 5 kolom:
  1. **Aspek / Indikator Penilaian** (3–4 aspek spesifik sesuai materi pada TP tersebut)
  2. **Baru Berkembang / Perlu Bimbingan (Skor 1)** — deskriptor konkret perilaku/hasil kerja siswa yang masih keliru atau butuh bantuan penuh
  3. **Layak / Cukup (Skor 2)** — deskriptor konkret siswa yang mampu mengerjakan sebagian dengan bantuan minimal
  4. **Cakap / Baik (Skor 3)** — deskriptor konkret siswa yang mampu memenuhi seluruh kriteria secara mandiri dan tepat (Batas Tuntas)
  5. **Mahir / Sangat Baik (Skor 4)** — deskriptor konkret siswa yang mampu bernalar kritis, mengaitkan konteks baru, atau membantu teman
- Sertakan rumus konversi skor rubrik dan aturan ketuntasan (misal: *Peserta didik dinyatakan tuntas apabila minimal mencapai tahap Cakap pada seluruh aspek*).`;
        }

        prompt = `Anda adalah pakar asesmen Kurikulum Merdeka (Panduan Pembelajaran dan Asesmen Kemendikdasmen). Susun dokumen **KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)** yang SANGAT MENDALAM, SPESIFIK MATERI (TIDAK GENERIK), dan AKURAT sesuai pendekatan yang dipilih guru dalam format HTML bersih (gunakan tag <h2>, <h3>, <p>, <ul>, dan <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-bottom:14px;">) tanpa blok markdown \`\`\`.
${baseContext}
DAFTAR TUJUAN PEMBELAJARAN (TP) YANG DINILAI:
${daftarTpTeks}
${konteksAtpSebelumnya ? `
KONTEKS ALUR MATERI DARI ATP:
${konteksAtpSebelumnya}
` : ""}

${instruksiFormatKktp}

WAJIB DIPERHATIKAN:
- Jangan pernah menggunakan kalimat rubrik umum yang berulang seperti "Siswa memahami materi dengan baik" — tuliskan **perilaku/produk nyata sesuai topik mata pelajaran** pada setiap sel!
- Sertakan **Lembar Pengesahan** (Kepala Sekolah & Guru Mata Pelajaran) di bagian akhir.
${kerangkaKktp?.text ? `- Sinkronkan juga dengan kerangka baku KKTP sekolah berikut:
${kerangkaKktp.text}` : ""}`;
      } else if (tabType === "rpm") {
        const targetTp =
          tpList[selectedTpForRpm] || tpList[0] || "Tujuan Pembelajaran sesuai CP";
        const dimensiTerpilih =
          (identitas.dimensiProfilLulusan || []).join(", ") ||
          "Penalaran Kritis, Kolaborasi, Komunikasi";
        const komp = identitas.komponenRpm || KOMPONEN_RPM_DEFAULT;
        const daftarLampiranDiminta = [
          komp.lkpd
            ? "- **LAMPIRAN 1: LEMBAR KERJA PESERTA DIDIK (LKPD) LENGKAP PER PERTEMUAN** — Susun LKPD terpisah untuk setiap pertemuan (LKPD 1, LKPD 2, dst. sesuai jumlah pertemuan). Setiap LKPD wajib memuat: (A) Judul aktivitas menarik, kolom Nama Kelompok/Anggota/Kelas, dan Petunjuk Kerja jelas; (B) Peta konsep / isian pemantik; (C) Tabel kerja analisis/permainan dengan 5–6 baris kasus/benda nyata yang sudah terisi item soal/kasus siap dikerjakan siswa (bukan titik-titik kosong belaka); dan (D) Tugas pengamatan/jurnal pembiasaan 7 hari di rumah dengan kolom paraf orang tua."
            : null,
          komp.rubrikPenilaian || komp.lembarObservasi
            ? "- **LAMPIRAN 2: RUBRIK PENILAIAN LENGKAP** — (A) Tabel Rubrik Unjuk Kerja skala 4 (4 = Sangat Baik, 3 = Baik, 2 = Cukup, 1 = Perlu Bimbingan) dengan 4 aspek penilaian spesifik sesuai materi, deskriptor perilaku konkret di setiap sel, rumus skor akhir, dan batas ketuntasan; serta (B) Tabel Rubrik Observasi Sikap selama pembelajaran (Berkesadaran, Bermakna, Menggembirakan) skala 1–3."
            : null,
          komp.instrumenAsesmen
            ? "- **LAMPIRAN 3: INSTRUMEN ASESMEN SUMATIF SIAP UJI** — Susun soal evaluasi utuh (bukan kerangka soal!) terdiri dari: Bagian A (5 soal Pilihan Ganda opsi a, b, c, d berbasis studi kasus nyata), Bagian B (3 soal Isian Singkat), dan Bagian C (2 soal Uraian HOTS), diikuti **Kunci Jawaban Lengkap** dan **Pedoman Penskoran & Rumus Nilai Akhir**."
            : null,
          komp.ringkasanMateri || komp.glosariumDaftarPustaka
            ? "- **LAMPIRAN 4: BAHAN BACAAN GURU DAN PESERTA DIDIK** — (1) Dalil/Teks Rujukan Utama (jika mapel agama wajib menulis teks ayat/hadis Arab lengkap berharakat beserta terjemahannya; jika mapel umum tulis konsep/dalil/teori/regulasi kunci beserta penjelasannya), (2) Ringkasan Materi mendalam dan terstruktur per sub-topik, serta (3) Daftar Sumber Belajar & Media."
            : null,
        ]
          .filter(Boolean)
          .join("\n");

        prompt = `Anda adalah master teacher dan perancang kurikulum terbaik di Indonesia. Susun **RENCANA PEMBELAJARAN MENDALAM (RPM) / MODUL AJAR** yang SANGAT MENDALAM, KONKRET, OPERASIONAL, KREATIF, dan SIAP LANGSUNG DIPRAKTIKKAN DI KELAS.
DILARANG KERAS menulis kalimat normatif/umum yang dangkal seperti "Guru menjelaskan materi" atau "Siswa berdiskusi dalam kelompok" tanpa merinci APA materinya, APA nama permainannya, APA isi kartu/kasusnya secara nyata, dan BAGAIMANA langkah pelaksanaannya secara detail!

Keluarkan hasil dalam format HTML bersih (gunakan tag <h2>, <h3>, <p>, <ul>, <ol>, dan <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; margin-bottom:14px;">) tanpa blok markdown \`\`\`.
${baseContext}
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

STRUKTUR WAJIB RENCANA PEMBELAJARAN MENDALAM (RPM):

1. **HEADER DOKUMEN (Judul Tengah: RENCANA PEMBELAJARAN MENDALAM)**:
   Tabel identitas rapi: Nama Penyusun (${identitas.namaGuru || "………………………………, S.Pd."}), Satuan Pendidikan (${identitas.namaSekolah || "………………………………"}), Mata Pelajaran (${identitas.mataPelajaran || "-"}), Fase/Kelas (${identitas.fase} / ${identitas.kelas}), Materi Pokok, dan Alokasi Waktu (${identitas.alokasiWaktu} / ${identitas.jumlahPertemuanRpm}).

2. **TABEL UTAMA RPM (4 PILAR UTAMA)**:
   - **BAGIAN I. IDENTIFIKASI**:
     * **Identifikasi Murid**: Jabarkan usia psikologis peserta didik pada fase tersebut, kesiapan belajar awal, kebiasaan nyata siswa sehari-hari terkait topik ini, keberagaman gaya belajar (visual, auditori, kinestetik), kebutuhan pendampingan khusus, serta catatan penyesuaian asesmen diagnostik awal.
     * **Dimensi Profil Lulusan**: Tuliskan setiap dimensi terpilih (**${dimensiTerpilih}**) beserta deskripsi nyata bagaimana sikap tersebut dilatih pada topik ini.
     * **Tujuan Pembelajaran**: Tuliskan **Tujuan Pembelajaran (TP) Utama**, lalu pecah menjadi **Tujuan per Pertemuan** yang operasional (mengandung Audiens, Behavior/KKO, Condition/aktivitas spesifik, dan Degree) untuk setiap pertemuan dari **${identitas.jumlahPertemuanRpm}**.

   - **BAGIAN II. DESAIN PEMBELAJARAN**:
     * **Praktik Pedagogik**: Model pembelajaran (**${identitas.modelPembelajaran}**), metode interaktif spesifik (nama permainan edukatif, pembelajaran stasiun, detektif kasus, bermain peran, dll.), **Pembelajaran Berdiferensiasi** (diferensiasi konten, proses, dan produk), serta **Penerapan Prinsip Pembelajaran Mendalam** (*Berkesadaran*, *Bermakna*, *Menggembirakan*).
     * **Mitra Pembelajaran**: Kolaborasi guru lintas mapel, peran orang tua/wali di rumah, serta pihak sekolah/masyarakat terkait.
     * **Lingkungan Pembelajaran**: Pengaturan tempat duduk/sudut belajar kontekstual di kelas, pemanfaatan lingkungan sekitar sekolah, dan budaya kelas.
     * **Pemanfaatan Digital**: Pemanfaatan proyektor/video/kuis interaktif beserta **alternatif konkret tanpa perangkat digital** (kartu bergambar, benda nyata, poster cetak).

   - **BAGIAN III. PENGALAMAN BELAJAR (Prinsip: Berkesadaran, Bermakna, Menggembirakan)**:
     Jabarkan skenario pembelajaran langkah demi langkah yang hidup dan aplikatif untuk **SETIAP PERTEMUAN** dalam **${identitas.jumlahPertemuanRpm}**. Setiap pertemuan wajib memiliki pembagian alokasi menit dan 3 bagian:
     * **Pendahuluan**: Salam, doa, aktivitas kesadaran diri/mindful activity yang relevan dengan materi [Berkesadaran], cerita/pertanyaan pemantik nyata [Bermakna], asesmen diagnostik cepat, dan penyampaian tantangan belajar/yel penyemangat [Menggembirakan].
     * **Kegiatan Inti** (Wajib mengikuti siklus 3 tahap Pembelajaran Mendalam dan sintaks **${identitas.modelPembelajaran}**):
       1. **MEMAHAMI**: Eksplorasi konsep konkret, tanya jawab kritis, pembacaan dalil/teks sumber (sebutkan nomor ayat/sumbernya), dan pengisian peta konsep di LKPD.
       2. **MENGAPLIKASIKAN**: Aktivitas kelompok interaktif yang seru dan terstruktur (sebutkan nama permainannya, isi kartu/stasiunnya secara spesifik, aturan mainnya, pembagian peran anggota kelompok, hingga presentasi/gallery walk dan apresiasi) [Menggembirakan].
       3. **MEREFLEKSIKAN**: Penulisan kalimat refleksi spesifik (berikan contoh kalimat rumpang refleksinya), berbagi pengalaman siswa, dan penguatan nilai/makna oleh guru [Berkesadaran] [Bermakna].
     * **Penutup**: Kesimpulan bersama, kuis formatif kilat (tuliskan contoh 3 pertanyaannya), tugas observasi/pembiasaan di rumah bersama orang tua, doa penutup, dan salam.

   - **BAGIAN IV. ASESMEN PEMBELAJARAN**:
     Buat tabel 3 kolom (**KRITERIA | MEMENUHI (☐) | BELUM MEMENUHI (☐)**) berisi:
     * **Asesmen Formatif** (kriteria ketercapaian LKPD & observasi tiap pertemuan),
     * **Asesmen Sumatif** (kriteria tes tertulis 10 soal skor ≥ 75 dan unjuk kerja rata-rata rubrik ≥ 3),
     * **Rencana Tindak Lanjut** (program pembiasaan 7 hari, langkah konkret remedial kelompok kecil, dan tantangan pengayaan).

3. **LAMPIRAN LENGKAP (SESUAI CEKLIS GURU)**:
${daftarLampiranDiminta}

4. **LEMBAR PENGESAHAN**:
   Kolom tanda tangan Kepala Sekolah (${identitas.namaSekolah || "Nama Sekolah"}) dan Guru Mata Pelajaran (${identitas.namaGuru || "Nama Guru"}).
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
                      8 Dimensi Profil Lulusan (Pengganti Profil Pelajar Pancasila):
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
                  {isGenerating ? "AI Sedang Menyusun..." : `Susun ${activeTab.toUpperCase()} dengan AI`}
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
                      className="prose prose-sm max-w-none focus:outline-none leading-relaxed text-slate-800"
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
