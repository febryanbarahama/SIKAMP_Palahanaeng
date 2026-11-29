"use client";

import { useState, useEffect, useRef } from "react";
import {
  X,
  Upload,
  Loader2,
  Network,
  Image as ImageIcon,
  Calendar,
  FileText,
} from "lucide-react";

const DEFAULT_TITLES = {
  pemerintah_kampung: "Struktur Organisasi Pemerintah Kampung",
  mtk: "Struktur Organisasi Majelis Tua-Tua Kampung (MTK)",
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function StrukturFormDialog({
  isOpen,
  onClose,
  onSuccess,
  defaultUnsur = "pemerintah_kampung",
  initialData = null,
}) {
  const isEditMode = Boolean(initialData?.id);
  const fileInputRef = useRef(null);

  const [unsur, setUnsur] = useState("pemerintah_kampung");
  const [judul, setJudul] = useState("");
  const [periode, setPeriode] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    setSelectedFile(null);

    if (initialData) {
      const initUnsur =
        initialData.unsur || defaultUnsur || "pemerintah_kampung";
      setUnsur(initUnsur);
      setJudul(initialData.judul || DEFAULT_TITLES[initUnsur] || "");
      setPeriode(initialData.periode || "");
      setKeterangan(initialData.keterangan || "");
      setIsActive(
        initialData.is_active !== undefined
          ? Boolean(initialData.is_active)
          : true,
      );
      setPreviewUrl(initialData.gambar_url || "");
    } else {
      const initUnsur = defaultUnsur || "pemerintah_kampung";
      setUnsur(initUnsur);
      setJudul(DEFAULT_TITLES[initUnsur] || "");
      setPeriode("");
      setKeterangan("");
      setIsActive(true);
      setPreviewUrl("");
    }
  }, [isOpen, initialData, defaultUnsur]);

  // Bersihkan object URL saat file berganti / modal ditutup
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleUnsurChange = (nextUnsur) => {
    setUnsur(nextUnsur);
    if (
      !judul.trim() ||
      judul === DEFAULT_TITLES.pemerintah_kampung ||
      judul === DEFAULT_TITLES.mtk
    ) {
      setJudul(DEFAULT_TITLES[nextUnsur] || "");
    }
  };

  const handleFileChange = (e) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg("Format gambar harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg("Ukuran file gambar maksimal 5 MB.");
      return;
    }

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanJudul = judul.trim();
    if (!cleanJudul) {
      setErrorMsg("Judul bagan struktur wajib diisi.");
      return;
    }

    if (cleanJudul.length > 150) {
      setErrorMsg("Judul bagan struktur maksimal 150 karakter.");
      return;
    }

    if (!isEditMode && !selectedFile) {
      setErrorMsg("Silakan unggah file gambar bagan struktur terlebih dahulu.");
      return;
    }

    if (isEditMode && !selectedFile && !previewUrl) {
      setErrorMsg("Gambar bagan struktur tidak boleh kosong.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("unsur", unsur);
      payload.append("judul", cleanJudul);
      payload.append("periode", periode.trim().slice(0, 50));
      payload.append("keterangan", keterangan.trim());
      payload.append("is_active", String(isActive));

      if (selectedFile) {
        payload.append("file", selectedFile);
      } else if (initialData?.gambar_url) {
        payload.append("gambar_url", initialData.gambar_url);
      }

      const endpoint = isEditMode
        ? `/api/pemerintahan/profil/pemerintahan-kampung/struktur/${initialData.id}`
        : "/api/pemerintahan/profil/pemerintahan-kampung/struktur";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        body: payload,
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menyimpan bagan struktur.");
      }

      onSuccess?.(json.data, isEditMode);
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat mengunggah bagan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#D9E7FF] shadow-2xl overflow-hidden my-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-[#F4F8FF]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center shrink-0">
              <Network className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0B1F4D]">
                {isEditMode
                  ? "Perbarui Bagan Struktur Organisasi"
                  : "Upload Bagan Struktur Organisasi"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Unggah gambar bagan dan lengkapi metadata kelembagaan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[82vh] overflow-y-auto"
        >
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Pilihan Unsur Kelembagaan */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#0B1F4D]">
              Unsur Kelembagaan <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  value: "pemerintah_kampung",
                  label: "Pemerintah Kampung",
                  desc: "Bagan SOTK Kapitalaung & Perangkat Kampung",
                },
                {
                  value: "mtk",
                  label: "Majelis Tua-Tua Kampung (MTK)",
                  desc: "Bagan Pimpinan & Anggota MTK",
                },
              ].map((opt) => {
                const active = unsur === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleUnsurChange(opt.value)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? "bg-[#F4F8FF] border-[#155EEF] ring-1 ring-[#155EEF]/30"
                        : "bg-white border-slate-200 hover:border-[#D9E7FF]"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#0B1F4D]">
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Judul & Periode */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="judul_bagan"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Judul Bagan Struktur <span className="text-rose-500">*</span>
              </label>
              <input
                id="judul_bagan"
                type="text"
                maxLength={150}
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Struktur Organisasi Pemerintah Kampung..."
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="periode_bagan"
                className="flex items-center gap-1 text-xs font-bold text-[#0B1F4D]"
              >
                <Calendar className="w-3.5 h-3.5 text-[#155EEF]" />
                <span>Periode Masa Bakti</span>
              </label>
              <input
                id="periode_bagan"
                type="text"
                maxLength={50}
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                placeholder="2024 – 2030"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>
          </div>

          {/* Upload File Gambar Bagan */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs font-bold text-[#0B1F4D]">
              <span>
                File Gambar Bagan{" "}
                {!isEditMode && <span className="text-rose-500">*</span>}
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                JPG, PNG, WebP • Maks. 5 MB
              </span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="rounded-2xl border border-[#D9E7FF] bg-[#F4F8FF]/60 p-4 space-y-3">
                <div className="flex items-center justify-center bg-white rounded-xl border border-[#D9E7FF] p-3 max-h-56 overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Preview Bagan Struktur"
                    className="max-h-48 w-auto object-contain rounded-lg"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 truncate">
                    {selectedFile
                      ? `${selectedFile.name} (${(
                          selectedFile.size /
                          (1024 * 1024)
                        ).toFixed(2)} MB)`
                      : "Menggunakan gambar bagan tersimpan"}
                  </span>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#123B7A] border border-[#D9E7FF] font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#155EEF]" />
                    <span>Pilih Gambar Lain</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className="rounded-2xl border-2 border-dashed border-[#D9E7FF] hover:border-[#155EEF] bg-[#F4F8FF]/50 p-7 text-center space-y-2 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center mx-auto">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-[#0B1F4D]">
                  Klik untuk memilih gambar bagan struktur
                </p>
                <p className="text-[11px] text-slate-500">
                  Disarankan resolusi tinggi agar teks nama & jabatan terbaca
                  jelas
                </p>
              </div>
            )}
          </div>

          {/* Keterangan / Dasar SK */}
          <div className="space-y-1.5">
            <label
              htmlFor="keterangan_bagan"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]"
            >
              <FileText className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Keterangan / Dasar SK Penetapan</span>
            </label>
            <textarea
              id="keterangan_bagan"
              rows={2}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Opsional, contoh: Berdasarkan SK Kapitalaung Nomor ... Tahun ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          {/* Status Aktif */}
          <div className="rounded-2xl bg-[#F4F8FF]/70 border border-[#D9E7FF] px-4 py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#0B1F4D]">
                Jadikan Bagan Aktif di Beranda
              </p>
              <p className="text-[11px] text-slate-500">
                Bagan lama pada unsur yang sama akan otomatis dinonaktifkan.
              </p>
            </div>

            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-[#155EEF] cursor-pointer"
            />
          </div>

          {/* Footer Tombol */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>
                {submitting
                  ? "Mengunggah..."
                  : isEditMode
                    ? "Simpan Perubahan"
                    : "Simpan & Tayangkan Bagan"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
