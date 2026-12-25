import React, { useState, useEffect, useRef, useMemo } from "react";

// ============================================================================
// KONSTANTA & PERSISTENSI (BACKWARD COMPATIBILITY KETAT)
// ============================================================================
const STORAGE_STATE_KEY = "siperangkat_kurmer_v14_state";
const STORAGE_PROJECTS_KEY = "siperangkat_local_projects_v1";
const STORAGE_GLOBAL_KALDIK_KEY = "siperangkat_global_kaldik_v1";
const STORAGE_LAYOUT_KEY = "siperangkat_layout_3zone_v1";

const MODULES = [
  { id: 0, code: "0. Kaldik", name: "Kalender Pendidikan & JP", short: "Kaldik" },
  { id: 1, code: "1. TP", name: "Tujuan Pembelajaran", short: "TP" },
  { id: 2, code: "2. ATP", name: "Alur Tujuan Pembelajaran", short: "ATP" },
  { id: 3, code: "3. Prota", name: "Program Tahunan", short: "Prota" },
  { id: 4, code: "4. Promes", name: "Program Semester", short: "Promes" },
  { id: 5, code: "5. KKTP", name: "Kriteria Ketercapaian TP", short: "KKTP" },
  { id: 6, code: "6. Modul Ajar", name: "Modul Ajar / RPM", short: "RPM" },
  { id: 7, code: "7. LKPD", name: "LKPD Siswa & Ilustrasi 3D", short: "LKPD" },
  { id: 8, code: "8. Materi", name: "Materi, Glosarium & Pustaka", short: "Materi" },
];

const COGNITIVE_PRESETS = [
  { level: "C1–C2", label: "Mengingat & Memahami", verbs: ["Mengidentifikasi", "Menjelaskan", "Menyebutkan", "Mengelompokkan", "Menceritakan"] },
  { level: "C3–C4", label: "Menerapkan & Menganalisis", verbs: ["Menerapkan", "Membandingkan", "Menelaah", "Mengaitkan", "Membedakan"] },
  { level: "C5–C6", label: "Mengevaluasi & Mencipta", verbs: ["Menilai", "Merancang", "Menyusun", "Membuktikan", "Memodifikasi"] },
];

const DEEP_LEARNING_DIMS = [
  "Keimanan & Ketakwaan",
  "Kewargaan",
  "Penalaran Kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
];

const HOLIDAY_PRESETS_2026_2027 = [
  { date: "2026-01-01", name: "Tahun Baru Masehi 2026" },
  { date: "2026-03-20", name: "Hari Raya Idulfitri 1447 H" },
  { date: "2026-05-01", name: "Hari Buruh Internasional" },
  { date: "2026-08-17", name: "HUT RI ke-81" },
  { date: "2026-12-25", name: "Hari Natal" },
  { date: "2027-01-01", name: "Tahun Baru Masehi 2027" },
];

const DEFAULT_IDENTITAS = {
  kopDinas: "PEMERINTAH KABUPATEN TANGERANG\nDINAS PENDIDIKAN",
  namaSekolah: "SD NEGERI PAKUHAJI 01",
  alamatSekolah: "Jl. Raya Pakuhaji, Kec. Pakuhaji, Kab. Tangerang, Banten",
  emailSekolah: "sdnpakuhaji01@sch.id",
  npsn: "20600001",
  nss: "101020304001",
  logoSekolah: "",
  logoDinas: "",
  garisKop: "double",
  fase: "Fase B",
  kelas: "Kelas 4",
  mapel: "IPAS",
  tahunAjaran: "2026/2027",
  semesterAktif: "Semester 1",
  kepalaSekolah: "Kepala Sekolah, S.Pd., M.Pd.",
  nipKepala: "197001011995011001",
  namaGuru: "Ahmad Nizar Miftahudin, S.Pd.",
  nipGuru: "200011242025011001",
  kotaTandaTangan: "Pakuhaji",
  tanggalDokumen: "Juli 2026",
  jpS1: 72,
  jpS2: 72,
  durasiMenit: 35,
  lingkupS1: ["Tumbuhan & Fotosintesis", "Wujud Zat", "Gaya di Sekitar", "Magnet", "Energi Bunyi"],
  lingkupS2: ["Siklus Air", "Bentang Alam", "Warisan Budaya", "Kebutuhan & Ekonomi", "Perubahan Iklim"],
  customKko: ["Menganalisis", "Merancang", "Membuktikan", "Menyimpulkan", "Mempresentasikan"],
};

