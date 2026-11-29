"use client";

import {
  Maximize2,
  Compass,
  Navigation,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export default function BoundariesEditForm({ formData, onChange }) {
  return (
    <div className="space-y-6">
      {/* Blok 1: Luas Wilayah & Koordinat */}
      <section className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
            <Maximize2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1F4D]">
              1. Luas Wilayah & Titik Koordinat
            </h2>
            <p className="text-xs text-slate-500">
              Total luas wilayah dalam hektar (Ha) dan koordinat geografis
              utama.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="luas_wilayah_ha"
              className="text-xs font-bold text-slate-700"
            >
              Luas Wilayah (Ha)
            </label>
            <div className="relative">
              <input
                id="luas_wilayah_ha"
                type="number"
                step="any"
                min="0"
                name="luas_wilayah_ha"
                value={formData.luas_wilayah_ha ?? ""}
                onChange={onChange}
                placeholder="0.00"
                className="w-full px-4 py-2.5 pr-12 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                Ha
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="latitude"
              className="flex items-center gap-1 text-xs font-bold text-slate-700"
            >
              <Navigation className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Latitude (Lintang)</span>
            </label>
            <input
              id="latitude"
              type="text"
              name="latitude"
              value={formData.latitude ?? ""}
              onChange={onChange}
              placeholder="Contoh: 3.6215"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="longitude"
              className="flex items-center gap-1 text-xs font-bold text-slate-700"
            >
              <Navigation className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Longitude (Bujur)</span>
            </label>
            <input
              id="longitude"
              type="text"
              name="longitude"
              value={formData.longitude ?? ""}
              onChange={onChange}
              placeholder="Contoh: 125.5120"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>
        </div>
      </section>

      {/* Blok 2: Batas Teritorial 4 Penjuru Mata Angin */}
      <section className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1F4D]">
              2. Batas Teritorial Empat Mata Angin
            </h2>
            <p className="text-xs text-slate-500">
              Isi nama kampung, wilayah tetangga, atau batas alam di tiap arah.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="batas_utara"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]"
            >
              <span className="w-5 h-5 rounded-md bg-[#FBBF24]/25 text-[#0B1F4D] inline-flex items-center justify-center">
                <ArrowUp className="w-3.5 h-3.5" />
              </span>
              <span>Batas Sebelah Utara</span>
            </label>
            <input
              id="batas_utara"
              type="text"
              name="batas_utara"
              value={formData.batas_utara ?? ""}
              onChange={onChange}
              placeholder="Contoh: Kampung ... / Laut ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="batas_timur"
              className="flex items-center gap-1.5 text-xs font-bold text-[#123B7A]"
            >
              <span className="w-5 h-5 rounded-md bg-[#F4F8FF] text-[#155EEF] border border-[#D9E7FF] inline-flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span>Batas Sebelah Timur</span>
            </label>
            <input
              id="batas_timur"
              type="text"
              name="batas_timur"
              value={formData.batas_timur ?? ""}
              onChange={onChange}
              placeholder="Contoh: Kampung ... / Perbukitan ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="batas_selatan"
              className="flex items-center gap-1.5 text-xs font-bold text-[#123B7A]"
            >
              <span className="w-5 h-5 rounded-md bg-[#F4F8FF] text-[#155EEF] border border-[#D9E7FF] inline-flex items-center justify-center">
                <ArrowDown className="w-3.5 h-3.5" />
              </span>
              <span>Batas Sebelah Selatan</span>
            </label>
            <input
              id="batas_selatan"
              type="text"
              name="batas_selatan"
              value={formData.batas_selatan ?? ""}
              onChange={onChange}
              placeholder="Contoh: Kampung ... / Sungai ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="batas_barat"
              className="flex items-center gap-1.5 text-xs font-bold text-[#123B7A]"
            >
              <span className="w-5 h-5 rounded-md bg-[#F4F8FF] text-[#155EEF] border border-[#D9E7FF] inline-flex items-center justify-center">
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
              <span>Batas Sebelah Barat</span>
            </label>
            <input
              id="batas_barat"
              type="text"
              name="batas_barat"
              value={formData.batas_barat ?? ""}
              onChange={onChange}
              placeholder="Contoh: Kampung ... / Selat ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
