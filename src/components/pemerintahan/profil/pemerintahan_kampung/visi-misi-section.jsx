"use client";

import { Quote, ListChecks, Clock, Sparkles } from "lucide-react";

function parseMisiItems(misi) {
  if (!misi) return [];
  if (Array.isArray(misi)) {
    return misi.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(misi)
    .split(/\r?\n/)
    .map((line) => line.replace(/^(\d+[\.)]|[-*•])\s*/, "").trim())
    .filter(Boolean);
}

function formatUpdatedAt(dateVal) {
  if (!dateVal) return null;
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function VisiMisiSection({
  visi = "",
  misi = "",
  updatedAt = null,
  onEditClick,
}) {
  const cleanVisi = typeof visi === "string" ? visi.trim() : "";
  const misiList = parseMisiItems(misi);
  const formattedDate = formatUpdatedAt(updatedAt);

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Zona 1 Kiri (lg:col-span-5): Visi Kampung */}
      <section className="lg:col-span-5 flex flex-col">
        <div className="w-full h-full flex-1 bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4D]">
                    Visi Pemerintahan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Arah cita-cita pembangunan kampung.
                  </p>
                </div>
              </div>
            </div>

            {cleanVisi ? (
              <blockquote className="rounded-2xl bg-[#F4F8FF] border-l-4 border-[#FBBF24] p-5 space-y-2">
                <Quote className="w-5 h-5 text-[#123B7A]/60" />
                <p className="text-sm sm:text-base font-bold text-[#0B1F4D] leading-relaxed italic">
                  &ldquo;{cleanVisi}&rdquo;
                </p>
              </blockquote>
            ) : (
              <div className="rounded-2xl bg-[#F4F8FF]/70 border border-dashed border-[#D9E7FF] p-6 text-center space-y-2.5">
                <p className="text-xs font-bold text-[#0B1F4D]">
                  Visi Kampung Belum Ditetapkan
                </p>
                <p className="text-xs text-slate-500">
                  Tambahkan rumusan visi pemerintahan kampung pada menu edit.
                </p>
                {onEditClick && (
                  <button
                    type="button"
                    onClick={onEditClick}
                    className="mt-1 inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Isi Visi & Misi
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold text-[#123B7A]">
              Dokumen Profil Desa
            </span>
            <span>Visi Utama</span>
          </div>
        </div>
      </section>

      {/* Zona 1 Kanan (lg:col-span-7): Misi Kampung */}
      <section className="lg:col-span-7 flex flex-col">
        <div className="w-full h-full flex-1 bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
                  <ListChecks className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4D]">
                    Misi Pemerintahan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Langkah strategis dan program kerja perwujudan visi.
                  </p>
                </div>
              </div>
            </div>

            {misiList.length > 0 ? (
              <ol className="space-y-3">
                {misiList.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 rounded-2xl bg-[#F4F8FF]/50 border border-[#D9E7FF]/70 p-3.5"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#155EEF] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-[#0B1F4D] leading-relaxed">
                      {point}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="rounded-2xl bg-[#F4F8FF]/70 border border-dashed border-[#D9E7FF] p-6 text-center space-y-2.5">
                <p className="text-xs font-bold text-[#0B1F4D]">
                  Misi Kampung Belum Ditetapkan
                </p>
                <p className="text-xs text-slate-500">
                  Susun poin-poin misi pemerintahan kampung agar mudah dipindai.
                </p>
                {onEditClick && (
                  <button
                    type="button"
                    onClick={onEditClick}
                    className="mt-1 inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Isi Visi & Misi
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-semibold text-[#123B7A]">
              {misiList.length} Poin Misi
            </span>
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Diperbarui {formattedDate}</span>
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