const DEFAULT_KALDIK = {
  effectiveDaysPerWeek: 6,
  weekMode: "majority", // majority | monday | per_month
  months: [
    { key: "2026-07", label: "Juli 2026", semester: 1, weeks: 4, holidays: 1, sts: false },
    { key: "2026-08", label: "Agustus 2026", semester: 1, weeks: 4, holidays: 1, sts: false },
    { key: "2026-09", label: "September 2026", semester: 1, weeks: 4, holidays: 0, sts: true },
    { key: "2026-10", label: "Oktober 2026", semester: 1, weeks: 4, holidays: 0, sts: false },
    { key: "2026-11", label: "November 2026", semester: 1, weeks: 4, holidays: 0, sts: false },
    { key: "2026-12", label: "Desember 2026", semester: 1, weeks: 3, holidays: 1, sts: false },
    { key: "2027-01", label: "Januari 2027", semester: 2, weeks: 4, holidays: 1, sts: false },
    { key: "2027-02", label: "Februari 2027", semester: 2, weeks: 4, holidays: 0, sts: false },
    { key: "2027-03", label: "Maret 2027", semester: 2, weeks: 4, holidays: 1, sts: true },
    { key: "2027-04", label: "April 2027", semester: 2, weeks: 4, holidays: 0, sts: false },
    { key: "2027-05", label: "Mei 2027", semester: 2, weeks: 4, holidays: 1, sts: false },
    { key: "2027-06", label: "Juni 2027", semester: 2, weeks: 3, holidays: 0, sts: false },
  ],
};

// ============================================================================
// UTILITAS SINKRONISASI TP (SINGLE SOURCE OF TRUTH)
// ============================================================================
export function extractTpEntriesFromHtml(html = "") {
  if (!html || typeof window === "undefined") return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const rows = Array.from(doc.querySelectorAll("table tbody tr"));
  const entries = [];
  rows.forEach((tr, idx) => {
    const cells = Array.from(tr.querySelectorAll("td")).map((td) => (td.textContent || "").trim());
    if (!cells.length) return;
    const semesterText = cells.find((c) => /semester\s*[12]/i.test(c)) || "Semester 1";
    const semester = /2/.test(semesterText) ? "Semester 2" : "Semester 1";
    const ringkas = cells[3] || cells[2] || cells[1] || "";
    if (ringkas && ringkas.length > 3) {
      entries.push({
        id: `tp-${idx + 1}`,
        code: cells[0] || `TP-${idx + 1}`,
        semester,
        text: ringkas,
      });
    }
  });
  return entries;
}

export function extractTPOptionsFromHTML(html = "") {
  return extractTpEntriesFromHtml(html).map((e) => ({
    value: e.text,
    label: `[${e.semester}] ${e.text}`,
  }));
}

function formatWibClock(date) {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(date) + " WIB"
    );
  } catch {
    return date.toLocaleTimeString("id-ID") + " WIB";
  }
}

function buildInitialDocs(identitas) {
  const s1Rows = identitas.lingkupS1
    .map(
      (materi, i) =>
        `<tr><td>TP-1.${i + 1}</td><td>Semester 1</td><td>${materi}</td><td>${identitas.customKko[i % identitas.customKko.length]} konsep ${materi.toLowerCase()} secara kontekstual</td></tr>`
    )
    .join("");
  const s2Rows = identitas.lingkupS2
    .map(
      (materi, i) =>
        `<tr><td>TP-2.${i + 1}</td><td>Semester 2</td><td>${materi}</td><td>${identitas.customKko[(i + 1) % identitas.customKko.length]} fenomena ${materi.toLowerCase()} dalam kehidupan sehari-hari</td></tr>`
    )
    .join("");

  return {
    0: `<h2>Kalender Pendidikan & Rekap JP</h2><p>Tahun Ajaran ${identitas.tahunAjaran} • ${identitas.kelas} (${identitas.fase}) • JP Sem 1: ${identitas.jpS1} • JP Sem 2: ${identitas.jpS2}</p>`,
    1: `<h2>Tujuan Pembelajaran (TP)</h2><table border="1" cellspacing="0" cellpadding="6" width="100%"><thead><tr><th>Kode</th><th>Semester</th><th>Lingkup Materi</th><th>Tujuan Pembelajaran (Ringkas, Dimulai Langsung KKO)</th></tr></thead><tbody>${s1Rows}${s2Rows}</tbody></table>`,
    2: `<h2>Alur Tujuan Pembelajaran (ATP)</h2><p>Disusun berjenjang sesuai fase ${identitas.fase} dan keselarasan STS pada Kaldik.</p>`,
    3: `<h2>Program Tahunan (Prota)</h2><p>Alokasi waktu efektif Semester 1 (${identitas.jpS1} JP) dan Semester 2 (${identitas.jpS2} JP).</p>`,
    4: `<h2>Program Semester (Promes)</h2><p>Sebaran pekan efektif, kegiatan pembelajaran, dan asesmen formatif/sumatif.</p>`,
    5: `<h2>Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</h2><p>Mendukung 3 pendekatan: Rubrik Penilaian, Deskripsi Kriteria, dan Interval Nilai.</p>`,
    6: `<h2>Modul Ajar / RPM (Deep Learning)</h2><p>Alur: <strong>Memahami</strong> → <strong>Mengaplikasikan</strong> → <strong>Merefleksikan</strong> (Berkesadaran, Bermakna, Menggembirakan).</p>`,
    7: `<h2>LKPD Siswa</h2><p>Lembar Kerja Peserta Didik berbasis diferensiasi dengan opsi ilustrasi 3D.</p>`,
    8: `<h2>Materi Pembelajaran, Glosarium & Daftar Pustaka</h2><p>Ringkasan materi ajar, istilah kunci, dan rujukan Kemendikdasmen.</p>`,
  };
}

