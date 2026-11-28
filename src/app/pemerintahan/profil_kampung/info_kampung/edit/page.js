"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Share2,
  BookOpen,
  Save,
  ChevronRight,
  Loader2,
} from "lucide-react";

import MediaPanel from "@/components/pemerintahan/profil/info/media-panel";

const INFO_KAMPUNG_FIELDS = [
  "nama_desa",
  "kode_desa",
  "sebutan_wilayah_bawahan",
  "kecamatan",
  "kabupaten",
  "provinsi",
  "kode_pos",
  "alamat_kantor",
  "email_desa",
  "telepon_desa",
  "fb_desa",
  "ig_desa",
  "yt_desa",
  "sejarah_desa",
  "logo_desa",
  "foto_kantor",
];

function pickInfoKampungPayload(source = {}) {
  return INFO_KAMPUNG_FIELDS.reduce((acc, key) => {
    if (source[key] !== undefined) {
      acc[key] = source[key];
    }
    return acc;
  }, {});
}

export default function EditInfoKampungPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("identitas");
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    nama_desa: "",
    kode_desa: "",
    sebutan_wilayah_bawahan: "Lindongan",
    kecamatan: "",
    kabupaten: "",
    provinsi: "",
    kode_pos: "",
    alamat_kantor: "",
    email_desa: "",
    telepon_desa: "",
    fb_desa: "",
    ig_desa: "",
    yt_desa: "",
    sejarah_desa: "",
    logo_desa: "",
    foto_kantor: "",
  });

  useEffect(() => {
    async function fetchProfil() {
      try {
        const res = await fetch("/api/pemerintahan/profil/info");
        const json = await res.json();
        if (json.success && json.data) {
          setFormData((prev) => ({
            ...prev,
            ...pickInfoKampungPayload(json.data),
          }));
        }
      } catch (err) {
        console.error("Exception saat mengambil data profil:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfil();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    const payload = pickInfoKampungPayload(formData);

    try {
      const res = await fetch("/api/pemerintahan/profil/info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setMessage({
        type: "success",
        text: "Perubahan Info Kampung berhasil disimpan!",
      });

      setTimeout(() => {
        setSaving(false);
        setMessage({ type: "", text: "" });
        router.refresh();
        router.push("/pemerintahan/profil_kampung/info_kampung");
      }, 1000);
    } catch (err) {
      setMessage({ type: "error", text: `Gagal menyimpan: ${err.message}` });
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-9 py-6 space-y-6 animate-pulse">
        <div className="h-24 bg-slate-200 rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 bg-slate-200 rounded-3xl" />
          <div className="lg:col-span-8 h-96 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-9 py-6 bg-[#F4F8FF] min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6 pb-16">
        {/* Header Form */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-[#D9E7FF] pb-4">
          <div>
            {/* Breadcrumb Navigation Path */}
            <nav className="flex items-center gap-1.5 text-xs text-[#5C7499] mb-2 overflow-x-auto whitespace-nowrap">
              <Link
                href="/pemerintahan/profil_kampung/info_kampung"
                className="hover:text-[#155EEF] transition-colors"
              >
                Profil Kampung
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <Link
                href="/pemerintahan/profil_kampung/info_kampung"
                className="hover:text-[#155EEF] transition-colors"
              >
                Info Kampung
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[#155EEF] font-bold">
                Edit Info Kampung
              </span>
            </nav>

            <h1 className="text-2xl mt-3 font-black text-[#0B1F4D] tracking-tight">
              Edit Info Kampung
            </h1>
            <p className="text-xs text-slate-500">
              Perbarui identitas resmi, kontak, media sosial, aset visual, dan
              sejarah kampung.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/pemerintahan/profil_kampung/info_kampung"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all"
            >
              Kembali
            </Link>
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
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </div>
        </div>

        {message.text && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Grid Layout Dua Kolom (4 Kolom Media, 8 Kolom Form Tab) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Panel Media */}
          <div className="lg:col-span-4">
            <MediaPanel formData={formData} setFormData={setFormData} />
          </div>

          {/* Kolom Kanan: Card Form dengan Tab */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm overflow-hidden">
              {/* Header Tab Navigation */}
              <div className="flex items-center gap-2 px-6 pt-6 pb-4 border-b border-slate-100 overflow-x-auto bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setActiveTab("identitas")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    activeTab === "identitas"
                      ? "bg-[#155EEF] text-white shadow-md shadow-blue-500/20"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>1. Identitas & Wilayah</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("kontak")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    activeTab === "kontak"
                      ? "bg-[#155EEF] text-white shadow-md shadow-blue-500/20"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>2. Kontak & Media Sosial</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("sejarah")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    activeTab === "sejarah"
                      ? "bg-[#155EEF] text-white shadow-md shadow-blue-500/20"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>3. Narasi Sejarah</span>
                </button>
              </div>

              {/* Body Konten Sesuai Tab Aktif */}
              <div className="p-6 sm:p-8">
                {/* Tab 1: Identitas & Wilayah */}
                {activeTab === "identitas" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Nama Kampung
                      </label>
                      <input
                        type="text"
                        name="nama_desa"
                        value={formData.nama_desa}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Kode Kampung
                      </label>
                      <input
                        type="text"
                        name="kode_desa"
                        value={formData.kode_desa}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Sebutan Wilayah Bawahan
                      </label>
                      <select
                        name="sebutan_wilayah_bawahan"
                        value={formData.sebutan_wilayah_bawahan}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF] bg-white"
                      >
                        <option value="Lindongan">Lindongan</option>
                        <option value="Dusun">Dusun</option>
                        <option value="Kampung">Kampung</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Kode Pos
                      </label>
                      <input
                        type="text"
                        name="kode_pos"
                        maxLength={5}
                        value={formData.kode_pos}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Kecamatan
                      </label>
                      <input
                        type="text"
                        name="kecamatan"
                        value={formData.kecamatan}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Kabupaten
                      </label>
                      <input
                        type="text"
                        name="kabupaten"
                        value={formData.kabupaten}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        name="provinsi"
                        value={formData.provinsi}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700">
                        Alamat Kantor
                      </label>
                      <textarea
                        name="alamat_kantor"
                        rows={3}
                        value={formData.alamat_kantor}
                        onChange={handleChange}
                        placeholder="Masukkan alamat lengkap kantor kampung..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>
                  </div>
                )}

                {/* Tab 2: Kontak & Media Sosial */}
                {activeTab === "kontak" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Email Resmi
                      </label>
                      <input
                        type="email"
                        name="email_desa"
                        value={formData.email_desa}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Telepon / WhatsApp
                      </label>
                      <input
                        type="text"
                        name="telepon_desa"
                        value={formData.telepon_desa}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        URL Facebook
                      </label>
                      <input
                        type="url"
                        name="fb_desa"
                        value={formData.fb_desa}
                        onChange={handleChange}
                        placeholder="https://facebook.com/..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        URL Instagram
                      </label>
                      <input
                        type="url"
                        name="ig_desa"
                        value={formData.ig_desa}
                        onChange={handleChange}
                        placeholder="https://instagram.com/..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700">
                        URL YouTube
                      </label>
                      <input
                        type="url"
                        name="yt_desa"
                        value={formData.yt_desa}
                        onChange={handleChange}
                        placeholder="https://youtube.com/..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                      />
                    </div>
                  </div>
                )}

                {/* Tab 3: Narasi Sejarah */}
                {activeTab === "sejarah" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">
                        Sejarah Kampung
                      </label>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {(formData.sejarah_desa || "").length} karakter
                      </span>
                    </div>
                    <textarea
                      name="sejarah_desa"
                      rows={9}
                      value={formData.sejarah_desa}
                      onChange={handleChange}
                      placeholder="Tuliskan sejarah singkat, asal-usul, atau perkembangan kampung..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#155EEF]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
