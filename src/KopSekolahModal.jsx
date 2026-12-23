import React, { useRef } from "react";
import { X, Stamp, Upload, Trash2 } from "lucide-react";

export const DEFAULT_KOP_CONFIG = Object.freeze({
  enabled: true,
  autoApplyOnGenerate: true,
  instansiLine: "PEMERINTAH KABUPATEN / KOTA • DINAS PENDIDIKAN",
  schoolNameOverride: "",
  addressLine: "Jl. Pendidikan No. 1, Kecamatan ..., Kabupaten/Kota ... — Kode Pos .....",
  email: "sekolah@example.sch.id",
  npsn: "",
  nss: "",
  contactLine: "",
  leftLogo: "",   // Logo Dinas (kiri)
  rightLogo: "",  // Logo Sekolah (kanan)
  borderStyle: "double", // "double" | "thick-thin" | "solid" | "none"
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
  const email = (cfg.email || "").trim();
  const npsn = (cfg.npsn || "").trim();
  const nss = (cfg.nss || "").trim();
  const extraContact = (cfg.contactLine || "").trim();

  // Logo Dinas di kiri, Logo Sekolah di kanan (fallback ke schoolLogoDataUrl jika rightLogo kosong)
  const logoDinas = cfg.leftLogo || "";
  const logoSekolah = cfg.rightLogo || fallbackLogo || "";
  const align = cfg.align === "left" ? "left" : "center";
  const fontSize = Math.max(9.5, Math.min(14, Number(cfg.fontSizePt) || 11.5));

  const borderCss =
    cfg.borderStyle === "none"
      ? "border-bottom:none;"
      : cfg.borderStyle === "solid"
      ? "border-bottom:2.5px solid #0f172a;"
      : cfg.borderStyle === "thick-thin"
      ? "border-bottom:3px solid #0f172a;box-shadow:0 2px 0 0 #ffffff, 0 3.5px 0 0 #0f172a;"
      : "border-bottom:4px double #0f172a;";

  const metaParts = [];
  if (npsn) metaParts.push(`NPSN: ${escapeHtml(npsn)}`);
  if (nss) metaParts.push(`NSS: ${escapeHtml(nss)}`);
  const metaLine = metaParts.join("  |  ");

  const contactParts = [];
  if (email) contactParts.push(`Email: ${escapeHtml(email)}`);
  if (extraContact) contactParts.push(escapeHtml(extraContact));
  const contactText = contactParts.join("  |  ");

  const renderLogoCell = (src, alt) => {
    if (!src) {
      return `<td style="width:14%;border:none;padding:2px;"></td>`;
    }
    return `<td style="width:14%;border:none;padding:2px 6px;vertical-align:middle;text-align:center;"><img src="${src}" alt="${escapeHtml(alt)}" style="max-height:72px;max-width:72px;object-fit:contain;display:inline-block;" /></td>`;
  };

  return `
<div class="kop-sekolah-header" data-kop-sekolah="true" style="width:100%;margin:0 auto 14px auto;padding-bottom:8px;${borderCss}font-family:'Times New Roman',Georgia,serif;color:#0f172a;text-align:center;">
  <table style="width:100%;border-collapse:collapse;border:none;margin:0 auto;">
    <tbody>
      <tr>
        ${renderLogoCell(logoDinas, "Logo Dinas")}
        <td style="border:none;padding:2px 10px;vertical-align:middle;text-align:${align};">
          ${instansi ? `<div style="font-size:${(fontSize * 0.92).toFixed(1)}pt;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;line-height:1.25;">${escapeHtml(instansi)}</div>` : ""}
          <div style="font-size:${(fontSize * 1.32).toFixed(1)}pt;font-weight:800;text-transform:uppercase;line-height:1.22;margin:1px 0;">${escapeHtml(schoolTitle)}</div>
          ${address ? `<div style="font-size:${(fontSize * 0.84).toFixed(1)}pt;color:#1e293b;line-height:1.3;">${escapeHtml(address)}</div>` : ""}
          ${contactText ? `<div style="font-size:${(fontSize * 0.8).toFixed(1)}pt;color:#334155;line-height:1.25;">${contactText}</div>` : ""}
          ${metaLine ? `<div style="font-size:${(fontSize * 0.78).toFixed(1)}pt;font-weight:700;color:#0f172a;line-height:1.28;margin-top:1px;">${metaLine}</div>` : ""}
        </td>
        ${renderLogoCell(logoSekolah, "Logo Sekolah")}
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
  const dinasInputRef = useRef(null);
  const sekolahInputRef = useRef(null);

  if (!isOpen) return null;

  const cfg = { ...DEFAULT_KOP_CONFIG, ...(kopConfig || {}) };

  function updateField(key, value) {
    setKopConfig((prev) => ({
      ...DEFAULT_KOP_CONFIG,
      ...(prev || {}),
      [key]: value,
    }));
  }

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
      updateField(side === "dinas" ? "leftLogo" : "rightLogo", dataUrl);
      onNotify?.(
        "success",
        `Logo ${side === "dinas" ? "Dinas" : "Sekolah"} berhasil diunggah.`
      );
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl border space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Stamp className="w-5 h-5 text-teal-600" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Pengaturan Kop Sekolah untuk Semua Dokumen Modul
              </h2>
              <p className="text-[11px] text-slate-500">
                Diposisikan di tengah atas dokumen; otomatis diterapkan saat pratinjau, ekspor Word, dan cetak PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(cfg.enabled)}
              onChange={(e) => updateField("enabled", e.target.checked)}
            />
            Aktifkan Kop Sekolah pada Semua Dokumen
          </label>
          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(cfg.autoApplyOnGenerate)}
              onChange={(e) => updateField("autoApplyOnGenerate", e.target.checked)}
            />
            Otomatis sisipkan saat Generate AI
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* Baris Instansi */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Baris Instansi / Dinas
            </label>
            <input
              type="text"
              value={cfg.instansiLine}
              onChange={(e) => updateField("instansiLine", e.target.value)}
              placeholder="PEMERINTAH KABUPATEN ... • DINAS PENDIDIKAN"
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* Nama Sekolah */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Nama Sekolah
            </label>
            <input
              type="text"
              value={cfg.schoolNameOverride}
              onChange={(e) => updateField("schoolNameOverride", e.target.value)}
              placeholder={namaSekolah || "SD Negeri ..."}
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* Alamat */}
          <div className="md:col-span-2">
            <label className="block font-bold mb-1 text-slate-700">
              Alamat Sekolah
            </label>
            <input
              type="text"
              value={cfg.addressLine}
              onChange={(e) => updateField("addressLine", e.target.value)}
              placeholder="Jl. Pendidikan No. 1, Kec. ..., Kab./Kota ... — Kode Pos ....."
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* Email Sekolah */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Email Sekolah
            </label>
            <input
              type="email"
              value={cfg.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="sekolah@example.sch.id"
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* Kontak Tambahan */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Telepon / Website (Opsional)
            </label>
            <input
              type="text"
              value={cfg.contactLine}
              onChange={(e) => updateField("contactLine", e.target.value)}
              placeholder="Telp. (021) ... | www.sekolah.sch.id"
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* NPSN */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">NPSN</label>
            <input
              type="text"
              value={cfg.npsn}
              onChange={(e) => updateField("npsn", e.target.value)}
              placeholder="Contoh: 20601234"
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* NSS */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">NSS</label>
            <input
              type="text"
              value={cfg.nss}
              onChange={(e) => updateField("nss", e.target.value)}
              placeholder="Contoh: 101280301001"
              className="w-full px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {/* Garis Kop */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Gaya Garis Kop
            </label>
            <select
              value={cfg.borderStyle}
              onChange={(e) => updateField("borderStyle", e.target.value)}
              className="w-full px-2.5 py-1.5 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="double">Garis Ganda (Resmi)</option>
              <option value="thick-thin">Garis Tebal-Tipis (Kedinasan)</option>
              <option value="solid">Garis Tunggal Tebal</option>
              <option value="none">Tanpa Garis</option>
            </select>
          </div>

          {/* Perataan Teks */}
          <div>
            <label className="block font-bold mb-1 text-slate-700">
              Posisi Teks Kop
            </label>
            <select
              value={cfg.align}
              onChange={(e) => updateField("align", e.target.value)}
              className="w-full px-2.5 py-1.5 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="center">Tengah (Direkomendasikan)</option>
              <option value="left">Rata Kiri</option>
            </select>
          </div>

          {/* Upload Logo Dinas */}
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-slate-50">
            <div className="flex items-center gap-2 min-w-0">
              {cfg.leftLogo ? (
                <img
                  src={cfg.leftLogo}
                  alt="Logo Dinas"
                  className="w-9 h-9 object-contain rounded border bg-white p-0.5"
                />
              ) : (
                <div className="w-9 h-9 rounded border border-dashed border-slate-300 bg-white flex items-center justify-center text-[9px] text-slate-400">
                  Dinas
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold text-slate-800 truncate">Logo Dinas (Kiri)</div>
                <div className="text-[10px] text-slate-500">PNG/JPG, maks. 2 MB</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                ref={dinasInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoUpload("dinas", e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => dinasInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border font-bold hover:bg-slate-100"
              >
                <Upload className="w-3.5 h-3.5" />
                Unggah
              </button>
              {cfg.leftLogo && (
                <button
                  type="button"
                  onClick={() => updateField("leftLogo", "")}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  title="Hapus Logo Dinas"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Upload Logo Sekolah */}
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-slate-50">
            <div className="flex items-center gap-2 min-w-0">
              {cfg.rightLogo || schoolLogoDataUrl ? (
                <img
                  src={cfg.rightLogo || schoolLogoDataUrl}
                  alt="Logo Sekolah"
                  className="w-9 h-9 object-contain rounded border bg-white p-0.5"
                />
              ) : (
                <div className="w-9 h-9 rounded border border-dashed border-slate-300 bg-white flex items-center justify-center text-[9px] text-slate-400">
                  Sekolah
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold text-slate-800 truncate">Logo Sekolah (Kanan)</div>
                <div className="text-[10px] text-slate-500">PNG/JPG, maks. 2 MB</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                ref={sekolahInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoUpload("sekolah", e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => sekolahInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border font-bold hover:bg-slate-100"
              >
                <Upload className="w-3.5 h-3.5" />
                Unggah
              </button>
              {cfg.rightLogo && (
                <button
                  type="button"
                  onClick={() => updateField("rightLogo", "")}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  title="Hapus Logo Sekolah"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="border rounded-xl p-4 bg-slate-50">
          <div className="text-[11px] font-bold text-slate-500 mb-2">
            Pratinjau Kop Sekolah (Tengah Atas Dokumen)
          </div>
          <div
            className="bg-white p-4 rounded-lg border overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html:
                buildKopHeaderHtml(cfg, namaSekolah, schoolLogoDataUrl) ||
                "<p class='text-xs text-slate-400 text-center'>Kop sekolah dinonaktifkan</p>",
            }}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200"
          >
            Simpan Pengaturan
          </button>
          {onApplyAll && (
            <button
              type="button"
              onClick={onApplyAll}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"
            >
              Terapkan ke Dokumen Modul
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