// ============================================================================
// KOMPONEN KOP SEKOLAH & TANDA TANGAN
// ============================================================================
function KopSekolah({ identitas }) {
  const borderStyle =
    identitas.garisKop === "double"
      ? "3px double #0f172a"
      : identitas.garisKop === "thick"
      ? "3px solid #0f172a"
      : "1.5px solid #0f172a";

  return (
    <div
      className="sipa-kop"
      style={{
        display: "grid",
        gridTemplateColumns: "72px 1fr 72px",
        alignItems: "center",
        gap: "12px",
        textAlign: "center",
        paddingBottom: "10px",
        marginBottom: "16px",
        borderBottom: borderStyle,
        color: "#0f172a",
      }}
    >
      <div className="flex justify-center">
        {identitas.logoDinas ? (
          <img src={identitas.logoDinas} alt="Logo Dinas" className="h-16 w-16 object-contain" />
        ) : (
          <div className="h-14 w-14 rounded border border-slate-300 flex items-center justify-center text-[10px] text-slate-500">
            Logo Dinas
          </div>
        )}
      </div>
      <div>
        <div className="text-xs font-semibold tracking-wide whitespace-pre-line leading-tight">
          {identitas.kopDinas}
        </div>
        <div className="text-base font-bold uppercase tracking-wide mt-0.5">
          {identitas.namaSekolah}
        </div>
        <div className="text-[11px] text-slate-700">{identitas.alamatSekolah}</div>
        <div className="text-[10px] text-slate-600">
          NPSN: {identitas.npsn} • NSS: {identitas.nss} • Email: {identitas.emailSekolah}
        </div>
      </div>
      <div className="flex justify-center">
        {identitas.logoSekolah ? (
          <img src={identitas.logoSekolah} alt="Logo Sekolah" className="h-16 w-16 object-contain" />
        ) : (
          <div className="h-14 w-14 rounded border border-slate-300 flex items-center justify-center text-[10px] text-slate-500">
            Logo SD
          </div>
        )}
      </div>
    </div>
  );
}

