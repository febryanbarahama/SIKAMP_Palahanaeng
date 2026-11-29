"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Edit3, Map } from "lucide-react";
import AppFooter from "@/components/layout/app-footer";
import AreaSummaryCard from "@/components/pemerintahan/profil/geografis/area-summary-card";
import OrbitasiCard from "@/components/pemerintahan/profil/geografis/orbitasi-card";
import BoundariesCompass from "@/components/pemerintahan/profil/geografis/boundaries-compass";
import LindonganSection from "@/components/pemerintahan/profil/geografis/lindongan-section";
import LindonganFormDialog from "@/components/pemerintahan/profil/geografis/lindongan-form-dialog";

export default function GeografisKampungPage() {
  const [profil, setProfil] = useState({});
  const [lindonganList, setLindonganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLindongan, setEditingLindongan] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadGeografisData = useCallback(async () => {
    try {
      const [profilRes, lindonganRes] = await Promise.allSettled([
        fetch("/api/pemerintahan/profil/info"),
        fetch("/api/pemerintahan/profil/geografis/lindongan"),
      ]);

      if (profilRes.status === "fulfilled" && profilRes.value.ok) {
        const profilJson = await profilRes.value.json();
        if (profilJson.success && profilJson.data) {
          setProfil(profilJson.data);
        }
      }

      if (lindonganRes.status === "fulfilled" && lindonganRes.value.ok) {
        const lindonganJson = await lindonganRes.value.json();
        if (lindonganJson.success && Array.isArray(lindonganJson.data)) {
          setLindonganList(lindonganJson.data);
        }
      }
    } catch (err) {
      console.error("Gagal memuat data geografis kampung:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGeografisData();
  }, [loadGeografisData]);

  const sebutanWilayah = profil.sebutan_wilayah_bawahan || "Lindongan";

  const handleAddLindongan = () => {
    setFeedback({ type: "", text: "" });
    setEditingLindongan(null);
    setDialogOpen(true);
  };

  const handleEditLindongan = (item) => {
    setFeedback({ type: "", text: "" });
    setEditingLindongan(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingLindongan(null);
  };

  const handleLindonganSuccess = (savedItem, wasEdit) => {
    if (!savedItem) {
      loadGeografisData();
      return;
    }

    setLindonganList((prev) => {
      const next = wasEdit
        ? prev.map((row) => (row.id === savedItem.id ? savedItem : row))
        : [...prev, savedItem];

      return [...next].sort(
        (a, b) =>
          Number(a.nomor_lindongan || 0) - Number(b.nomor_lindongan || 0),
      );
    });

    setFeedback({
      type: "success",
      text: wasEdit
        ? `Data ${savedItem.nama_lindongan || sebutanWilayah} berhasil diperbarui.`
        : `Data ${savedItem.nama_lindongan || sebutanWilayah} berhasil ditambahkan.`,
    });
  };

  const handleDeleteLindongan = async (item) => {
    const nama = item.nama_lindongan || item.nama_wilayah || sebutanWilayah;
    if (!window.confirm(`Hapus data ${nama}?`)) return;

    setFeedback({ type: "", text: "" });

    try {
      const res = await fetch(
        `/api/pemerintahan/profil/geografis/lindongan/${item.id}`,
        { method: "DELETE" },
      );
      const json = await res.json();

      if (!json.success) {
        throw new Error(json.message || "Gagal menghapus data.");
      }

      setLindonganList((prev) => prev.filter((row) => row.id !== item.id));
      setFeedback({
        type: "success",
        text: `Data ${nama} berhasil dihapus.`,
      });
    } catch (err) {
      console.error("Gagal menghapus data:", err);
      setFeedback({
        type: "error",
        text: err.message || "Gagal menghapus data.",
      });
    }
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-9 py-6 space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#D9E7FF]">
          <div className="space-y-2">
            <div className="w-56 h-7 bg-slate-200 rounded-xl" />
            <div className="w-80 h-3 bg-slate-200 rounded-full" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-32 h-10 bg-slate-200 rounded-xl" />
            <div className="w-36 h-10 bg-slate-200 rounded-xl" />
          </div>
        </div>

        {/* Baris 1 Skeleton (5 : 7 Tinggi Sejajar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-80 bg-slate-200 rounded-3xl" />
          <div className="lg:col-span-7 h-80 bg-slate-200 rounded-3xl" />
        </div>

        {/* Baris 2 Skeleton (Orbitasi Full) */}
        <div className="h-56 bg-slate-200 rounded-3xl" />

        {/* Baris 3 Skeleton (Lindongan Full) */}
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="bg-[#F4F8FF] min-h-screen">
      <div className="px-4 sm:px-9 py-6 space-y-6 pb-12">
        {/* Header Geografis Kampung */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-[#D9E7FF] pb-4">
          <div>
            <h1 className="text-2xl font-black text-[#0B1F4D] tracking-tight">
              Geografis Kampung
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Luas wilayah, batas teritorial empat penjuru mata angin, orbitasi,
              dan pembagian {sebutanWilayah}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pemerintahan/profil_kampung/peta"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F4F8FF] text-[#123B7A] border border-[#D9E7FF] text-xs font-semibold transition-all"
            >
              <span>Lihat Peta Kampung</span>
            </Link>

            <Link
              href="/pemerintahan/profil_kampung/geografis/edit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Luas & Batas</span>
            </Link>
          </div>
        </div>

        {feedback.text && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Baris 1 (Atas): Ringkasan Wilayah & Batas Teritorial (5 : 7 Tinggi Sejajar) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <AreaSummaryCard
              luasWilayahHa={profil.luas_wilayah_ha}
              totalLindongan={lindonganList.length}
              sebutanWilayah={sebutanWilayah}
              latitude={profil.latitude}
              longitude={profil.longitude}
            />
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <BoundariesCompass profil={profil} />
          </div>
        </div>

        {/* Baris 2 (Tengah): Orbitasi & Aksesibilitas (Full Width) */}
        <div className="w-full">
          <OrbitasiCard orbitasiData={profil.orbitasi || null} />
        </div>

        {/* Baris 3 (Bawah): Pembagian Wilayah Administrasi / Lindongan (Full Width) */}
        <div className="w-full">
          <LindonganSection
            items={lindonganList}
            sebutanWilayah={sebutanWilayah}
            onAddClick={handleAddLindongan}
            onEditClick={handleEditLindongan}
            onDeleteClick={handleDeleteLindongan}
          />
        </div>
      </div>

      <LindonganFormDialog
        isOpen={dialogOpen}
        onClose={handleCloseDialog}
        onSuccess={handleLindonganSuccess}
        initialData={editingLindongan}
        sebutanWilayah={sebutanWilayah}
      />

      <AppFooter />
    </div>
  );
}
