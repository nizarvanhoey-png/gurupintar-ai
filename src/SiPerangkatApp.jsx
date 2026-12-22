import React, { useMemo, useState } from "react";

const TABS = [
  { id: "kaldik", label: "0. Kaldik" },
  { id: "tp", label: "1. TP" },
  { id: "atp", label: "2. ATP" },
  { id: "prota", label: "3. Prota" },
  { id: "promes", label: "4. Promes" },
  { id: "kktp", label: "5. KKTP" },
  { id: "rpm", label: "6. RPM / Modul" },
  { id: "lkpd", label: "7. LKPD" },
  { id: "materi", label: "8. Materi" },
];

const CATEGORY_META = {
  libur_nasional: { label: "Libur Nasional", badge: "bg-rose-100 text-rose-800 border-rose-200", hex: "#ffe4e6" },
  libur_semester: { label: "Libur Semester", badge: "bg-amber-100 text-amber-800 border-amber-200", hex: "#fef3c7" },
  asesmen: { label: "Ujian / Asesmen", badge: "bg-indigo-100 text-indigo-800 border-indigo-200", hex: "#e0e7ff" },
  kegiatan: { label: "Kegiatan Sekolah", badge: "bg-emerald-100 text-emerald-800 border-emerald-200", hex: "#d1fae5" },
};

