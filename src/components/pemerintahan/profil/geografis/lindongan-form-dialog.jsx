"use client";

import { useState, useEffect } from "react";
import {
  X,
  Search,
  UserCheck,
  Loader2,
  MapPin,
  Hash,
  Maximize2,
  CheckCircle2,
} from "lucide-react";

const EMPTY_FORM = {
  nama_lindongan: "",
  nomor_lindongan: "",
  nik_kepala_lindongan: "",
  luas_wilayah_ha: "",
  keterangan: "",
};

export default function LindonganFormDialog({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
  sebutanWilayah = "Lindongan",
}) {
  const isEditMode = Boolean(initialData?.id);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sinkronkan form saat modal dibuka atau mode tambah/edit berubah
  useEffect(() => {
    if (!isOpen) return;

    setErrorMsg("");
    if (initialData) {
      setFormData({
        nama_lindongan: initialData.nama_lindongan || "",
        nomor_lindongan:
          initialData.nomor_lindongan !== undefined &&
          initialData.nomor_lindongan !== null
            ? String(initialData.nomor_lindongan)
            : "",
        nik_kepala_lindongan: initialData.nik_kepala_lindongan || "",
        luas_wilayah_ha:
          initialData.luas_wilayah_ha !== undefined &&
          initialData.luas_wilayah_ha !== null
            ? String(initialData.luas_wilayah_ha)
            : "",
        keterangan: initialData.keterangan || "",
      });

      const existingCitizen =
        initialData.kepala_lindongan ||
        (initialData.nik_kepala_lindongan
          ? {
              nik: initialData.nik_kepala_lindongan,
              nama_lengkap:
                initialData.nama_kepala || "Kepala Wilayah Terpilih",
              no_hp: initialData.no_hp_kepala || null,
              alamat: initialData.alamat_kepala || null,
            }
          : null);

      setSelectedCitizen(existingCitizen);
      setSearchQuery(initialData.nik_kepala_lindongan || "");
    } else {
      setFormData(EMPTY_FORM);
      setSelectedCitizen(null);
      setSearchQuery("");
    }
    setSearchResults([]);
  }, [isOpen, initialData]);

  // Pencarian penduduk berdasarkan NIK atau Nama Lengkap (debounced)
  useEffect(() => {
    if (!isOpen) return;

    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    // Jika input sama persis dengan NIK warga yang sudah dipilih, tidak perlu buka daftar ulang
    if (
      selectedCitizen &&
      trimmed === String(selectedCitizen.nik || "").trim()
    ) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/pemerintahan/profil/geografis/penduduk-search?q=${encodeURIComponent(
            trimmed,
          )}`,
        );
        const json = await res.json();
        if (!cancelled && json.success && Array.isArray(json.data)) {
          setSearchResults(json.data);
        }
      } catch (err) {
        console.error("Gagal mencari penduduk:", err);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isOpen, selectedCitizen]);

  if (!isOpen) return null;

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectCitizen = (citizen) => {
    setSelectedCitizen(citizen);
    setFormData((prev) => ({
      ...prev,
      nik_kepala_lindongan: citizen.nik || "",
    }));
    setSearchQuery(citizen.nik || "");
    setSearchResults([]);
    setErrorMsg("");
  };

  const handleClearCitizen = () => {
    setSelectedCitizen(null);
    setFormData((prev) => ({ ...prev, nik_kepala_lindongan: "" }));
    setSearchQuery("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const namaTrimmed = formData.nama_lindongan.trim();
    const nomorInt = Number(formData.nomor_lindongan);
    const nikTrimmed = String(
      formData.nik_kepala_lindongan || selectedCitizen?.nik || "",
    ).trim();

    if (!namaTrimmed) {
      setErrorMsg(`Nama ${sebutanWilayah} wajib diisi.`);
      return;
    }

    if (!Number.isInteger(nomorInt) || nomorInt <= 0) {
      setErrorMsg(`Nomor ${sebutanWilayah} wajib berupa angka bulat positif.`);
      return;
    }

    if (!nikTrimmed) {
      setErrorMsg(
        `Silakan pilih Kepala ${sebutanWilayah} melalui pencarian NIK atau Nama.`,
      );
      return;
    }

    const luasNum =
      formData.luas_wilayah_ha === "" || formData.luas_wilayah_ha === null
        ? null
        : Number(formData.luas_wilayah_ha);

    if (luasNum !== null && (Number.isNaN(luasNum) || luasNum < 0)) {
      setErrorMsg(
        "Luas wilayah harus berupa angka lebih besar atau sama dengan 0.",
      );
      return;
    }

    setSubmitting(true);

    const payload = {
      nama_lindongan: namaTrimmed,
      nomor_lindongan: nomorInt,
      nik_kepala_lindongan: nikTrimmed,
      luas_wilayah_ha: luasNum,
      keterangan: formData.keterangan?.trim()
        ? formData.keterangan.trim()
        : null,
    };

    try {
      const endpoint = isEditMode
        ? `/api/pemerintahan/profil/geografis/lindongan/${initialData.id}`
        : "/api/pemerintahan/profil/geografis/lindongan";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menyimpan data.");
      }

      onSuccess?.(json.data, isEditMode);
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs overflow-y-auto z-999">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#D9E7FF] shadow-2xl overflow-hidden my-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-[#F4F8FF]/60">
          <div>
            <h2 className="text-base font-black text-[#0B1F4D]">
              {isEditMode
                ? `Edit Data ${sebutanWilayah}`
                : `Tambah ${sebutanWilayah} Baru`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelola identitas satuan wilayah bawahan dan relasi NIK Kepala{" "}
              {sebutanWilayah}.
            </p>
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

          {/* Nama & Nomor Lindongan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="nama_lindongan"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Nama {sebutanWilayah} <span className="text-rose-500">*</span>
              </label>
              <input
                id="nama_lindongan"
                type="text"
                name="nama_lindongan"
                value={formData.nama_lindongan}
                onChange={handleFieldChange}
                placeholder={`Contoh: ${sebutanWilayah} I`}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="nomor_lindongan"
                className="flex items-center gap-1 text-xs font-bold text-[#0B1F4D]"
              >
                <Hash className="w-3.5 h-3.5 text-[#155EEF]" />
                <span>
                  Nomor <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                id="nomor_lindongan"
                type="number"
                min="1"
                step="1"
                name="nomor_lindongan"
                value={formData.nomor_lindongan}
                onChange={handleFieldChange}
                placeholder="1"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>
          </div>

          {/* Pencarian NIK / Nama Kepala Lindongan */}
          <div className="space-y-2">
            <label
              htmlFor="search_kepala_lindongan"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>
                Kepala {sebutanWilayah} (Cari NIK / Nama){" "}
                <span className="text-rose-500">*</span>
              </span>
            </label>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="search_kepala_lindongan"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (
                    selectedCitizen &&
                    e.target.value !== selectedCitizen.nik
                  ) {
                    setFormData((prev) => ({
                      ...prev,
                      nik_kepala_lindongan: "",
                    }));
                  }
                }}
                placeholder="Ketik NIK atau nama lengkap penduduk..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
              {searching && (
                <Loader2 className="w-4 h-4 text-[#155EEF] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {/* Dropdown Hasil Pencarian Warga */}
            {searchResults.length > 0 && (
              <div className="rounded-2xl border border-[#D9E7FF] bg-white shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                {searchResults.map((citizen) => (
                  <button
                    key={citizen.nik || citizen.id}
                    type="button"
                    onClick={() => handleSelectCitizen(citizen)}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#F4F8FF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0B1F4D] truncate">
                        {citizen.nama_lengkap || citizen.nama || "-"}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        NIK: {citizen.nik}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#155EEF] shrink-0">
                      Pilih
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Preview Kartu Identitas Warga Terpilih */}
            {selectedCitizen && (
              <div className="rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] p-3.5 flex items-start justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#123B7A]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Kepala {sebutanWilayah} Terpilih</span>
                  </div>
                  <p className="font-bold text-[#0B1F4D]">
                    {selectedCitizen.nama_lengkap ||
                      selectedCitizen.nama ||
                      "-"}
                  </p>
                  <p className="text-[11px] text-slate-600 font-mono">
                    NIK: {selectedCitizen.nik || formData.nik_kepala_lindongan}
                  </p>
                  {(selectedCitizen.no_hp || selectedCitizen.alamat) && (
                    <p className="text-[11px] text-slate-500">
                      {[selectedCitizen.no_hp, selectedCitizen.alamat]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClearCitizen}
                  className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Ganti
                </button>
              </div>
            )}
          </div>

          {/* Luas Wilayah (Ha) */}
          <div className="space-y-1.5">
            <label
              htmlFor="luas_wilayah_ha_lindongan"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Luas Wilayah (Ha)</span>
            </label>
            <div className="relative">
              <input
                id="luas_wilayah_ha_lindongan"
                type="number"
                step="any"
                min="0"
                name="luas_wilayah_ha"
                value={formData.luas_wilayah_ha}
                onChange={handleFieldChange}
                placeholder="Opsional, contoh: 25.5"
                className="w-full px-4 py-2.5 pr-12 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                Ha
              </span>
            </div>
          </div>

          {/* Keterangan / Batas Wilayah */}
          <div className="space-y-1.5">
            <label
              htmlFor="keterangan_lindongan"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Keterangan / Cakupan Wilayah</span>
            </label>
            <textarea
              id="keterangan_lindongan"
              name="keterangan"
              rows={3}
              value={formData.keterangan}
              onChange={handleFieldChange}
              placeholder={`Catatan cakupan area, patokan lokasi, atau batas ${sebutanWilayah}...`}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          {/* Footer Tombol Aksi */}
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
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {submitting
                  ? "Menyimpan..."
                  : isEditMode
                    ? "Simpan Perubahan"
                    : `Simpan ${sebutanWilayah}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
