// SiPerangkatUpgrades.jsx — Satu file gabungan untuk di-upload ke GitHub
import React, { useMemo, useRef, useState } from "react";
import {
  KopSekolahModal,
  DEFAULT_KOP_CONFIG,
  buildKopHeaderHtml,
  stripKopFromHtml,
  injectKopIntoDocument,
} from "./KopSekolahModal";

const KKO_LEVEL = {
  C1: ["menyebutkan", "mengidentifikasi", "mendaftar", "mengenal", "menamai"],
  C2: ["menjelaskan", "menguraikan", "meringkas", "membedakan", "menafsirkan"],
  C3: ["menerapkan", "menggunakan", "menghitung", "menentukan", "mendemonstrasikan"],
  C4: ["menganalisis", "membandingkan", "menelaah", "mengaitkan", "menguji"],
  C5: ["mengevaluasi", "menilai", "menyimpulkan", "mengkritisi", "mempertahankan"],
  C6: ["merancang", "menciptakan", "menyusun", "mengembangkan", "merumuskan"],
};

const LEVEL_LABELS = {
  1: "Perlu Bimbingan",
  2: "Cukup",
  3: "Baik",
  4: "Sangat Baik",
};

export function detectKkoLevel(text = "") {
  const lower = String(text).toLowerCase().trim();
  for (const [lvl, verbs] of Object.entries(KKO_LEVEL)) {
    if (verbs.some((v) => lower.includes(v))) return Number(lvl.slice(1));
  }
  return null;
}

export function auditPerangkatAjar({
  kaldik = {},
  prota = {},
  promes = {},
  tpList = [],
  kktpList = [],
  identitas = {},
}) {
  const issues = [];
  const jpKaldik = Number(kaldik?.jpEfektifTotal ?? 0);
  const jpProta = Number(prota?.totalJp ?? 0);
  const jpPromes = Number(promes?.totalJp ?? 0);

  if (jpKaldik > 0 && jpProta !== jpKaldik) {
    issues.push({
      id: "jp-prota-kaldik",
      severity: "ERROR",
      tab: "Prota",
      message: `JP Prota (${jpProta}) tidak sama dengan JP efektif Kaldik (${jpKaldik}).`,
    });
  }
  if (jpProta > 0 && jpPromes !== jpProta) {
    issues.push({
      id: "jp-promes-prota",
      severity: "WARN",
      tab: "Promes",
      message: `Total JP Promes (${jpPromes}) berselisih dari Prota (${jpProta}).`,
    });
  }
  tpList.forEach((tp, idx) => {
    const tpLvl = detectKkoLevel(tp?.teks ?? tp);
    const kktpLvl = detectKkoLevel(kktpList[idx]?.kriteria ?? kktpList[idx]);
    if (tpLvl && kktpLvl && kktpLvl < tpLvl - 1) {
      issues.push({
        id: `kko-${idx}`,
        severity: "WARN",
        tab: "KKTP",
        message: `TP #${idx + 1} (C${tpLvl}) lebih tinggi dari indikator KKTP (C${kktpLvl}).`,
      });
    }
  });
  if (!identitas?.kepalaSekolah || !identitas?.namaSekolah) {
    issues.push({
      id: "identitas-cover",
      severity: "WARN",
      tab: "Cover",
      message: "Nama sekolah atau kepala sekolah belum lengkap untuk cetak Cover A4.",
    });
  }

  return {
    ok: !issues.some((i) => i.severity === "ERROR"),
    errorCount: issues.filter((i) => i.severity === "ERROR").length,
    warnCount: issues.filter((i) => i.severity === "WARN").length,
    issues,
  };
}

export function splitHeavyAssets(state = {}) {
  const { logoBase64 = null, illustrations3D = {}, ...lightState } = state || {};
  return { lightState, assets: { logoBase64, illustrations3D } };
}

export function mergeHeavyAssets(lightState = {}, assets = {}) {
  return {
    ...lightState,
    logoBase64: assets?.logoBase64 ?? lightState.logoBase64 ?? null,
    illustrations3D: {
      ...(lightState.illustrations3D || {}),
      ...(assets?.illustrations3D || {}),
    },
  };
}