function TandaTanganBlok({ identitas }) {
  return (
    <div className="mt-8 pt-4 grid grid-cols-2 gap-8 text-xs text-slate-900 break-inside-avoid">
      <div className="text-center">
        <div>Mengetahui,</div>
        <div className="font-semibold">Kepala Sekolah</div>
        <div className="h-16" />
        <div className="font-bold underline">{identitas.kepalaSekolah}</div>
        <div>NIP. {identitas.nipKepala}</div>
      </div>
      <div className="text-center">
        <div>
          {identitas.kotaTandaTangan}, {identitas.tanggalDokumen}
        </div>
        <div className="font-semibold">Guru Kelas / Mapel</div>
        <div className="h-16" />
        <div className="font-bold underline">{identitas.namaGuru}</div>
        <div>NIP. {identitas.nipGuru}</div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN UTAMA: SiPerangkatApp
// ============================================================================
export default function SiPerangkatApp() {
  const [identitas, setIdentitas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_STATE_KEY) || "null");
      return saved?.identitas ? { ...DEFAULT_IDENTITAS, ...saved.identitas } : DEFAULT_IDENTITAS;
    } catch {
      return DEFAULT_IDENTITAS;
    }
  });

  const [kaldik, setKaldik] = useState(() => {
    try {
      const globalK = JSON.parse(localStorage.getItem(STORAGE_GLOBAL_KALDIK_KEY) || "null");
      const saved = JSON.parse(localStorage.getItem(STORAGE_STATE_KEY) || "null");
      return globalK || saved?.kaldik || DEFAULT_KALDIK;
    } catch {
      return DEFAULT_KALDIK;
    }
  });

  const [activeTab, setActiveTab] = useState(0);
  const [modeVersi, setModeVersi] = useState("standar"); // standar | templat
  const [kktpMode, setKktpMode] = useState("rubrik"); // rubrik | deskripsi | interval
  const [tpAcuan, setTpAcuan] = useState("");
  const [lkpd3d, setLkpd3d] = useState(true);
  const [revisiPrompt, setRevisiPrompt] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [statusMsg, setStatusMsg] = useState("Siap digunakan");
  const [isGenerating, setIsGenerating] = useState(false);

  // Tema & Modal
  const [darkChrome, setDarkChrome] = useState(true); // Opsi A kontras tinggi default
  const [showIdentityModal, setShowIdentityModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showHolidayPresets, setShowHolidayPresets] = useState(false);

  // Layout 3-Zona & Mode Fokus
  const [layout, setLayout] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_LAYOUT_KEY) || "null");
      return {
        showLeftPanel: saved?.showLeftPanel ?? true,
        showRightPanel: saved?.showRightPanel ?? true,
        focusMode: saved?.focusMode ?? false,
      };
    } catch {
      return { showLeftPanel: true, showRightPanel: true, focusMode: false };
    }
  });

  const [docs, setDocs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_STATE_KEY) || "null");
      return saved?.docs || buildInitialDocs(identitas);
    } catch {
      return buildInitialDocs(identitas);
    }
  });

  const [arsipTpFase, setArsipTpFase] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_STATE_KEY) || "null");
      return saved?.arsipTpFase || {};
    } catch {
      return {};
    }
  });

  const [manualProtaS1, setManualProtaS1] = useState("");
  const [manualProtaS2, setManualProtaS2] = useState("");
  const [wibClock, setWibClock] = useState(() => formatWibClock(new Date()));

  const editorRef = useRef(null);
  const templateFileInputRef = useRef(null);

  // Jam WIB real-time
  useEffect(() => {
    const t = setInterval(() => setWibClock(formatWibClock(new Date())), 1000);
    return () => clearInterval(t);
  }, []);

  // Persistensi layout 3-zona
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LAYOUT_KEY, JSON.stringify(layout));
    } catch {
      // abaikan error kuota
    }
  }, [layout]);

  // Auto-save localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({ identitas, kaldik, docs, arsipTpFase, updatedAt: Date.now() })
      );
    } catch {
      // abaikan error kuota
    }
  }, [identitas, kaldik, docs, arsipTpFase]);

  // Sinkronisasi TP dari Tab 1 (single source of truth)
  const tpEntries = useMemo(() => extractTpEntriesFromHtml(docs[1] || ""), [docs]);
  const tpOptions = useMemo(() => extractTPOptionsFromHTML(docs[1] || ""), [docs]);

  useEffect(() => {
    if (tpEntries.length > 0) {
      setArsipTpFase((prev) => ({
        ...prev,
        [identitas.fase]: tpEntries,
      }));
      if (!tpAcuan) {
        setTpAcuan(tpEntries[0].text);
      }
    }
  }, [tpEntries, identitas.fase, tpAcuan]);

  // Kalkulasi Kaldik otomatis
  const kaldikSummary = useMemo(() => {
    const factor = kaldik.effectiveDaysPerWeek === 5 ? 5 : 6;
    const s1Months = kaldik.months.filter((m) => m.semester === 1);
    const s2Months = kaldik.months.filter((m) => m.semester === 2);
    const calcSem = (list) =>
      list.reduce(
        (acc, m) => {
          const effWeeks = Math.max(0, m.weeks - (m.holidays || 0));
          acc.weeks += effWeeks;
          acc.days += effWeeks * factor;
          if (m.sts) acc.stsMonths.push(m.label);
          return acc;
        },
        { weeks: 0, days: 0, stsMonths: [] }
      );
    return { s1: calcSem(s1Months), s2: calcSem(s2Months) };
  }, [kaldik]);

  // Kontrol Mode Fokus & Panel
  const toggleFocusMode = () => {
    setLayout((prev) => {
      const nextFocus = !prev.focusMode;
      return {
        focusMode: nextFocus,
        showLeftPanel: nextFocus ? false : true,
        showRightPanel: nextFocus ? false : true,
      };
    });
  };

  const toggleLeftPanel = () =>
    setLayout((prev) => ({
      ...prev,
      showLeftPanel: !prev.showLeftPanel,
      focusMode: false,
    }));

  const toggleRightPanel = () =>
    setLayout((prev) => ({
      ...prev,
      showRightPanel: !prev.showRightPanel,
      focusMode: false,
    }));

  // Kaldik Global persistence
  const saveGlobalKaldik = () => {
    try {
      localStorage.setItem(STORAGE_GLOBAL_KALDIK_KEY, JSON.stringify(kaldik));
      setStatusMsg("Kaldik Global tersimpan.");
    } catch {
      setStatusMsg("Gagal menyimpan Kaldik Global.");
    }
  };

  const loadGlobalKaldik = () => {
    try {
      const raw = localStorage.getItem(STORAGE_GLOBAL_KALDIK_KEY);
      if (!raw) {
        setStatusMsg("Belum ada Kaldik Global tersimpan.");
        return;
      }
      setKaldik(JSON.parse(raw));
      setStatusMsg("Kaldik Global berhasil dimuat.");
    } catch {
      setStatusMsg("Gagal memuat Kaldik Global.");
    }
  };

  const exportKaldikJson = () => {
    const blob = new Blob([JSON.stringify(kaldik, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kaldik-${identitas.tahunAjaran.replace("/", "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importKaldikJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (Array.isArray(parsed.months)) {
          setKaldik({ ...DEFAULT_KALDIK, ...parsed });
          setStatusMsg("Kaldik JSON berhasil diimpor.");
        }
      } catch {
        setStatusMsg("Format JSON Kaldik tidak valid.");
      }
    };
    reader.readAsText(file);
  };

  // Sync konten editor ke state docs
  const handleEditorInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setDocs((prev) => ({ ...prev, [activeTab]: html }));
  };

  // Ekspor Word (.docx / HTML-compatible doc)
  const exportWordDoc = () => {
    const content = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="utf-8"><title>${MODULES[activeTab].name}</title></head>
      <body style="font-family: 'Times New Roman', serif; color:#0f172a;">
        <div style="text-align:center; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:14px;">
          <div style="font-size:12px; font-weight:bold;">${identitas.kopDinas.replace(/\n/g, "<br/>")}</div>
          <div style="font-size:16px; font-weight:bold;">${identitas.namaSekolah}</div>
          <div style="font-size:11px;">${identitas.alamatSekolah}</div>
        </div>
        ${docs[activeTab] || ""}
      </body></html>`;
    const blob = new Blob([content], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${MODULES[activeTab].short}_${identitas.mapel}_${identitas.kelas}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Diekspor ke Word: ${MODULES[activeTab].code}`);
  };

  // AI Generation (gemini-2.5-flash + ListModels fallback)
  async function callAIWithFallback(promptText) {
    if (!apiKey.trim()) {
      return `<div class="ai-draft"><h3>Draft Lokal (${MODULES[activeTab].name})</h3><p>Masukkan API Key Gemini untuk generasi AI penuh. Ringkasan konteks:</p><pre style="white-space:pre-wrap;font-size:12px;">${promptText}</pre></div>`;
    }
    const endpoints = [
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
    ];
    for (const url of endpoints) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] }),
      });
      if (res.ok) {
        const data = await res.json();
        return data?.candidates?.[0]?.content?.parts?.[0]?.text || "<p>Tidak ada respons teks.</p>";
      }
    }
    throw new Error("Gagal memanggil Gemini API.");
  }

  const buildSupervisiPrompt = () => {
    const base = [
      `Susun dokumen ${MODULES[activeTab].name} Kurikulum Merdeka / Deep Learning Kemendikdasmen.`,
      `Sekolah: ${identitas.namaSekolah}, Fase: ${identitas.fase}, Kelas: ${identitas.kelas}, Mapel: ${identitas.mapel}, TA: ${identitas.tahunAjaran}.`,
      `JP Sem 1: ${identitas.jpS1}, JP Sem 2: ${identitas.jpS2}, Durasi: ${identitas.durasiMenit} menit.`,
      `8 Dimensi Profil Lulusan: ${DEEP_LEARNING_DIMS.join(", ")}.`,
      `Alur: Memahami - Mengaplikasikan - Merefleksikan (Berkesadaran, Bermakna, Menggembirakan).`,
    ];
    if (activeTab === 3 && (manualProtaS1 || manualProtaS2)) {
      base.push(`TP Manual Sem 1: ${manualProtaS1} | Sem 2: ${manualProtaS2}`);
    }
    if (activeTab === 5) {
      base.push(`Pendekatan KKTP wajib tegas: ${kktpMode.toUpperCase()}.`);
    }
    if ((activeTab === 6 || activeTab === 7) && tpAcuan) {
      base.push(`TP Acuan: ${tpAcuan}`);
    }
    if (activeTab === 7) {
      base.push(`Diferensiasi LKPD + Opsi Ilustrasi 3D: ${lkpd3d ? "Aktif" : "Nonaktif"}.`);
    }
    if (revisiPrompt.trim()) {
      base.push(`Instruksi revisi: ${revisiPrompt.trim()}`);
    }
    return base.join("\n");
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    setStatusMsg("Menyusun dokumen dengan AI...");
    try {
      const prompt = modeVersi === "templat" ? `${buildSupervisiPrompt()}\nIkuti struktur templat baku.` : buildSupervisiPrompt();
      const result = await callAIWithFallback(prompt);
      setDocs((prev) => ({ ...prev, [activeTab]: result }));
      setRevisiPrompt("");
      setStatusMsg(`Selesai menyusun ${MODULES[activeTab].code}.`);
    } catch (err) {
      setStatusMsg(err.message || "Terjadi kesalahan AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Simpan proyek lokal
  const saveLocalProject = () => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_PROJECTS_KEY) || "[]");
      const entry = {
        id: Date.now(),
        title: `${identitas.mapel} ${identitas.kelas} (${identitas.tahunAjaran})`,
        updatedAt: new Date().toISOString(),
        identitas,
        kaldik,
        docs,
      };
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify([entry, ...existing.slice(0, 9)]));
      setStatusMsg("Proyek tersimpan ke penyimpanan lokal.");
    } catch {
      setStatusMsg("Gagal menyimpan proyek lokal.");
    }
  };

  // ==========================================================================
  // KELAS TEMA: MODE LEMBUT (TEAL/EMERALD) & OPSI A KONTRAST TINGGI
  // ==========================================================================
  const chromeClass = darkChrome
    ? "bg-slate-950 text-slate-100 border-slate-800"
    : "bg-[#eef6f4] text-slate-900 border-teal-200/80";

  const panelClass = darkChrome
    ? "bg-slate-900 text-slate-100 border-slate-800"
    : "bg-white/90 text-slate-900 border-teal-200/80";

  const inputClass = darkChrome
    ? "bg-slate-950 text-slate-100 border-slate-700 focus:border-teal-400"
    : "bg-white text-slate-900 border-teal-200 focus:border-teal-600";

  const btnPrimaryClass =
    "bg-teal-700 hover:bg-teal-600 text-white font-medium transition-colors";

  const btnSecondaryClass = darkChrome
    ? "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700"
    : "bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200";

  return (
    <div className={`min-h-screen flex flex-col ${chromeClass}`}>
      {/* HEADER RAMPING */}
      <header
        className={`sipa-header-gradient sticky top-0 z-30 border-b px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
          darkChrome
            ? "bg-slate-900/95 border-slate-800"
            : "bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 text-white border-teal-900/20"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={toggleLeftPanel}
            className="px-2.5 py-1.5 rounded-lg text-xs bg-black/20 hover:bg-black/30 text-white"
            title="Buka/Tutup Panel Modul"
          >
            {layout.showLeftPanel ? "◀ Modul" : "▶ Modul"}
          </button>
          <div className="leading-tight truncate">
            <div className="font-bold text-sm tracking-tight flex items-center gap-2">
              <span>SiPerangkat AI</span>
              <span className="sipa-badge-fun text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                By Pa Anzar
              </span>
            </div>
            <div className="text-[11px] opacity-85 truncate">
              {identitas.namaSekolah} • {identitas.kelas} ({identitas.fase}) • {identitas.mapel}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="hidden md:inline-block px-2.5 py-1 rounded-md bg-black/20 text-teal-100 font-mono text-[11px]">
            {wibClock}
          </span>
          <button type="button" onClick={() => setShowIdentityModal(true)} className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white">
            Identitas & Kop
          </button>
          <button type="button" onClick={() => setShowCoverModal(true)} className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white">
            Cover A4
          </button>
          <button type="button" onClick={saveLocalProject} className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white">
            Simpan
          </button>
          <button type="button" onClick={exportWordDoc} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium">
            Word (.doc)
          </button>
          <button type="button" onClick={() => window.print()} className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white">
            Cetak/PDF
          </button>
          <button
            type="button"
            onClick={toggleFocusMode}
            className={`px-2.5 py-1.5 rounded-lg font-medium ${
              layout.focusMode ? "bg-amber-400 text-slate-950" : "bg-black/25 hover:bg-black/35 text-white"
            }`}
          >
            {layout.focusMode ? "Keluar Fokus" : "Mode Fokus"}
          </button>
          <button
            type="button"
            onClick={() => setDarkChrome((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white"
          >
            {darkChrome ? "Mode Lembut" : "Gelap (Opsi A)"}
          </button>
          <button
            type="button"
            onClick={toggleRightPanel}
            className="px-2.5 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white"
            title="Buka/Tutup Panel AI"
          >
            {layout.showRightPanel ? "AI ▶" : "◀ AI"}
          </button>
        </div>
      </header>

      {/* AREA KERJA 3-ZONA */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* ZONA KIRI: NAVIGASI 9 MODUL */}
        {layout.showLeftPanel && (
          <aside className={`w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r p-3 space-y-3 ${panelClass}`}>
            <div className="text-[11px] uppercase tracking-wider font-semibold opacity-70">
              9 Modul Terintegrasi
            </div>
            <nav className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              {MODULES.map((mod) => {
                const active = activeTab === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveTab(mod.id)}
                    className={`text-left px-3 py-2 rounded-lg text-xs transition-all ${
                      active
                        ? "bg-teal-700 text-white font-semibold shadow-sm"
                        : darkChrome
                        ? "hover:bg-slate-800 text-slate-300"
                        : "hover:bg-teal-50 text-slate-700"
                    }`}
                  >
                    <div className="font-semibold">{mod.code}</div>
                    <div className="text-[10px] opacity-80 truncate hidden lg:block">{mod.name}</div>
                  </button>
                );
              })}
            </nav>

            <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${darkChrome ? "bg-slate-950/70 border-slate-800" : "bg-teal-50/70 border-teal-200"}`}>
              <div className="font-semibold text-teal-500 dark:text-teal-400">Ringkasan Kaldik</div>
              <div>Sem 1: {kaldikSummary.s1.weeks} mg ({kaldikSummary.s1.days} hr)</div>
              <div>Sem 2: {kaldikSummary.s2.weeks} mg ({kaldikSummary.s2.days} hr)</div>
              <div>TP Tersinkron: {tpEntries.length} butir</div>
            </div>
          </aside>
        )}

        {/* ZONA TENGAH: KERTAS DOKUMEN UTAMA */}
        <main className="flex-1 min-w-0 p-3 md:p-5 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-3">
            {/* Toolbar Versi & Status */}
            <div className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${panelClass}`}>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setModeVersi("standar")}
                  className={`px-3 py-1.5 rounded-lg ${modeVersi === "standar" ? btnPrimaryClass : btnSecondaryClass}`}
                >
                  Standar Pemerintah
                </button>
                <button
                  type="button"
                  onClick={() => setModeVersi("templat")}
                  className={`px-3 py-1.5 rounded-lg ${modeVersi === "templat" ? btnPrimaryClass : btnSecondaryClass}`}
                >
                  Templat Baku
                </button>
              </div>
              <div className="text-[11px] opacity-80 truncate">{statusMsg}</div>
            </div>

            {/* Kertas Putih Dokumen (Selalu Putih Agar Cetak/PDF Akurat) */}
            <article className="doc-paper bg-white text-slate-900 rounded-xl shadow-md border border-slate-200 p-6 md:p-10 min-h-[720px]">
              <KopSekolah identitas={identitas} />
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleEditorInput}
                className="outline-none prose prose-slate max-w-none text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: docs[activeTab] || "" }}
              />
              <TandaTanganBlok identitas={identitas} />
            </article>
          </div>
        </main>

        {/* ZONA KANAN: PANEL KONTROL KONTEKSTUAL & AI */}
        {layout.showRightPanel && (
          <aside className={`w-full lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-l p-3.5 space-y-4 overflow-y-auto ${panelClass}`}>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Kontrol {MODULES[activeTab].code}
              </div>
              <div className="text-[11px] opacity-75">{MODULES[activeTab].name}</div>
            </div>

            {/* Kontrol Khusus Tab 0: Kaldik */}
            {activeTab === 0 && (
              <div className="space-y-2.5 text-xs">
                <label className="block">
                  <span className="opacity-80">Hari Efektif / Pekan</span>
                  <select
                    value={kaldik.effectiveDaysPerWeek}
                    onChange={(e) => setKaldik({ ...kaldik, effectiveDaysPerWeek: Number(e.target.value) })}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 ${inputClass}`}
                  >
                    <option value={5}>5 Hari Efektif (Senin–Jumat)</option>
                    <option value={6}>6 Hari Efektif (Senin–Sabtu)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="opacity-80">Mode Minggu Lintas Bulan</span>
                  <select
                    value={kaldik.weekMode}
                    onChange={(e) => setKaldik({ ...kaldik, weekMode: e.target.value })}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 ${inputClass}`}
                  >
                    <option value="majority">Mayoritas Hari</option>
                    <option value="monday">Patokan Senin</option>
                    <option value="per_month">Per Bulan</option>
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={saveGlobalKaldik} className={`py-1.5 px-2 rounded-lg ${btnPrimaryClass}`}>
                    Simpan sbg Kaldik Global
                  </button>
                  <button type="button" onClick={loadGlobalKaldik} className={`py-1.5 px-2 rounded-lg ${btnSecondaryClass}`}>
                    Muat Kaldik Global
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={exportKaldikJson} className={`py-1.5 px-2 rounded-lg ${btnSecondaryClass}`}>
                    Ekspor JSON
                  </button>
                  <label className={`py-1.5 px-2 rounded-lg text-center cursor-pointer ${btnSecondaryClass}`}>
                    Impor JSON
                    <input type="file" accept=".json" onChange={importKaldikJson} className="hidden" />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHolidayPresets((v) => !v)}
                  className={`w-full py-1.5 px-2 rounded-lg ${btnSecondaryClass}`}
                >
                  {showHolidayPresets ? "Sembunyikan Libur 2026–2027" : "Preset Libur Nasional 2026–2027"}
                </button>
                {showHolidayPresets && (
                  <ul className="text-[11px] space-y-1 p-2 rounded-lg border border-teal-500/30">
                    {HOLIDAY_PRESETS_2026_2027.map((h) => (
                      <li key={h.date}>• {h.date}: {h.name}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Kontrol Khusus Tab 3: Prota */}
            {activeTab === 3 && (
              <div className="space-y-2 text-xs">
                <label className="block">
                  <span className="opacity-80">Input TP Manual Semester 1</span>
                  <textarea
                    rows={2}
                    value={manualProtaS1}
                    onChange={(e) => setManualProtaS1(e.target.value)}
                    className={`mt-1 w-full rounded-lg border p-2 ${inputClass}`}
                  />
                </label>
                <label className="block">
                  <span className="opacity-80">Input TP Manual Semester 2</span>
                  <textarea
                    rows={2}
                    value={manualProtaS2}
                    onChange={(e) => setManualProtaS2(e.target.value)}
                    className={`mt-1 w-full rounded-lg border p-2 ${inputClass}`}
                  />
                </label>
              </div>
            )}

            {/* Kontrol Khusus Tab 5: KKTP */}
            {activeTab === 5 && (
              <div className="space-y-1.5 text-xs">
                <div className="opacity-80">Pendekatan KKTP (Tegas Terpisah)</div>
                {[
                  ["rubrik", "Rubrik Penilaian"],
                  ["deskripsi", "Deskripsi Kriteria"],
                  ["interval", "Interval Nilai"],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setKktpMode(val)}
                    className={`w-full text-left px-3 py-2 rounded-lg ${kktpMode === val ? btnPrimaryClass : btnSecondaryClass}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {/* Kontrol Khusus Tab 6 & 7: TP Acuan + LKPD 3D */}
            {(activeTab === 6 || activeTab === 7) && (
              <div className="space-y-2 text-xs">
                <label className="block">
                  <span className="opacity-80">TP Acuan (dari 1. TP)</span>
                  <select
                    value={tpAcuan}
                    onChange={(e) => setTpAcuan(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 ${inputClass}`}
                  >
                    {tpOptions.length === 0 && <option value="">Belum ada TP terdeteksi</option>}
                    {tpOptions.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
                {activeTab === 7 && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={lkpd3d} onChange={(e) => setLkpd3d(e.target.checked)} />
                    <span>Aktifkan opsi ilustrasi 3D & diferensiasi</span>
                  </label>
                )}
              </div>
            )}

            {/* Unggah Templat Baku */}
            <div className="space-y-1.5 text-xs">
              <button
                type="button"
                onClick={() => templateFileInputRef.current?.click()}
                className={`w-full py-1.5 px-2.5 rounded-lg ${btnSecondaryClass}`}
              >
                Unggah Templat Baku (.html/.txt)
              </button>
              <input
                ref={templateFileInputRef}
                type="file"
                accept=".html,.htm,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => {
                    setDocs((prev) => ({ ...prev, [activeTab]: String(r.result || "") }));
                    setModeVersi("templat");
                    setStatusMsg(`Templat dimuat: ${f.name}`);
                  };
                  r.readAsText(f);
                }}
              />
            </div>

            {/* API Key & Susun AI */}
            <div className="space-y-2 text-xs border-t border-slate-700/40 pt-3">
              <label className="block">
                <span className="opacity-80">Gemini API Key</span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIza..."
                  className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 ${inputClass}`}
                />
              </label>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateAI}
                className={`w-full py-2 px-3 rounded-lg ${btnPrimaryClass} disabled:opacity-60`}
              >
                {isGenerating ? "Menyusun..." : `Susun AI (${MODULES[activeTab].code})`}
              </button>

              <label className="block">
                <span className="opacity-80">Revisi AI Cepat</span>
                <textarea
                  rows={2}
                  value={revisiPrompt}
                  onChange={(e) => setRevisiPrompt(e.target.value)}
                  placeholder="Contoh: Perjelas rubrik & tambah contoh lokal..."
                  className={`mt-1 w-full rounded-lg border p-2 ${inputClass}`}
                />
              </label>
            </div>
          </aside>
        )}
      </div>

      {/* MODAL IDENTITAS & KOP (OPSI A KONTRAST TINGGI) */}
      {showIdentityModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-2xl border p-5 space-y-4 max-h-[90vh] overflow-y-auto ${panelClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Pengaturan Identitas & KOP Sekolah</h3>
              <button type="button" onClick={() => setShowIdentityModal(false)} className="px-2.5 py-1 rounded bg-slate-700 text-white text-xs">
                Tutup
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span>Nama Sekolah</span>
                <input value={identitas.namaSekolah} onChange={(e) => setIdentitas({ ...identitas, namaSekolah: e.target.value })} className={`mt-1 w-full rounded border px-2.5 py-1.5 ${inputClass}`} />
              </label>
              <label className="block">
                <span>Mapel / Fase / Kelas</span>
                <div className="grid grid-cols-3 gap-1.5 mt-1">
                  <input value={identitas.mapel} onChange={(e) => setIdentitas({ ...identitas, mapel: e.target.value })} className={`rounded border px-2 py-1.5 ${inputClass}`} />
                  <input value={identitas.fase} onChange={(e) => setIdentitas({ ...identitas, fase: e.target.value })} className={`rounded border px-2 py-1.5 ${inputClass}`} />
                  <input value={identitas.kelas} onChange={(e) => setIdentitas({ ...identitas, kelas: e.target.value })} className={`rounded border px-2 py-1.5 ${inputClass}`} />
                </div>
              </label>
              <label className="block md:col-span-2">
                <span>Alamat Sekolah</span>
                <input value={identitas.alamatSekolah} onChange={(e) => setIdentitas({ ...identitas, alamatSekolah: e.target.value })} className={`mt-1 w-full rounded border px-2.5 py-1.5 ${inputClass}`} />
              </label>
              <label className="block">
                <span>JP Semester 1</span>
                <input type="number" value={identitas.jpS1} onChange={(e) => setIdentitas({ ...identitas, jpS1: Number(e.target.value) })} className={`mt-1 w-full rounded border px-2.5 py-1.5 ${inputClass}`} />
              </label>
              <label className="block">
                <span>JP Semester 2</span>
                <input type="number" value={identitas.jpS2} onChange={(e) => setIdentitas({ ...identitas, jpS2: Number(e.target.value) })} className={`mt-1 w-full rounded border px-2.5 py-1.5 ${inputClass}`} />
              </label>
              <div className="md:col-span-2 flex flex-wrap gap-1.5">
                {COGNITIVE_PRESETS.map((p) => (
                  <button
                    key={p.level}
                    type="button"
                    onClick={() => setIdentitas({ ...identitas, customKko: p.verbs })}
                    className={`px-2.5 py-1 rounded-lg ${btnSecondaryClass}`}
                  >
                    Preset {p.level}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setShowIdentityModal(false)} className={`px-4 py-2 rounded-lg text-xs ${btnPrimaryClass}`}>
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CETAK SAMPUL / COVER A4 */}
      {showCoverModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white text-slate-900 p-8 shadow-2xl space-y-6">
            <KopSekolah identitas={identitas} />
            <div className="text-center py-10 space-y-2">
              <div className="text-xs uppercase tracking-widest text-teal-700 font-semibold">
                Dokumen Kurikulum Merdeka • Deep Learning
              </div>
              <h2 className="text-2xl font-extrabold">{MODULES[activeTab].name}</h2>
              <div className="text-sm font-semibold">
                Mata Pelajaran: {identitas.mapel} • {identitas.kelas} ({identitas.fase})
              </div>
              <div className="text-xs text-slate-600">Tahun Ajaran {identitas.tahunAjaran}</div>
            </div>
            <TandaTanganBlok identitas={identitas} />
            <div className="flex justify-end gap-2 print:hidden">
              <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium">
                Cetak Cover A4
              </button>
              <button type="button" onClick={() => setShowCoverModal(false)} className="px-4 py-2 rounded-lg bg-slate-200 text-slate-900 text-xs font-medium">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