const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function parseAcademicYear(taStr) {
  const match = String(taStr || "").match(/(\d{4})\s*\/\s*(\d{4})/);
  if (!match) return { startYear: 2026, endYear: 2027 };
  const startYear = Number(match[1]);
  const endYear = Number(match[2]);
  if (Number.isNaN(startYear) || Number.isNaN(endYear) || endYear !== startYear + 1) {
    return { startYear: 2026, endYear: 2027 };
  }
  return { startYear, endYear };
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Min, 1=Sen, ..., 6=Sab
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function isEffectiveSchoolDay(date, schoolDaysPerWeek) {
  const day = date.getDay();
  if (schoolDaysPerWeek === 6) return day >= 1 && day <= 6;
  return day >= 1 && day <= 5;
}

function buildKaldikEngine({ academicYear, schoolDaysPerWeek, events, jpPerWeek }) {
  const { startYear, endYear } = parseAcademicYear(academicYear);

  // Peta tanggal -> daftar event yang menutupinya
  const eventMap = new Map();
  for (const ev of events) {
    if (!ev.startDate || !ev.endDate) continue;
    const start = new Date(`${ev.startDate}T00:00:00`);
    const end = new Date(`${ev.endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) continue;

    const cur = new Date(start);
    while (cur <= end) {
      const iso = toISODate(cur);
      const list = eventMap.get(iso) || [];
      list.push(ev);
      eventMap.set(iso, list);
      cur.setDate(cur.getDate() + 1);
    }
  }

  // Susun 12 bulan: Juli..Des (startYear) = Sem 1, Jan..Jun (endYear) = Sem 2
  const monthSpecs = [
    { year: startYear, monthIndex: 6, semester: 1 },
    { year: startYear, monthIndex: 7, semester: 1 },
    { year: startYear, monthIndex: 8, semester: 1 },
    { year: startYear, monthIndex: 9, semester: 1 },
    { year: startYear, monthIndex: 10, semester: 1 },
    { year: startYear, monthIndex: 11, semester: 1 },
    { year: endYear, monthIndex: 0, semester: 2 },
    { year: endYear, monthIndex: 1, semester: 2 },
    { year: endYear, monthIndex: 2, semester: 2 },
    { year: endYear, monthIndex: 3, semester: 2 },
    { year: endYear, monthIndex: 4, semester: 2 },
    { year: endYear, monthIndex: 5, semester: 2 },
  ];

  const months = monthSpecs.map(({ year, monthIndex, semester }) => {
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const daysInMonth = lastDay.getDate();

    const firstMonday = getMondayOfWeek(firstDay);
    const weeks = [];
    const cursor = new Date(firstMonday);

    while (cursor <= lastDay) {
      const weekDays = [];
      let effectiveDaysInMonth = 0;
      let blockedEffectiveDaysInMonth = 0;
      let partialBlockedDays = [];

      for (let i = 0; i < 7; i++) {
        const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + i);
        const inMonth = d.getMonth() === monthIndex && d.getFullYear() === year;
        const iso = toISODate(d);
        const dayEvents = eventMap.get(iso) || [];
        const isEffDay = inMonth && isEffectiveSchoolDay(d, schoolDaysPerWeek);

        if (isEffDay) {
          effectiveDaysInMonth += 1;
          if (dayEvents.length > 0) {
            blockedEffectiveDaysInMonth += 1;
            partialBlockedDays.push({
              iso,
              day: d.getDate(),
              names: dayEvents.map((e) => e.title),
            });
          }
        }

        weekDays.push({
          date: d,
          iso,
          day: d.getDate(),
          inMonth,
          isEffDay,
          events: dayEvents,
        });
      }

      let status = "effective"; // 'effective' | 'non_effective' | 'neutral'
      if (effectiveDaysInMonth === 0) {
        status = "neutral";
      } else if (blockedEffectiveDaysInMonth >= effectiveDaysInMonth) {
        status = "non_effective";
      } else {
        status = "effective";
      }

      weeks.push({
        weekStart: toISODate(cursor),
        days: weekDays,
        effectiveDaysInMonth,
        blockedEffectiveDaysInMonth,
        partialBlockedDays,
        status,
      });

      cursor.setDate(cursor.getDate() + 7);
    }

    const totalWeeks = weeks.filter((w) => w.status !== "neutral").length;
    const nonEffectiveWeeks = weeks.filter((w) => w.status === "non_effective").length;
    const effectiveWeeks = weeks.filter((w) => w.status === "effective").length;
    const partialBlockedDaysCount = weeks.reduce(
      (acc, w) => acc + (w.status === "effective" ? w.blockedEffectiveDaysInMonth : 0),
      0
    );

    return {
      key: `${year}-${monthIndex + 1}`,
      year,
      monthIndex,
      monthName: MONTH_NAMES_ID[monthIndex],
      semester,
      daysInMonth,
      weeks,
      totalWeeks,
      nonEffectiveWeeks,
      effectiveWeeks,
      partialBlockedDaysCount,
    };
  });

  const summarizeSemester = (sem) => {
    const list = months.filter((m) => m.semester === sem);
    const totalWeeks = list.reduce((a, m) => a + m.totalWeeks, 0);
    const nonEffectiveWeeks = list.reduce((a, m) => a + m.nonEffectiveWeeks, 0);
    const effectiveWeeks = list.reduce((a, m) => a + m.effectiveWeeks, 0);
    const partialBlockedDaysCount = list.reduce((a, m) => a + m.partialBlockedDaysCount, 0);
    const jp = effectiveWeeks * (Number(jpPerWeek) || 0);
    return { totalWeeks, nonEffectiveWeeks, effectiveWeeks, partialBlockedDaysCount, jp };
  };

  const sem1 = summarizeSemester(1);
  const sem2 = summarizeSemester(2);

  return {
    academicYear: `${startYear}/${endYear}`,
    schoolDaysPerWeek,
    jpPerWeek: Number(jpPerWeek) || 0,
    months,
    sem1,
    sem2,
    totalJp: sem1.jp + sem2.jp,
  };
}

function buildAiAnalysis(kaldik, schoolInfo, events) {
  const { sem1, sem2, academicYear, schoolDaysPerWeek } = kaldik;
  return [
    `Acuan kalender ${academicYear} (${schoolDaysPerWeek} hari sekolah/minggu) menghasilkan ${sem1.effectiveWeeks} minggu efektif pada Semester 1 (${sem1.jp} JP) dan ${sem2.effectiveWeeks} minggu efektif pada Semester 2 (${sem2.jp} JP).`,
    sem1.partialBlockedDaysCount + sem2.partialBlockedDaysCount > 0
      ? `Terdapat ${sem1.partialBlockedDaysCount + sem2.partialBlockedDaysCount} hari efektif parsial yang terkena agenda sekolah tanpa menutup penuh satu minggu; gunakan slot tersebut untuk penguatan literasi/numerasi atau remedial singkat.`
      : `Belum ada hari efektif parsial yang terpotong agenda; seluruh minggu efektif dapat dipakai penuh sesuai target JP.`,
    `Alokasikan 1–2 minggu efektif menjelang akhir tiap semester untuk asesmen sumatif, pengayaan, dan pelaporan hasil belajar.`,
    events.length === 0
      ? `Tambahkan rentang tanggal libur nasional, MPLS, STS, SAS, dan libur semester agar proyeksi JP makin presisi.`
      : `Pastikan ${events.length} rentang kegiatan yang diinput sudah sesuai SK Dinas/Yayasan ${schoolInfo.schoolName || "sekolah"}.`,
  ];
}

function buildKaldikPrintHtml(kaldik, schoolInfo, events, aiNotes) {
  const monthCards = kaldik.months
    .map((m) => {
      const rows = m.weeks
        .map((w) => {
          const cells = w.days
            .map((d) => {
              const evColor = d.events[0]
                ? CATEGORY_META[d.events[0].category]?.hex || "#f1f5f9"
                : d.inMonth
                ? "#ffffff"
                : "#f8fafc";
              const titleAttr = d.events.map((e) => e.title).join("; ");
              return `<td title="${titleAttr}" style="border:1px solid #cbd5e1;padding:3px;text-align:center;background:${evColor};color:${
                d.inMonth ? "#0f172a" : "#94a3b8"
              };font-size:10px;">${d.day}</td>`;
            })
            .join("");
          const tag =
            w.status === "non_effective"
              ? `<span style="color:#b91c1c;font-weight:700;">T</span>`
              : w.status === "effective"
              ? `<span style="color:#047857;font-weight:700;">E</span>`
              : `<span style="color:#64748b;">-</span>`;
          return `<tr>${cells}<td style="border:1px solid #cbd5e1;padding:3px;text-align:center;font-size:10px;">${tag}</td></tr>`;
        })
        .join("");

      return `
        <div style="break-inside:avoid;border:1px solid #94a3b8;border-radius:6px;padding:6px;">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;margin-bottom:4px;">
            <span>${m.monthName} ${m.year} (Sem ${m.semester})</span>
            <span>E:${m.effectiveWeeks} | T:${m.nonEffectiveWeeks}</span>
          </div>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f1f5f9;font-size:9px;">
                <th>Sen</th><th>Sel</th><th>Rab</th><th>Kam</th><th>Jum</th><th>Sab</th><th>Min</th><th>Ket</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    })
    .join("");

  const eventRows = events.length
    ? events
        .map(
          (e, i) => `
        <tr>
          <td style="border:1px solid #cbd5e1;padding:5px;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;">${e.title}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;">${e.startDate} s.d. ${e.endDate}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;">${CATEGORY_META[e.category]?.label || e.category}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="4" style="border:1px solid #cbd5e1;padding:6px;text-align:center;">Belum ada kegiatan khusus diinput.</td></tr>`;

  return `
    <div style="font-family:Arial,sans-serif;color:#0f172a;padding:16px;">
      <h2 style="margin:0 0 4px;text-align:center;">KALENDER PENDIDIKAN (KALDIK)</h2>
      <p style="margin:0 0 12px;text-align:center;font-size:12px;">
        ${schoolInfo.schoolName || "SD Negeri"} — Tahun Ajaran ${kaldik.academicYear} — Mapel: ${
    schoolInfo.subject || "Mata Pelajaran"
  } (${kaldik.jpPerWeek} JP/minggu, ${kaldik.schoolDaysPerWeek} hari sekolah/minggu)
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:12px;">
        <thead>
          <tr style="background:#e2e8f0;">
            <th style="border:1px solid #94a3b8;padding:6px;">Semester</th>
            <th style="border:1px solid #94a3b8;padding:6px;">Minggu Kalender</th>
            <th style="border:1px solid #94a3b8;padding:6px;">Minggu Tidak Efektif</th>
            <th style="border:1px solid #94a3b8;padding:6px;">Minggu Efektif</th>
            <th style="border:1px solid #94a3b8;padding:6px;">Hari Parsial Terpotong</th>
            <th style="border:1px solid #94a3b8;padding:6px;">Total JP Acuan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border:1px solid #94a3b8;padding:6px;">Semester 1 (Ganjil)</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem1.totalWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem1.nonEffectiveWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem1.effectiveWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem1.partialBlockedDaysCount}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;font-weight:700;">${kaldik.sem1.jp} JP</td>
          </tr>
          <tr>
            <td style="border:1px solid #94a3b8;padding:6px;">Semester 2 (Genap)</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem2.totalWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem2.nonEffectiveWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem2.effectiveWeeks}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;">${kaldik.sem2.partialBlockedDaysCount}</td>
            <td style="border:1px solid #94a3b8;padding:6px;text-align:center;font-weight:700;">${kaldik.sem2.jp} JP</td>
          </tr>
        </tbody>
      </table>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">${monthCards}</div>
      <h3 style="font-size:13px;margin:10px 0 6px;">Daftar Rentang Kegiatan / Hari Penting</h3>
      <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:12px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #cbd5e1;padding:5px;width:40px;">No</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Kegiatan</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Rentang Tanggal</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Kategori</th>
          </tr>
        </thead>
        <tbody>${eventRows}</tbody>
      </table>
      <h3 style="font-size:13px;margin:10px 0 6px;">Analisis & Rancangan Pembelajaran</h3>
      <ul style="font-size:11px;margin:0 0 18px;padding-left:18px;">
        ${aiNotes.map((n) => `<li style="margin-bottom:4px;">${n}</li>`).join("")}
      </ul>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:28px;">
        <div style="text-align:center;width:45%;">
          <p>Mengetahui,<br/>Kepala Sekolah</p>
          <br/><br/>
          <p><strong>${schoolInfo.principalName || "______________________"}</strong></p>
        </div>
        <div style="text-align:center;width:45%;">
          <p>Guru Kelas / Mata Pelajaran</p>
          <br/><br/>
          <p><strong>${schoolInfo.teacherName || "______________________"}</strong></p>
        </div>
      </div>
    </div>
  `;
}

function SyncJpBadge({ kaldik }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
      <span>
        <strong>Acuan Kaldik ({kaldik.academicYear}):</strong> Sem 1 ={" "}
        <strong>{kaldik.sem1.jp} JP</strong> ({kaldik.sem1.effectiveWeeks} mgg efektif) | Sem 2 ={" "}
        <strong>{kaldik.sem2.jp} JP</strong> ({kaldik.sem2.effectiveWeeks} mgg efektif) | Total ={" "}
        <strong>{kaldik.totalJp} JP</strong>
      </span>
      <span className="rounded bg-emerald-700 px-2 py-0.5 font-medium text-white">
        {kaldik.schoolDaysPerWeek} Hari/Mgg · {kaldik.jpPerWeek} JP/Mgg
      </span>
    </div>
  );
}

export default function SiPerangkatApp() {
  const [activeTab, setActiveTab] = useState("kaldik");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [schoolDaysPerWeek, setSchoolDaysPerWeek] = useState(5);
  const [jpPerWeek, setJpPerWeek] = useState(4);

  const [schoolInfo, setSchoolInfo] = useState({
    schoolName: "SD Negeri 01 Harapan",
    subject: "Matematika",
    grade: "Kelas 6",
    teacherName: "Budi Santoso, S.Pd.",
    principalName: "Hj. Ratna Dewi, M.Pd.",
  });

  const [events, setEvents] = useState([
    {
      id: "ev-1",
      title: "MPLS & Penyesuaian Awal Tahun",
      startDate: "2026-07-13",
      endDate: "2026-07-17",
      category: "kegiatan",
    },
    {
      id: "ev-2",
      title: "Sumatif Tengah Semester Ganjil",
      startDate: "2026-09-21",
      endDate: "2026-09-25",
      category: "asesmen",
    },
    {
      id: "ev-3",
      title: "Libur Akhir Semester 1",
      startDate: "2026-12-21",
      endDate: "2027-01-01",
      category: "libur_semester",
    },
  ]);

  const [draftEvent, setDraftEvent] = useState({
    title: "",
    startDate: "2026-08-17",
    endDate: "2026-08-17",
    category: "libur_nasional",
  });

  const [packageDocs, setPackageDocs] = useState({
    kaldik: true,
    tp: true,
    atp: true,
    prota: true,
    promes: true,
  });

  const kaldik = useMemo(
    () => buildKaldikEngine({ academicYear, schoolDaysPerWeek, events, jpPerWeek }),
    [academicYear, schoolDaysPerWeek, events, jpPerWeek]
  );

  const aiNotes = useMemo(() => buildAiAnalysis(kaldik, schoolInfo, events), [kaldik, schoolInfo, events]);
  const printHtml = useMemo(() => buildKaldikPrintHtml(kaldik, schoolInfo, events, aiNotes), [kaldik, schoolInfo, events, aiNotes]);

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!draftEvent.title.trim() || !draftEvent.startDate || !draftEvent.endDate) return;
    if (draftEvent.endDate < draftEvent.startDate) return;
    setEvents((prev) => [
      ...prev,
      { ...draftEvent, id: `ev-${Date.now()}`, title: draftEvent.title.trim() },
    ]);
    setDraftEvent((prev) => ({ ...prev, title: "" }));
  };

  const handleRemoveEvent = (id) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const handleExportDocx = () => {
    const docContent = `<!DOCTYPE html><html><head><meta charset="utf-8"/></head><body>${printHtml}</body></html>`;
    const blob = new Blob([docContent], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Kaldik_${kaldik.academicYear.replace("/", "-")}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    const win = window.open("", "_blank", "width=960,height=720");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Kaldik ${kaldik.academicYear}</title></head><body>${printHtml}</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleExportPackage = () => {
    const selected = Object.entries(packageDocs)
      .filter(([, v]) => v)
      .map(([k]) => k.toUpperCase());
    const bundleHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"/></head><body>
      <h1>PAKET PERANGKAT (${selected.join(" + ")})</h1>
      ${packageDocs.kaldik ? printHtml : ""}
      ${
        ["tp", "atp", "prota", "promes"]
          .filter((k) => packageDocs[k])
          .map(
            (k) => `<div style="page-break-before:always;padding:16px;font-family:Arial,sans-serif;">
              <h2>${k.toUpperCase()} — Acuan Sem 1: ${kaldik.sem1.jp} JP | Sem 2: ${kaldik.sem2.jp} JP</h2>
              <p>Sekolah: ${schoolInfo.schoolName} | Mapel: ${schoolInfo.subject} | Tahun Ajaran: ${kaldik.academicYear}</p>
            </div>`
          )
          .join("")
      }
    </body></html>`;
    const blob = new Blob([bundleHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Paket_Perangkat_${kaldik.academicYear.replace("/", "-")}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">SiPerangkat</h1>
            <p className="text-xs text-slate-500">Fondasi Kaldik → Sinkronisasi JP Otomatis</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(packageDocs).map(([key, checked]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setPackageDocs((prev) => ({ ...prev, [key]: e.target.checked }))}
                />
                {key.toUpperCase()}
              </label>
            ))}
            <button
              type="button"
              onClick={handleExportPackage}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Paket
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {activeTab === "kaldik" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">0. Kalender Pendidikan (Fondasi JP)</h2>
                  <p className="text-xs text-slate-500">
                    Kalender dihitung otomatis dari Juli–Desember (Sem 1) dan Januari–Juni (Sem 2).
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                  >
                    Cetak / PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportDocx}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Ekspor .DOCX
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Tahun Ajaran</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="2026/2027"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Hari Sekolah / Minggu</label>
                  <select
                    value={schoolDaysPerWeek}
                    onChange={(e) => setSchoolDaysPerWeek(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value={5}>5 Hari (Senin–Jumat)</option>
                    <option value={6}>6 Hari (Senin–Sabtu)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">JP / Minggu</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={jpPerWeek}
                    onChange={(e) => setJpPerWeek(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Mata Pelajaran</label>
                  <input
                    type="text"
                    value={schoolInfo.subject}
                    onChange={(e) => setSchoolInfo((p) => ({ ...p, subject: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Nama Sekolah</label>
                  <input
                    type="text"
                    value={schoolInfo.schoolName}
                    onChange={(e) => setSchoolInfo((p) => ({ ...p, schoolName: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold text-slate-500">Semester 1 (Juli–Des)</div>
                  <div className="mt-1 text-2xl font-bold text-slate-900">{kaldik.sem1.jp} JP</div>
                  <div className="mt-1 text-xs text-slate-600">
                    {kaldik.sem1.effectiveWeeks} mgg efektif · {kaldik.sem1.nonEffectiveWeeks} mgg tidak efektif ·{" "}
                    {kaldik.sem1.partialBlockedDaysCount} hari parsial
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold text-slate-500">Semester 2 (Jan–Jun)</div>
                  <div className="mt-1 text-2xl font-bold text-slate-900">{kaldik.sem2.jp} JP</div>
                  <div className="mt-1 text-xs text-slate-600">
                    {kaldik.sem2.effectiveWeeks} mgg efektif · {kaldik.sem2.nonEffectiveWeeks} mgg tidak efektif ·{" "}
                    {kaldik.sem2.partialBlockedDaysCount} hari parsial
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-xs font-semibold text-emerald-700">Total Tahun Ajaran</div>
                  <div className="mt-1 text-2xl font-bold text-emerald-950">{kaldik.totalJp} JP</div>
                  <div className="mt-1 text-xs text-emerald-800">
                    Otomatis tersinkron ke TP, ATP, Prota & Promes
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold">Rentang Tanggal Kegiatan / Hari Penting</h3>
              <p className="mb-3 text-xs text-slate-500">
                Jika seluruh hari efektif dalam 1 minggu tertutup kegiatan, minggu tersebut menjadi{" "}
                <strong>Minggu Tidak Efektif</strong>. Jika hanya sebagian, tetap <strong>Minggu Efektif</strong> dengan catatan hari parsial.
              </p>

              <form onSubmit={handleAddEvent} className="grid gap-3 sm:grid-cols-5">
                <input
                  type="text"
                  required
                  value={draftEvent.title}
                  onChange={(e) => setDraftEvent((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Nama kegiatan (mis. STS, Rapat)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="date"
                  required
                  value={draftEvent.startDate}
                  onChange={(e) => setDraftEvent((p) => ({ ...p, startDate: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  required
                  value={draftEvent.endDate}
                  onChange={(e) => setDraftEvent((p) => ({ ...p, endDate: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={draftEvent.category}
                    onChange={(e) => setDraftEvent((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                  >
                    {Object.entries(CATEGORY_META).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Tambah
                  </button>
                </div>
              </form>

              <div className="mt-4 flex flex-wrap gap-2">
                {events.map((ev) => {
                  const meta = CATEGORY_META[ev.category] || CATEGORY_META.kegiatan;
                  return (
                    <div
                      key={ev.id}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${meta.badge}`}
                    >
                      <span className="font-semibold">{ev.title}</span>
                      <span>
                        ({ev.startDate} s.d. {ev.endDate})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEvent(ev.id)}
                        className="ml-1 font-bold opacity-70 hover:opacity-100"
                        aria-label="Hapus kegiatan"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold">Grid Kalender Tahunan ({kaldik.academicYear})</h3>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">E = Minggu Efektif</span>
                  <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">T = Minggu Tidak Efektif</span>
                  {Object.entries(CATEGORY_META).map(([key, meta]) => (
                    <span key={key} className={`rounded border px-2 py-0.5 ${meta.badge}`}>
                      {meta.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {kaldik.months.map((m) => (
                  <div key={m.key} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span>
                        {m.monthName} {m.year}{" "}
                        <span className="font-normal text-slate-500">(Sem {m.semester})</span>
                      </span>
                      <span className="text-[11px] text-slate-600">
                        E:{m.effectiveWeeks} · T:{m.nonEffectiveWeeks}
                      </span>
                    </div>
                    <table className="w-full border-collapse text-center text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-600">
                          <th className="py-1">Sen</th>
                          <th className="py-1">Sel</th>
                          <th className="py-1">Rab</th>
                          <th className="py-1">Kam</th>
                          <th className="py-1">Jum</th>
                          <th className="py-1">Sab</th>
                          <th className="py-1">Min</th>
                          <th className="py-1">St</th>
                        </tr>
                      </thead>
                      <tbody>
                        {m.weeks.map((w) => (
                          <tr key={w.weekStart}>
                            {w.days.map((d) => {
                              const ev = d.events[0];
                              const style = ev
                                ? { backgroundColor: CATEGORY_META[ev.category]?.hex }
                                : undefined;
                              return (
                                <td
                                  key={d.iso}
                                  style={style}
                                  title={ev ? `${ev.title} (${d.iso})` : d.iso}
                                  className={`border border-slate-100 py-1 ${
                                    d.inMonth ? "text-slate-800" : "bg-slate-50 text-slate-300"
                                  }`}
                                >
                                  {d.day}
                                </td>
                              );
                            })}
                            <td className="border border-slate-100 py-1 font-bold">
                              {w.status === "non_effective" ? (
                                <span className="text-rose-600">T</span>
                              ) : w.status === "effective" ? (
                                <span className="text-emerald-600">E</span>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-2 text-sm font-bold">Analisis & Rancangan Pembelajaran</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-xs text-slate-700">
                {aiNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {activeTab !== "kaldik" && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SyncJpBadge kaldik={kaldik} />
            <h2 className="text-base font-bold">
              {TABS.find((t) => t.id === activeTab)?.label} — {schoolInfo.subject} ({schoolInfo.grade})
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Dokumen ini mengacu langsung pada alokasi <strong>{kaldik.sem1.jp} JP</strong> (Semester 1) dan{" "}
              <strong>{kaldik.sem2.jp} JP</strong> (Semester 2) dari tab <strong>0. Kaldik</strong>. Panel Kaldik lama
              telah dilepas dari tab hilir agar pengaturan kalender terpusat.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
