"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ChevronRight, Loader2, ShieldCheck } from "lucide-react";
import AppFooter from "@/components/layout/app-footer";
import BoundariesEditForm from "@/components/pemerintahan/profil/geografis/boundaries-edit-form";

const GEOGRAFIS_FIELDS = [
  "luas_wilayah_ha",
  "latitude",
  "longitude",
  "batas_utara",
  "batas_selatan",
  "batas_barat",
  "batas_timur",
];

function pickGeografisPayload(source = {}) {
  const payload = {};
  for (const key of GEOGRAFIS_FIELDS) {
    if (source[key] !== undefined) {
      payload[key] = source[key];
    }
  }
  return payload;
}

export default function EditGeografisPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    luas_wilayah_ha: "",
    latitude: "",
    longitude: "",
    batas_utara: "",
    batas_selatan: "",
    batas_barat: "",
    batas_timur: "",
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/pemerintahan/profil/info");
        const json = await res.json();
        if (json.success && json.data) {
          setFormData((prev) => ({
            ...prev,
            ...pickGeografisPayload(json.data),
          }));
        }
      } catch (err) {
        console.error("Gagal memuat data geografis:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const luasNum =
      formData.luas_wilayah_ha === "" || formData.luas_wilayah_ha === null
        ? null
        : Number(formData.luas_wilayah_ha);

    if (luasNum !== null && (Number.isNaN(luasNum) || luasNum < 0)) {
      setMessage({
        type: "error",
        text: "Luas wilayah harus berupa angka lebih besar atau sama dengan 0.",
      });
      return;
    }

    setSaving(true);

    const payload = pickGeografisPayload({
      ...formData,
      luas_wilayah_ha: luasNum,
      latitude: formData.latitude?.trim() ? formData.latitude.trim() : null,
      longitude: formData.longitude?.trim() ? formData.longitude.trim() : null,
      batas_utara: formData.batas_utara?.trim() || "",
      batas_selatan: formData.batas_selatan?.trim() || "",
      batas_barat: formData.batas_barat?.trim() || "",
      batas_timur: formData.batas_timur?.trim() || "",
    });

    try {
      const res = await fetch("/api/pemerintahan/profil/info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal memperbarui data geografis.");
      }

      setMessage({
        type: "success",
        text: "Luas wilayah dan batas teritorial berhasil diperbarui.",
      });

      setTimeout(() => {
        setSaving(false);
        setMessage({ type: "", text: "" });
        router.refresh();
        router.push("/pemerintahan/profil_kampung/geografis");
      }, 900);
    } catch (err) {
      setMessage({
        type: "error",
        text: `Gagal menyimpan: ${err.message}`,
      });
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-9 py-6 space-y-6 animate-pulse bg-[#F4F8FF] min-h-screen">
        <div className="h-24 bg-slate-200 rounded-2xl" />
        <div className="h-44 bg-slate-200 rounded-3xl" />
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="bg-[#F4F8FF] min-h-screen">
      <div className="px-4 sm:px-9 py-6">
        <form onSubmit={handleSubmit} className="space-y-6 pb-12">
          {/* Header Form Edit */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-[#D9E7FF] pb-4">
            <div>
              <nav className="flex items-center gap-1.5 text-xs text-[#5C7499] mb-2 overflow-x-auto whitespace-nowrap">
                <Link
                  href="/pemerintahan/profil_kampung/geografis"
                  className="hover:text-[#155EEF] transition-colors"
                >
                  Profil Kampung
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <Link
                  href="/pemerintahan/profil_kampung/geografis"
                  className="hover:text-[#155EEF] transition-colors"
                >
                  Geografis Kampung
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[#155EEF] font-bold">
                  Edit Luas & Batas
                </span>
              </nav>

              <h1 className="text-2xl mt-2 font-black text-[#0B1F4D] tracking-tight">
                Edit Luas & Batas Wilayah
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbarui luas wilayah, titik koordinat utama, dan batas
                teritorial empat mata angin.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/pemerintahan/profil_kampung/geografis"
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

          {/* Catatan Partial Update */}
          <div className="rounded-2xl bg-white border border-[#D9E7FF] px-4 py-3 flex items-center gap-2.5 text-xs text-[#123B7A]">
            <ShieldCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
            <span>
              Penyimpanan menggunakan pembaruan parsial (
              <strong className="font-bold">partial update</strong>) sehingga
              data identitas, sejarah, dan sub-menu lain tetap aman.
            </span>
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

          {/* Form Utama */}
          <BoundariesEditForm formData={formData} onChange={handleChange} />
        </form>
      </div>

      <AppFooter />
    </div>
  );
}
