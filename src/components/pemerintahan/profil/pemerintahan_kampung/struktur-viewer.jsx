"use client";

import { useState } from "react";
import {
  Network,
  Maximize2,
  Upload,
  Calendar,
  FileText,
  Clock,
  ImageOff,
  CheckCircle2,
} from "lucide-react";
import StrukturLightbox from "./struktur-lightbox";

const UNSUR_OPTIONS = [
  {
    key: "pemerintah_kampung",
    label: "Pemerintah Kampung",
    shortLabel: "Pemerintah Kampung",
  },
  {
    key: "mtk",
    label: "Majelis Tua-Tua Kampung (MTK)",
    shortLabel: "MTK",
  },
];

function formatDate(dateVal) {
  if (!dateVal) return "-";
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function StrukturViewer({
  activeUnsur = "pemerintah_kampung",
  onUnsurChange,
  strukturByUnsur = {},
  onUploadClick,
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const currentStructure = strukturByUnsur?.[activeUnsur] || null;
  const activeUnsurMeta =
    UNSUR_OPTIONS.find((u) => u.key === activeUnsur) || UNSUR_OPTIONS[0];

  return (
    <>
      <section className="w-full bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 space-y-6 z-99">
        {/* Zona 2 Header & Switcher Unsur */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F4D]">
                Bagan Struktur Organisasi
              </h2>
              <p className="text-xs text-slate-500">
                Visualisasi bagan kelembagaan Pemerintah Kampung dan MTK.
              </p>
            </div>
          </div>

          {/* Switcher 2 Unsur Kelembagaan */}
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] self-start lg:self-auto">
            {UNSUR_OPTIONS.map((tab) => {
              const isSelected = activeUnsur === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onUnsurChange?.(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#155EEF] text-white shadow-sm"
                      : "text-[#123B7A] hover:bg-white/80"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {currentStructure && currentStructure.gambar_url ? (
          <div className="space-y-5">
            {/* Header Kartu Bagan */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Aktif</span>
                  </span>

                  {currentStructure.periode && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FBBF24]/20 text-[#0B1F4D] border border-[#FBBF24]/50 text-[11px] font-bold">
                      <Calendar className="w-3 h-3 text-[#123B7A]" />
                      <span>Periode {currentStructure.periode}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-extrabold text-[#123B7A]">
                  {currentStructure.judul}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#F4F8FF] hover:bg-blue-100/70 text-[#123B7A] border border-[#D9E7FF] text-xs font-semibold transition-all cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#155EEF]" />
                  <span>Perbesar</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUploadClick?.(activeUnsur, currentStructure)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Ganti Bagan</span>
                </button>
              </div>
            </div>

            {/* Kanvas Gambar Bagan (object-contain + klik untuk perbesar) */}
            <div
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              title="Klik untuk memperbesar bagan"
              className="w-full rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] p-4 sm:p-6 flex items-center justify-center min-h-[300px] sm:min-h-[420px] cursor-zoom-in group"
            >
              <img
                src={currentStructure.gambar_url}
                alt={currentStructure.judul || activeUnsurMeta.label}
                className="max-h-[540px] w-auto max-w-full object-contain rounded-xl transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </div>

            {/* Footer Kartu: Keterangan / Dasar SK & Tanggal Update */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                <span>
                  {currentStructure.keterangan
                    ? currentStructure.keterangan
                    : "Tidak ada catatan atau dasar SK tambahan."}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Diperbarui{" "}
                  {formatDate(
                    currentStructure.updated_at || currentStructure.created_at,
                  )}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Empty State bila bagan aktif unsur terpilih belum tersedia */
          <div className="rounded-2xl bg-[#F4F8FF]/70 border border-dashed border-[#D9E7FF] p-8 sm:p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center mx-auto shadow-2xs">
              <ImageOff className="w-6 h-6" />
            </div>

            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-sm font-extrabold text-[#0B1F4D]">
                Bagan Struktur {activeUnsurMeta.label} Belum Tersedia
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Belum ada bagan struktur aktif untuk unsur{" "}
                <span className="font-semibold text-[#123B7A]">
                  {activeUnsurMeta.label}
                </span>
                . Unggah gambar bagan organisasi untuk menampilkannya di
                beranda.
              </p>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onUploadClick?.(activeUnsur, null)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Bagan Sekarang</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <StrukturLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageUrl={currentStructure?.gambar_url || ""}
        title={currentStructure?.judul || activeUnsurMeta.label}
        subtitle={
          currentStructure?.periode
            ? `${activeUnsurMeta.label} • Periode ${currentStructure.periode}`
            : activeUnsurMeta.label
        }
      />
    </>
  );
}
