"use client";

import { useState, useEffect, useCallback } from "react";
import { Edit3, Upload } from "lucide-react";
import AppFooter from "@/components/layout/app-footer";
import VisiMisiSection from "@/components/pemerintahan/profil/pemerintahan_kampung/visi-misi-section";
import VisiMisiEditDialog from "@/components/pemerintahan/profil/pemerintahan_kampung/visi-misi-edit-dialog";
import StrukturViewer from "@/components/pemerintahan/profil/pemerintahan_kampung/struktur-viewer";
import StrukturFormDialog from "@/components/pemerintahan/profil/pemerintahan_kampung/struktur-form-dialog";

export default function PemerintahanKampungPage() {
  const [profil, setProfil] = useState({});
  const [strukturByUnsur, setStrukturByUnsur] = useState({
    pemerintah_kampung: null,
    mtk: null,
  });
  const [activeUnsur, setActiveUnsur] = useState("pemerintah_kampung");
  const [loading, setLoading] = useState(true);

  const [visiMisiOpen, setVisiMisiOpen] = useState(false);
  const [strukturModalOpen, setStrukturModalOpen] = useState(false);
  const [modalUnsur, setModalUnsur] = useState("pemerintah_kampung");
  const [editingStruktur, setEditingStruktur] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadData = useCallback(async () => {
    try {
      const [profilRes, strukturRes] = await Promise.allSettled([
        fetch("/api/pemerintahan/profil/info"),
        fetch(
          "/api/pemerintahan/profil/pemerintahan-kampung/struktur?active_only=true",
        ),
      ]);

      if (profilRes.status === "fulfilled" && profilRes.value.ok) {
        const profilJson = await profilRes.value.json();
        if (profilJson.success && profilJson.data) {
          setProfil(profilJson.data);
        }
      }

      if (strukturRes.status === "fulfilled" && strukturRes.value.ok) {
        const strukturJson = await strukturRes.value.json();
        if (strukturJson.success && Array.isArray(strukturJson.data)) {
          const mapped = {
            pemerintah_kampung: null,
            mtk: null,
          };
          for (const row of strukturJson.data) {
            if (
              row.unsur === "pemerintah_kampung" &&
              !mapped.pemerintah_kampung
            ) {
              mapped.pemerintah_kampung = row;
            }
            if (row.unsur === "mtk" && !mapped.mtk) {
              mapped.mtk = row;
            }
          }
          setStrukturByUnsur(mapped);
        }
      }
    } catch (err) {
      console.error("Gagal memuat data pemerintahan kampung:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenVisiMisi = () => {
    setFeedback({ type: "", text: "" });
    setVisiMisiOpen(true);
  };

  const handleVisiMisiSuccess = (updatedProfil) => {
    setProfil((prev) => ({
      ...prev,
      ...updatedProfil,
    }));
    setFeedback({
      type: "success",
      text: "Visi & Misi pemerintahan kampung berhasil diperbarui.",
    });
  };

  const handleOpenStrukturModal = (
    targetUnsur = activeUnsur,
    targetRecord = null,
  ) => {
    setFeedback({ type: "", text: "" });
    setModalUnsur(targetUnsur);
    setEditingStruktur(targetRecord);
    setStrukturModalOpen(true);
  };

  const handleStrukturSuccess = (savedRecord, wasEdit) => {
    if (savedRecord?.unsur) {
      setActiveUnsur(savedRecord.unsur);
    }
    loadData();
    setFeedback({
      type: "success",
      text: wasEdit
        ? "Bagan struktur organisasi berhasil diperbarui."
        : "Bagan struktur organisasi berhasil diunggah.",
    });
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-9 py-6 space-y-6 animate-pulse bg-[#F4F8FF] min-h-screen">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#D9E7FF]">
          <div className="space-y-2">
            <div className="w-64 h-7 bg-slate-200 rounded-xl" />
            <div className="w-80 h-3 bg-slate-200 rounded-full" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-36 h-10 bg-slate-200 rounded-xl" />
            <div className="w-44 h-10 bg-slate-200 rounded-xl" />
          </div>
        </div>

        {/* Zona 1 Skeleton (Visi & Misi 5 : 7) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-72 bg-slate-200 rounded-3xl" />
          <div className="lg:col-span-7 h-72 bg-slate-200 rounded-3xl" />
        </div>

        {/* Zona 2 Skeleton (Bagan Struktur Full) */}
        <div className="h-[460px] bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="bg-[#F4F8FF] min-h-screen">
      <div className="px-4 sm:px-9 py-6 space-y-6 pb-12">
        {/* Header Pemerintahan Kampung */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-[#D9E7FF] pb-4">
          <div>
            <h1 className="text-2xl font-black text-[#0B1F4D] tracking-tight">
              Pemerintahan Kampung
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Visi & Misi pemerintahan berjalan serta bagan struktur organisasi
              Pemerintah Kampung dan MTK.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleOpenVisiMisi}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F4F8FF] text-[#123B7A] border border-[#D9E7FF] text-xs font-semibold transition-all cursor-pointer"
            >
              <Edit3 className="w-4 h-4 text-[#155EEF]" />
              <span>Edit Visi & Misi</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleOpenStrukturModal(
                  activeUnsur,
                  strukturByUnsur[activeUnsur] || null,
                )
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Kelola Bagan Struktur</span>
            </button>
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

        {/* Zona 1: Visi & Misi Pemerintahan Kampung */}
        <VisiMisiSection
          visi={profil.visi || ""}
          misi={profil.misi || ""}
          updatedAt={profil.updated_at || null}
          onEditClick={handleOpenVisiMisi}
        />

        {/* Zona 2: Bagan Struktur Organisasi (Pemerintah Kampung & MTK) */}
        <StrukturViewer
          activeUnsur={activeUnsur}
          onUnsurChange={setActiveUnsur}
          strukturByUnsur={strukturByUnsur}
          onUploadClick={handleOpenStrukturModal}
        />
      </div>

      <VisiMisiEditDialog
        isOpen={visiMisiOpen}
        onClose={() => setVisiMisiOpen(false)}
        onSuccess={handleVisiMisiSuccess}
        initialVisi={profil.visi || ""}
        initialMisi={profil.misi || ""}
      />

      <StrukturFormDialog
        isOpen={strukturModalOpen}
        onClose={() => {
          setStrukturModalOpen(false);
          setEditingStruktur(null);
        }}
        onSuccess={handleStrukturSuccess}
        defaultUnsur={modalUnsur}
        initialData={editingStruktur}
      />

      <AppFooter />
    </div>
  );
}
