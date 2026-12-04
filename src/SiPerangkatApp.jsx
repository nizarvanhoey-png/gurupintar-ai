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

  const discoverAvailableModels = async (cleanKey) => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`
      );
      if (!res.ok) return [];
      const data = await res.json();
      const models = (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes("generateContent") &&
            /gemini/i.test(m.name) &&
            !/embedding|imagen|veo|tts|audio|robotics|computer-use/i.test(m.name)
        )
        .map((m) => m.name.replace(/^models\//, ""));

      // Prioritaskan model flash terbaru dulu, lalu pro terbaru
      models.sort((a, b) => {
        const score = (name) => {
          let s = 0;
          if (/gemini-3/i.test(name)) s += 300;
          else if (/gemini-2\.5/i.test(name)) s += 200;
          else if (/gemini-2/i.test(name)) s += 100;
          if (/flash/i.test(name)) s += 50;
          if (/lite/i.test(name)) s -= 10;
          if (/exp|preview/i.test(name)) s -= 5;
          return s;
        };
        return score(b) - score(a);
      });
      return models;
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

    // 1. Deteksi otomatis semua model aktif yang diizinkan untuk API Key ini
    const discovered = await discoverAvailableModels(cleanKey);

    const preferred = geminiModel === "gemini-2.5-pro" ? "gemini-3.8-flash" : geminiModel;
    const fallbackPool = [
      preferred,
      ...discovered,
      "gemini-3.8-flash",
      "gemini-3.5-flash",
      "gemini-3.0-flash",
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
    ];

    const candidateModels = Array.from(new Set(fallbackPool)).filter(Boolean).slice(0, 6);

    let lastError = null;

    // 2. Coba hingga 2 putaran dengan jeda otomatis jika server sedang high demand
    for (let round = 0; round < 2; round++) {
      if (round > 0) {
        await sleep(3000);
      }

      for (let i = 0; i < candidateModels.length; i++) {
        const modelToTry = candidateModels[i];
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelToTry}:generateContent?key=${cleanKey}`;

        try {
          const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                temperature: 0.65,
                maxOutputTokens: 16384,
              },
            }),
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData?.error?.message || `HTTP ${response.status}`;
            lastError = new Error(errMsg);

            // Jika API Key salah/tidak valid, langsung hentikan tanpa retry
            if (response.status === 400 && /API key not valid/i.test(errMsg)) {
              throw lastError;
            }
            continue;
          }

          const data = await response.json();
          let rawOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          rawOutput = rawOutput.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
          if (rawOutput) {
            return rawOutput;
          }
        } catch (err) {
          lastError = err;
          if (/API key not valid/i.test(err.message || "")) {
            throw err;
          }
        }
      }
    }

    throw new Error(
      `Server Google Gemini sedang sangat padat di semua jalur (${lastError?.message || "High Demand"}). Tunggu 10–15 detik lalu klik tombol Susun lagi.`
    );
  };

  const handleGenerateDocument = async (tabType, isRevision = false) => {
    const {
      identitas,
      kerangkaTp,
      kerangkaAtp,
      kerangkaKktp,
      kerangkaRpm,
      tpList,
      docs,
      selectedTpForRpm,
    } = activeProject;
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

      let prompt = "";

      if (tabType === "tp") {
        const kkoDesc =
          TINGKAT_KKO_OPTIONS.find((k) => k.value === identitas.tingkatKko)?.label || identitas.tingkatKko;
        prompt = `Anda adalah pakar kurikulum pendidikan Indonesia. Susun dokumen **Tujuan Pembelajaran (TP)** dalam format HTML bersih (menggunakan tag <h2>, <p>, <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse;">) tanpa markdown \`\`\`.
${baseContext}
INSTRUKSI KHUSUS TP:
1. Pecah CP menjadi TEPAT ${identitas.jumlahTp} butir Tujuan Pembelajaran (TP).
2. Gunakan Kata Kerja Operasional (KKO) dengan tingkat: **${kkoDesc}**.
3. Pastikan rumusan TP memuat unsur Kompetensi (KKO) + Konten/Lingkup Materi.
4. Sajikan dalam tabel rapi dengan kolom: Kode TP (TP.1, TP.2, dst.), Elemen/Lingkup Materi, Rumusan Tujuan Pembelajaran, dan Level Kognitif (KKO).
${kerangkaTp?.text ? `5. Ikuti struktur/format kerangka baku TP sekolah berikut:\n${kerangkaTp.text}` : ""}`;
      } else if (tabType === "atp") {
        const daftarTpTeks =
          tpList.length > 0
            ? tpList.map((t, i) => `TP.${i + 1}: ${t}`).join("\n")
            : docs.tp || "Turunkan dari CP di atas";
        prompt = `Anda adalah pakar kurikulum pendidikan Indonesia. Susun dokumen **Alur Tujuan Pembelajaran (ATP)** dalam format HTML bersih (menggunakan <h2>, <p>, <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse;">) tanpa markdown \`\`\`.
${baseContext}
DAFTAR TUJUAN PEMBELAJARAN (TP) YANG HARUS DIURUTKAN:
${daftarTpTeks}

INSTRUKSI KHUSUS ATP:
1. Urutkan TP secara logis dari konsep dasar ke kompleks sesuai ${identitas.kelas} ${identitas.semester}.
2. Buat tabel ATP lengkap berisi kolom: No/Kode TP, Rumusan Tujuan Pembelajaran, Alur/Topik Materi Pokok, Dimensi Profil Lulusan Terkait, Perkiraan Alokasi Waktu (JP), dan Semester.
3. Sertakan kolom tanda tangan Kepala Sekolah dan Guru Mata Pelajaran di bagian bawah.
${kerangkaAtp?.text ? `4. Ikuti struktur/format kerangka baku ATP sekolah berikut:\n${kerangkaAtp.text}` : ""}`;
      } else if (tabType === "kktp") {
        const daftarTpTeks =
          tpList.length > 0
            ? tpList.map((t, i) => `TP.${i + 1}: ${t}`).join("\n")
            : docs.tp || "Turunkan dari CP di atas";
        prompt = `Anda adalah pakar asesmen Kurikulum Merdeka. Susun dokumen **Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)** dalam format HTML bersih (menggunakan <h2>, <h3>, <p>, <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse;">) tanpa markdown \`\`\`.
${baseContext}
DAFTAR TUJUAN PEMBELAJARAN (TP):
${daftarTpTeks}

INSTRUKSI KHUSUS KKTP:
1. Gunakan pendekatan: **${identitas.pendekatanKktp}**.
2. Susun kriteria/indikator ketercapaian yang terukur untuk setiap TP di atas dengan 4 skala capaian: *Perlu Bimbingan*, *Cukup*, *Baik*, dan *Sangat Baik*.
3. Sertakan keterangan interval nilai dan tindak lanjut ketuntasan (remedial & pengayaan).
${kerangkaKktp?.text ? `4. Ikuti struktur/format kerangka baku KKTP sekolah berikut:\n${kerangkaKktp.text}` : ""}`;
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
${kerangkaRpm?.text ? `\nPENTING — SINKRONKAN JUGA DENGAN KERANGKA TAMBAHAN DARI SEKOLAH BERIKUT:\n${kerangkaRpm.text}` : ""}`;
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
        ...activeProject,
        tpList: updatedTpList,
        docs: {
          ...activeProject.docs,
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

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-indigo-600 font-medium">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Memuat SiPerangkat AI...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-5 shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">SiPerangkat AI</h1>
          <p className="text-sm text-slate-500 mt-1">
            Asisten Cerdas Penyusun TP, ATP, KKTP, dan Modul Ajar / RPM Terintegrasi Kurikulum Terbaru.
          </p>

          <div className="mt-6 space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition shadow-sm"
            >
              <UserCheck className="w-5 h-5" />
              Masuk dengan Akun Google (Gmail)
            </button>

            <button
              onClick={handleEnterDemoMode}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl transition text-sm"
            >
              Masuk Mode Lokal (Tanpa Login Cloud)
            </button>
          </div>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
              {authError}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-400 space-y-1">
            <p>• Data setiap guru tersimpan privat berdasarkan akun Gmail.</p>
            <p>• Mendukung upload kerangka baku sekolah (.docx / .pdf).</p>
            <p>• Mendukung 8 Dimensi Profil Lulusan & ekspor Word/PDF.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView("dashboard")}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base block leading-tight group-hover:text-indigo-600 transition">
                SiPerangkat AI
              </span>
              <span className="text-[11px] text-slate-500">Guru Pintar Workspace</span>
            </div>
          </button>

          {view === "editor" && activeProject && (
            <div className="hidden md:flex items-center gap-2 ml-4 pl-4 border-l border-slate-200">
              <button
                onClick={() => setView("dashboard")}
                className="text-xs text-slate-500 hover:text-indigo-600 font-medium"
              >
                Proyek Saya
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={activeProject.title}
                onChange={(e) => saveProjectToStorage({ ...activeProject, title: e.target.value })}
                className="text-sm font-semibold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none px-1"
              />
              <span className="text-[11px] text-slate-400 ml-2">
                {isSaving ? "Menyimpan..." : "Tersimpan otomatis"}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowApiModal(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              apiKey
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 animate-pulse"
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            {apiKey ? "API Key Aktif" : "Atur API Key"}
          </button>

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-800">{user.displayName || "Guru"}</div>
              <div className="text-[10px] text-slate-400">{user.email}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {statusMsg.text && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              statusMsg.type === "error"
                ? "bg-rose-50 text-rose-800 border-rose-200"
                : "bg-emerald-50 text-emerald-800 border-emerald-200"
            }`}
          >
            {statusMsg.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        </div>
      )}

      {view === "dashboard" && (
        <main className="max-w-5xl w-full mx-auto p-6 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Ruang Kerja Perangkat Ajar</h1>
              <p className="text-sm text-slate-500">
                Kelola dan edit kembali dokumen TP, ATP, KKTP, dan Modul Ajar / RPM Anda kapan saja.
              </p>
            </div>
            <button
              onClick={handleCreateNewProject}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-sm transition text-sm"
            >
              <Plus className="w-4 h-4" />
              Buat Perangkat Ajar Baru
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-800">Belum Ada Perangkat Ajar</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
                Mulai susun perangkat ajar pertama Anda hanya dengan memasukkan CP dan identitas kelas.
              </p>
              <button
                onClick={handleCreateNewProject}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-xl text-sm"
              >
                <Plus className="w-4 h-4" />
                Mulai Sekarang
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => {
                    setActiveProject(proj);
                    setView("editor");
                  }}
                  className="bg-white border border-slate-200 hover:border-indigo-400 rounded-xl p-5 cursor-pointer transition shadow-sm hover:shadow group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {proj.identitas?.fase || "Fase"} • {proj.identitas?.kelas || "Kelas"}
                      </span>
                      <button
                        onClick={(e) => handleDeleteProject(proj.id, e)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-bold text-slate-900 mt-3 line-clamp-1">
                      {proj.title || "Perangkat Ajar Tanpa Judul"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {proj.identitas?.mataPelajaran || "Mata pelajaran belum diisi"} •{" "}
                      {proj.identitas?.semester || ""}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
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
                    <span className="text-indigo-600 font-semibold group-hover:translate-x-0.5 transition">
                      Buka Editor →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {view === "editor" && activeProject && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          <aside className="w-full lg:w-[390px] xl:w-[420px] bg-white border-r border-slate-200 overflow-y-auto p-5 space-y-5 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                1. Identitas & Pemetaan Kurikulum
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Isi data dasar di bawah ini sebagai acuan otomatis AI.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  type="text"
                  placeholder="Contoh: SDN 1 Merdeka"
                  value={activeProject.identitas.namaSekolah}
                  onChange={(e) => updateIdentitas("namaSekolah", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru</label>
                <input
                  type="text"
                  placeholder="Nama lengkap & gelar"
                  value={activeProject.identitas.namaGuru}
                  onChange={(e) => updateIdentitas("namaGuru", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fase</label>
                <select
                  value={activeProject.identitas.fase}
                  onChange={(e) => updateIdentitas("fase", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas Target</label>
                <input
                  type="text"
                  placeholder="Contoh: Kelas 4"
                  value={activeProject.identitas.kelas}
                  onChange={(e) => updateIdentitas("kelas", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                <select
                  value={activeProject.identitas.semester}
                  onChange={(e) => updateIdentitas("semester", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
                >
                  <option>Semester 1 (Ganjil)</option>
                  <option>Semester 2 (Genap)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alokasi Waktu</label>
                <input
                  type="text"
                  placeholder="Contoh: 36 JP / Semester"
                  value={activeProject.identitas.alokasiWaktu}
                  onChange={(e) => updateIdentitas("alokasiWaktu", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
                <input
                  type="text"
                  placeholder="Contoh: Bahasa Inggris / IPAS / Matematika"
                  value={activeProject.identitas.mataPelajaran}
                  onChange={(e) => updateIdentitas("mataPelajaran", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Capaian Pembelajaran (CP)
              </label>
              <textarea
                rows={4}
                placeholder="Tempelkan (paste) teks Capaian Pembelajaran dari regulasi terbaru di sini..."
                value={activeProject.identitas.cp}
                onChange={(e) => updateIdentitas("cp", e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-3 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">
                Fokus Ruang Lingkup Materi (Hingga 4 Topik)
              </div>
              <p className="text-[11px] text-slate-500">
                Pisahkan pokok bahasan semester ini agar TP terarah dan tidak tumpang tindih.
              </p>
              {[1, 2, 3, 4].map((num) => (
                <input
                  key={num}
                  type="text"
                  placeholder={`Materi / Topik ${num}${num === 1 ? " (Utama)" : " (Opsional)"}`}
                  value={activeProject.identitas[`ruangLingkup${num}`] || ""}
                  onChange={(e) => updateIdentitas(`ruangLingkup${num}`, e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Filter TP Kelas/Semester Sebelumnya (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Tempel TP yang sudah diajarkan di kelas/semester sebelumnya agar tidak diulang AI..."
                  value={activeProject.identitas.tpSebelumnya}
                  onChange={(e) => updateIdentitas("tpSebelumnya", e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jumlah TP Diinginkan
                  </label>
                  <select
                    value={activeProject.identitas.jumlahTp}
                    onChange={(e) => updateIdentitas("jumlahTp", e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={String(n)}>
                        {n} Butir TP
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tingkat KKO (TP)
                  </label>
                  <select
                    value={activeProject.identitas.tingkatKko}
                    onChange={(e) => updateIdentitas("tingkatKko", e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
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

            <div className="border border-dashed border-indigo-200 bg-indigo-50/40 rounded-xl p-3.5 space-y-2.5">
              <div>
                <div className="text-xs font-bold text-indigo-900">
                  Kerangka Baku Sekolah (Terpisah per Dokumen)
                </div>
                <p className="text-[11px] text-slate-500">
                  Opsional. Unggah contoh/format `.docx` atau `.pdf` sesuai jenis dokumen.
                </p>
              </div>

              {[
                { key: "kerangkaTp", label: "1. Kerangka Baku TP" },
                { key: "kerangkaAtp", label: "2. Kerangka Baku ATP" },
                { key: "kerangkaKktp", label: "3. Kerangka Baku KKTP" },
              ].map((item) => (
                <div key={item.key} className="bg-white p-2 rounded-lg border border-indigo-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-slate-700">{item.label}</span>
                    {activeProject[item.key]?.name && (
                      <button
                        type="button"
                        onClick={() =>
                          saveProjectToStorage({
                            ...activeProject,
                            [item.key]: { name: "", text: "" },
                          })
                        }
                        className="text-[10px] text-rose-500 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-1.5 bg-indigo-50/60 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium py-1.5 px-2.5 rounded-md cursor-pointer transition truncate">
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

          <main className="flex-1 flex flex-col overflow-hidden bg-slate-50">
            <div className="bg-white border-b border-slate-200 px-4 pt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {[
                  { id: "tp", label: "1. Tujuan Pembelajaran (TP)", icon: FileText },
                  { id: "atp", label: "2. Alur TP (ATP)", icon: Layers },
                  { id: "kktp", label: "3. KKTP", icon: CheckSquare },
                  { id: "rpm", label: "4. Modul Ajar / RPM", icon: BookOpen },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition whitespace-nowrap ${
                        active
                          ? "border-indigo-600 text-indigo-700 bg-indigo-50/60"
                          : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pb-2">
                <button
                  onClick={handleDownloadWord}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Word (.doc)
                </button>
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-sm transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak / PDF
                </button>
              </div>
            </div>

            <div className="bg-white border-b border-slate-200 px-5 py-3.5 space-y-3">
              {activeTab === "tp" && (
                <details className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <summary className="text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                    Input TP Mandiri (Opsional — Jika Anda Sudah Membuat TP Sendiri)
                  </summary>
                  <div className="mt-2.5 space-y-2">
                    <textarea
                      rows={3}
                      placeholder="Tuliskan atau tempel daftar TP buatan Anda sendiri di sini (satu baris untuk satu TP)..."
                      value={activeProject.customTpInput || ""}
                      onChange={(e) =>
                        saveProjectToStorage({ ...activeProject, customTpInput: e.target.value })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white"
                    />
                    <button
                      onClick={handleApplyCustomTp}
                      className="px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-semibold text-xs rounded-lg transition"
                    >
                      Gunakan TP Mandiri Ini untuk ATP, KKTP & RPM
                    </button>
                  </div>
                </details>
              )}

              {activeTab === "kktp" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-slate-700">Pendekatan KKTP:</span>
                  {["Rubrik Penilaian", "Deskripsi Kriteria", "Interval Nilai"].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => updateIdentitas("pendekatanKktp", mode)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium border transition ${
                        activeProject.identitas.pendekatanKktp === mode
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              )}

              {activeTab === "rpm" && (
                <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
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
                        className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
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
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Model Pembelajaran
                      </label>
                      <select
                        value={activeProject.identitas.modelPembelajaran}
                        onChange={(e) => updateIdentitas("modelPembelajaran", e.target.value)}
                        className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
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
                        Jumlah Pertemuan per RPM
                      </label>
                      <select
                        value={activeProject.identitas.jumlahPertemuanRpm}
                        onChange={(e) => updateIdentitas("jumlahPertemuanRpm", e.target.value)}
                        className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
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
                    <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      8 Dimensi Profil Lulusan (Pengganti Profil Pelajar Pancasila):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {DIMENSI_PROFIL_LULUSAN.map((dim) => {
                        const checked = (activeProject.identitas.dimensiProfilLulusan || []).includes(dim);
                        return (
                          <button
                            key={dim}
                            type="button"
                            onClick={() => toggleDimensiProfil(dim)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                              checked
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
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
                    <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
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
                            className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleKomponenRpm(item.key)}
                              className="accent-indigo-600"
                            />
                            <span className="text-slate-700 font-medium">{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-indigo-700 font-semibold cursor-pointer hover:underline">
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
                  className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-sm transition shrink-0"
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
                      className="flex-1 text-xs border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleGenerateDocument(activeTab, true)}
                      disabled={isGenerating || !feedbackPrompt.trim()}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold text-xs transition shrink-0"
                    >
                      Revisi AI
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              <div className="max-w-4xl mx-auto bg-white shadow-sm border border-slate-200 rounded-xl min-h-[650px] p-6 sm:p-10">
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
                    <FileText className="w-12 h-12 text-slate-200 mb-3" />
                    <p className="text-sm font-medium text-slate-600">
                      Dokumen {activeTab.toUpperCase()} Belum Disusun
                    </p>
                    <p className="text-xs max-w-md mt-1">
                      Lengkapi identitas di panel kiri, lalu klik tombol{" "}
                      <strong className="text-indigo-600">Susun {activeTab.toUpperCase()} dengan AI</strong>{" "}
                      di atas. Setelah muncul, Anda tetap bisa mengetik edit langsung di kertas ini.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      )}

      {showApiModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Settings className="w-4 h-4 text-indigo-600" />
                Pengaturan Mesin Gemini AI
              </h3>
              <button
                onClick={() => setShowApiModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Dapatkan gratis di{" "}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 underline"
                  >
                    Google AI Studio
                  </a>
                  . Tersimpan lokal di browser Anda.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Model AI</label>
                <select
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="auto">Otomatis — Deteksi Model Aktif & Anti-Sibuk (Direkomendasikan)</option>
                  <option value="gemini-3.8-flash">Gemini 3.8 Flash (Terbaru)</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Stabil)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowApiModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={saveApiSettings}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Pengaturan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