export function resolveSyncConflict(localEnv, remoteEnv) {
  if (!remoteEnv) return { status: "use-local", winner: localEnv };
  if (!localEnv) return { status: "use-remote", winner: remoteEnv };
  const localTs = Number(localEnv.updatedAt ?? 0);
  const remoteTs = Number(remoteEnv.updatedAt ?? 0);
  if (remoteTs <= localTs && (remoteEnv.rev ?? 0) <= (localEnv.rev ?? 0)) {
    return { status: "use-local", winner: localEnv };
  }
  const sameDevice = localEnv.deviceId && localEnv.deviceId === remoteEnv.deviceId;
  if (sameDevice && Math.abs(remoteTs - localTs) < 2000) {
    return { status: "use-remote", winner: remoteEnv };
  }
  return { status: "conflict", local: localEnv, remote: remoteEnv };
}

export async function generateViaGateway({
  mode = "proxy",
  proxyUrl = "/api/ai/generate",
  provider = "gemini",
  model,
  prompt,
  byokKey = "",
  signal,
  authToken = "",
}) {
  if (mode === "proxy") {
    const headers = { "Content-Type": "application/json" };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(proxyUrl, {
      method: "POST",
      headers,
      signal,
      body: JSON.stringify({ provider, model, prompt }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error || `Gateway AI gagal (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data.text || "";
  }

  if (!byokKey.trim()) throw new Error("API key BYOK belum diisi.");
  if (provider === "gemini") {
    const targetModel = model || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}:generateContent?key=${encodeURIComponent(byokKey.trim())}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.message || `Gemini API gagal (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  }
  throw new Error(`Provider BYOK "${provider}" belum dikonfigurasi.`);
}

export async function exportPerangkatZip({
  namaPaket = "SiPerangkat_Bundle",
  auditReport,
  documents = [],
}) {
  const wrap = (title, body) =>
    `<!doctype html><html lang="id"><head><meta charset="utf-8"/><title>${title}</title><style>@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;font-size:11pt}table{width:100%;border-collapse:collapse}th,td{border:1px solid #374151;padding:6px 8px}tr{break-inside:avoid}</style></head><body>${body}</body></html>`;

  const files = [
    { name: "audit_report.json", content: JSON.stringify(auditReport, null, 2) },
    ...documents.map((d) => ({
      name: d.filename.endsWith(".html") ? d.filename : `${d.filename}.html`,
      content: wrap(d.title || d.filename, d.html || ""),
    })),
  ];

  const JSZipCtor = typeof window !== "undefined" ? window.JSZip : null;
  let blob;
  let filename;
  let mode;

  if (JSZipCtor) {
    const zip = new JSZipCtor();
    files.forEach((f) => zip.file(f.name, f.content));
    blob = await zip.generateAsync({ type: "blob" });
    filename = `${namaPaket}.zip`;
    mode = "zip";
  } else {
    const combined = files.map((f) => `\n<!-- FILE: ${f.name} -->\n${f.content}`).join("\n");
    blob = new Blob([combined], { type: "text/html;charset=utf-8" });
    filename = `${namaPaket}_bundle.html`;
    mode = "fallback-html";
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { mode, count: files.length };
}

export function SiPerangkatUpgradeSuite({
  state,
  onChangeState,
  onJumpTab,
  documents = [],
  conflict,
  onUseRemote,
  onKeepLocalCopy,
  onDismissConflict,
  aiConfig = { mode: "proxy", provider: "gemini", byokKey: "" },
}) {
  const [subTab, setSubTab] = useState("audit");
  const [totalSoal, setTotalSoal] = useState(10);
  const [aiStatus, setAiStatus] = useState("idle");
  const [aiInfo, setAiInfo] = useState("");
  const [extraHtml, setExtraHtml] = useState("");
  const ctrlRef = useRef(null);

  const audit = useMemo(
    () =>
      auditPerangkatAjar({
        kaldik: state?.kaldik,
        prota: state?.prota,
        promes: state?.promes,
        tpList: state?.tpList || [],
        kktpList: state?.kktpList || [],
        identitas: state?.identitas || {},
      }),
    [state]
  );

  const rubric = useMemo(
    () =>
      (state?.kktpList || []).map((item, i) => {
        const kriteria = typeof item === "string" ? item : item?.kriteria || `Kriteria ${i + 1}`;
        const levelKko = detectKkoLevel(kriteria) || 2;
        return { id: i, kriteria, levelKko };
      }),
    [state?.kktpList]
  );

  const blueprint = useMemo(() => {
    const tps = state?.tpList || [];
    if (!tps.length) return [];
    const base = Math.floor(totalSoal / tps.length);
    let rem = totalSoal % tps.length;
    return tps.map((tp, i) => {
      const teks = typeof tp === "string" ? tp : tp?.teks || `TP ${i + 1}`;
      const lvl = detectKkoLevel(teks) || 2;
      const jumlah = base + (rem-- > 0 ? 1 : 0);
      return { no: i + 1, teks, level: `C${lvl}`, jumlah };
    });
  }, [state?.tpList, totalSoal]);

  const runSectionAi = async (prompt, onDone) => {
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setAiStatus("running");
    setAiInfo("Memproses...");
    try {
      const text = await generateViaGateway({ ...aiConfig, prompt, signal: ctrl.signal });
      onDone?.(text);
      setAiStatus("done");
      setAiInfo(`Selesai (~${Math.ceil(text.length / 4)} tok)`);
    } catch (err) {
      if (err?.name === "AbortError") {
        setAiStatus("idle");
        setAiInfo("Dibatalkan.");
        return;
      }
      setAiStatus("error");
      setAiInfo(err?.message || "Gagal.");
    }
  };

  const handleExport = async () => {
    const kopCfg = state?.kopConfig || loadKopConfig();
    const schoolName = state?.identitas?.namaSekolah || "";
    const logoFallback = state?.logoBase64 || "";
    const baseDocs = extraHtml
      ? [...documents, { filename: "10_Rubrik_Kisi_Kisi.html", title: "Rubrik", html: stripKopFromHtml(extraHtml) }]
      : documents;
    const docs = applyKopToDocuments(baseDocs, kopCfg, schoolName, logoFallback);
    return exportPerangkatZip({ namaPaket: "SiPerangkat_Bundle", auditReport: audit, documents: docs });
  };

  return (
    <div className="my-3 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
      {conflict && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-amber-950">
          <span>Konflik sinkronisasi cloud vs lokal terdeteksi.</span>
          <div className="flex gap-2">
            <button type="button" onClick={onUseRemote} className="rounded bg-amber-900 px-2.5 py-1 text-white">
              Pakai Cloud
            </button>
            <button type="button" onClick={onKeepLocalCopy} className="rounded border border-amber-400 bg-white px-2.5 py-1">
              Simpan Salinan
            </button>
            {onDismissConflict && (
              <button type="button" onClick={onDismissConflict} className="underline">
                Tutup
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${audit.ok ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {audit.ok ? "Audit Lulus" : `${audit.errorCount} Error JP`}
          </span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
            {audit.warnCount} Peringatan
          </span>
          {["audit", "rubrik", "kisi", "ai"].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSubTab(k)}
              className={`rounded px-2.5 py-1 font-medium ${subTab === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {k.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SiPerangkatKopIntegration
            kopConfig={state?.kopConfig}
            onChangeKopConfig={(updater) =>
              onChangeState?.((prev) => {
                const base = { ...DEFAULT_KOP_CONFIG, ...(prev?.kopConfig || {}) };
                const nextKop = typeof updater === "function" ? updater(base) : { ...base, ...(updater || {}) };
                return { ...(prev || {}), kopConfig: nextKop };
              })
            }
            namaSekolah={state?.identitas?.namaSekolah || ""}
            schoolLogoDataUrl={state?.logoBase64 || ""}
            documents={documents}
            onApplyDocuments={(updatedDocs) =>
              onChangeState?.((prev) => ({ ...(prev || {}), documentsWithKop: updatedDocs }))
            }
          />
          <button type="button" onClick={handleExport} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">
            Export ZIP / Bundle
          </button>
        </div>
      </div>

      {subTab === "audit" && (
        <ul className="mt-3 space-y-1.5 border-t pt-2.5">
          {audit.issues.length === 0 ? (
            <li className="text-emerald-700">Semua cek JP & KKO konsisten.</li>
          ) : (
            audit.issues.map((it) => (
              <li key={it.id} className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1.5">
                <span><strong>[{it.severity}]</strong> {it.message}</span>
                {onJumpTab && (
                  <button type="button" onClick={() => onJumpTab(it.tab)} className="rounded border bg-white px-2 py-0.5">
                    Buka {it.tab}
                  </button>
                )}
              </li>
            ))
          )}
        </ul>
      )}

      {subTab === "rubrik" && (
        <div className="mt-3 overflow-x-auto border-t pt-2.5">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border p-1.5 text-left">Kriteria</th>
                <th className="border p-1.5">KKO</th>
                {[1, 2, 3, 4].map((l) => (
                  <th key={l} className="border p-1.5">{l}. {LEVEL_LABELS[l]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rubric.map((r) => (
                <tr key={r.id}>
                  <td className="border p-1.5">{r.kriteria}</td>
                  <td className="border p-1.5 text-center">C{r.levelKko}</td>
                  {[1, 2, 3, 4].map((l) => (
                    <td key={l} className="border p-1.5 text-slate-600">Indikator level {l}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            onClick={() => setExtraHtml(`<h2>Rubrik</h2><p>${rubric.length} kriteria</p>`)}
            className="mt-2 rounded border px-2.5 py-1"
          >
            Sertakan ke Bundle
          </button>
        </div>
      )}

      {subTab === "kisi" && (
        <div className="mt-3 border-t pt-2.5">
          <label className="mr-2">Jumlah soal:</label>
          <input type="number" min={1} value={totalSoal} onChange={(e) => setTotalSoal(Math.max(1, Number(e.target.value) || 1))} className="w-16 rounded border px-2 py-0.5" />
          <ul className="mt-2 space-y-1">
            {blueprint.map((b) => (
              <li key={b.no} className="rounded bg-slate-50 px-2 py-1">#{b.no} ({b.level}, {b.jumlah} soal) — {b.teks}</li>
            ))}
          </ul>
        </div>
      )}

      {subTab === "ai" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-2.5">
          <button
            type="button"
            onClick={() =>
              runSectionAi("Susun ringkasan RPM singkat.", (txt) =>
                onChangeState?.((prev) => ({ ...prev, rpmKegiatanInti: txt }))
              )
            }
            className="rounded bg-slate-900 px-3 py-1 text-white"
          >
            {aiStatus === "error" ? "Retry Seksi AI" : "Generate Seksi AI"}
          </button>
          {aiStatus === "running" && (
            <button type="button" onClick={() => ctrlRef.current?.abort()} className="rounded border border-rose-300 px-2 py-1 text-rose-700">
              Batal
            </button>
          )}
          <span className="text-slate-600">{aiInfo}</span>
        </div>
      )}
    </div>
  );
}


const KOP_STORAGE_KEY = "siperangkat_kop_config_v1";

export function loadKopConfig() {
  if (typeof window === "undefined") return { ...DEFAULT_KOP_CONFIG };
  try {
    const raw = window.localStorage.getItem(KOP_STORAGE_KEY);
    return raw ? { ...DEFAULT_KOP_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_KOP_CONFIG };
  } catch {
    return { ...DEFAULT_KOP_CONFIG };
  }
}

export function saveKopConfig(cfg) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KOP_STORAGE_KEY, JSON.stringify({ ...DEFAULT_KOP_CONFIG, ...(cfg || {}) }));
  } catch {
    // Abaikan error kuota storage
  }
}

export function applyKopToDocuments(documents = [], kopConfig, namaSekolah = "", fallbackLogo = "") {
  return (documents || []).map((d) => ({
    ...d,
    html: injectKopIntoDocument(d?.html || "", kopConfig, namaSekolah, fallbackLogo),
  }));
}

export function SiPerangkatKopIntegration({
  kopConfig,
  onChangeKopConfig,
  namaSekolah = "",
  schoolLogoDataUrl = "",
  documents = [],
  onApplyDocuments,
  onNotify,
  buttonLabel = "Kop Sekolah",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const cfg = { ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) };

  const handleUpdateConfig = (updater) => {
    onChangeKopConfig?.((prev) => {
      const base = { ...DEFAULT_KOP_CONFIG, ...(prev || {}) };
      const next = typeof updater === "function" ? updater(base) : { ...base, ...(updater || {}) };
      saveKopConfig(next);
      return next;
    });
  };

  const handleApplyAll = () => {
    if (onApplyDocuments) {
      onApplyDocuments(applyKopToDocuments(documents, cfg, namaSekolah, schoolLogoDataUrl));
    }
    setIsOpen(false);
    onNotify?.("success", "Kop Sekolah diterapkan ke dokumen yang tersedia.");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-lg border border-teal-600 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100"
      >
        {buttonLabel} ({cfg.enabled ? "Aktif" : "Mati"})
      </button>

      <KopSekolahModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        kopConfig={cfg}
        setKopConfig={handleUpdateConfig}
        namaSekolah={namaSekolah}
        schoolLogoDataUrl={schoolLogoDataUrl}
        onApplyAll={documents.length ? handleApplyAll : undefined}
        onNotify={onNotify}
      />
    </>
  );
}
