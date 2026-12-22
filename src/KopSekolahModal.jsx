import React, { useRef } from "react";
import { X, Stamp } from "lucide-react";

export const DEFAULT_KOP_CONFIG = Object.freeze({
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

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildKopHeaderHtml(kopConfig, namaSekolah, fallbackLogo = "") {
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

export function stripKopFromHtml(htmlString) {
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

export function injectKopIntoDocument(htmlString, kopConfig, namaSekolah, fallbackLogo = "") {
  const cleanBody = stripKopFromHtml(htmlString || "");
  if (!cleanBody) return "";
  const kopHtml = buildKopHeaderHtml(kopConfig, namaSekolah, fallbackLogo);
  if (!kopHtml) return cleanBody;
  return `${kopHtml}\n${cleanBody}`;
}

export function KopSekolahModal({
  isOpen,
  onClose,
  kopConfig,
  setKopConfig,
  namaSekolah,
  schoolLogoDataUrl = "",
  onApplyAll,
  onNotify,
}) {
  const leftInputRef = useRef(null);
  const rightInputRef = useRef(null);

  if (!isOpen) return null;

  const cfg = { ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) };

  function handleLogoUpload(side, e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.("error", "Ukuran logo maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setKopConfig((prev) => ({
        ...DEFAULT_KOP_CONFIG,
        ...(prev || {}),
        [side === "left" ? "leftLogo" : "rightLogo"]: dataUrl,
      }));
      onNotify?.("success", `Logo ${side === "left" ? "kiri" : "kanan"} kop sekolah berhasil diunggah.`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl border space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Stamp className="w-4 h-4 text-teal-600" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Pengaturan Kop Sekolah Global</h2>
              <p className="text-[11px] text-slate-500">
                Terpisah dari isi dokumen; otomatis disisipkan saat pratinjau, ekspor Word, dan cetak PDF.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={Boolean(cfg.enabled)}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, enabled: e.target.checked }))}
            />
            Aktifkan Kop Sekolah pada Dokumen
          </label>
          <label className="inline-flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(cfg.autoApplyOnGenerate)}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, autoApplyOnGenerate: e.target.checked }))}
            />
            Otomatis sisipkan saat Generate AI
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-bold mb-1">Baris Instansi / Dinas</label>
            <input
              type="text"
              value={cfg.instansiLine}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, instansiLine: e.target.value }))}
              className="w-full px-2.5 py-1.5 border rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Nama Sekolah (Kosongkan = Ikuti Identitas)</label>
            <input
              type="text"
              value={cfg.schoolNameOverride}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, schoolNameOverride: e.target.value }))}
              placeholder={namaSekolah || "SD Negeri ..."}
              className="w-full px-2.5 py-1.5 border rounded-lg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-bold mb-1">Alamat Sekolah</label>
            <input
              type="text"
              value={cfg.addressLine}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, addressLine: e.target.value }))}
              className="w-full px-2.5 py-1.5 border rounded-lg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-bold mb-1">Kontak (Telepon / Email / Website)</label>
            <input
              type="text"
              value={cfg.contactLine}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, contactLine: e.target.value }))}
              className="w-full px-2.5 py-1.5 border rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Gaya Garis Bawah</label>
            <select
              value={cfg.borderStyle}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, borderStyle: e.target.value }))}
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
              value={cfg.align}
              onChange={(e) => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, align: e.target.value }))}
              className="w-full px-2.5 py-1.5 border rounded-lg bg-white"
            >
              <option value="center">Tengah</option>
              <option value="left">Rata Kiri</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input ref={leftInputRef} type="file" accept="image/*" onChange={(e) => handleLogoUpload("left", e)} className="hidden" />
            <button type="button" onClick={() => leftInputRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-slate-100 border font-bold">
              Logo Kiri
            </button>
            {cfg.leftLogo && (
              <button type="button" onClick={() => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, leftLogo: "" }))} className="text-rose-600 font-semibold">
                Hapus
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input ref={rightInputRef} type="file" accept="image/*" onChange={(e) => handleLogoUpload("right", e)} className="hidden" />
            <button type="button" onClick={() => rightInputRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-slate-100 border font-bold">
              Logo Kanan
            </button>
            {cfg.rightLogo && (
              <button type="button" onClick={() => setKopConfig((p) => ({ ...DEFAULT_KOP_CONFIG, ...p, rightLogo: "" }))} className="text-rose-600 font-semibold">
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
              __html:
                buildKopHeaderHtml(cfg, namaSekolah, schoolLogoDataUrl) ||
                "<p class='text-xs text-slate-400'>Kop dinonaktifkan</p>",
            }}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t">
          <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100">
            Simpan Pengaturan
          </button>
          {onApplyAll && (
            <button type="button" onClick={onApplyAll} className="px-4 py-2 rounded-lg text-xs font-bold bg-teal-600 text-white">
              Terapkan ke Dokumen Aktif (Ikuti Kunci)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
