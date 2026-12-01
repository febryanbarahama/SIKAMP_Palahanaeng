"use client";

import { useState, useEffect } from "react";
import { X, Save, Loader2, ShieldCheck, Sparkles } from "lucide-react";

export default function VisiMisiEditDialog({
  isOpen,
  onClose,
  onSuccess,
  initialVisi = "",
  initialMisi = "",
}) {
  const [visi, setVisi] = useState("");
  const [misi, setMisi] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    setVisi(typeof initialVisi === "string" ? initialVisi : "");
    setMisi(typeof initialMisi === "string" ? initialMisi : "");
  }, [isOpen, initialVisi, initialMisi]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanVisi = visi.trim();
    const cleanMisi = misi.trim();

    if (!cleanVisi) {
      setErrorMsg("Visi pemerintahan kampung wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      // Partial update khusus kolom visi & misi pada public.profil_desa (id = 1)
      const res = await fetch("/api/pemerintahan/profil/info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visi: cleanVisi,
          misi: cleanMisi,
        }),
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal memperbarui Visi & Misi.");
      }

      onSuccess?.(
        json.data || {
          visi: cleanVisi,
          misi: cleanMisi,
          updated_at: new Date().toISOString(),
        },
      );
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs overflow-y-auto z-999">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#D9E7FF] shadow-2xl overflow-hidden my-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-[#F4F8FF]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0B1F4D]">
                Edit Visi & Misi Pemerintahan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbarui rumusan visi dan poin-poin misi kepemimpinan kampung.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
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
          <div className="rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] px-4 py-3 flex items-center gap-2.5 text-xs text-[#123B7A]">
            <ShieldCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
            <span>
              Pembaruan hanya menyentuh kolom <strong>visi</strong> dan{" "}
              <strong>misi</strong> tanpa mengubah data identitas maupun
              wilayah.
            </span>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Field Visi */}
          <div className="space-y-1.5">
            <label
              htmlFor="visi_input"
              className="text-xs font-bold text-[#0B1F4D]"
            >
              Visi Pemerintahan Kampung <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="visi_input"
              rows={4}
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              placeholder="Tuliskan pernyataan visi utama pemerintahan kampung..."
              required
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-medium text-[#0B1F4D] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          {/* Field Misi */}
          <div className="space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <label
                htmlFor="misi_input"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Misi Pemerintahan Kampung
              </label>
              <span className="text-[11px] text-slate-400">
                Pisahkan setiap poin misi dengan baris baru (Enter)
              </span>
            </div>
            <textarea
              id="misi_input"
              rows={8}
              value={misi}
              onChange={(e) => setMisi(e.target.value)}
              placeholder={
                "Contoh:\nMeningkatkan kualitas pelayanan publik yang transparan dan akuntabel.\nMengoptimalkan potensi ekonomi lokal dan kesejahteraan masyarakat.\nMemperkuat tata kelola pemerintahan kampung berbasis digital."
              }
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-medium text-[#0B1F4D] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          {/* Footer Tombol */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? "Menyimpan..." : "Simpan Visi & Misi"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
