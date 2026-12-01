"use client";

import { Globe, Map as MapIcon, Filter } from "lucide-react";

export default function MapFilterBar({
  filterMode = "semua_lindongan",
  onFilterModeChange,
  lindonganList = [],
  selectedLindonganId = "",
  onSelectLindonganChange,
  sebutanWilayah = "Lindongan",
}) {
  const handleSelectMode = (mode) => {
    onFilterModeChange?.(mode);
    if (
      mode === "filter_lindongan" &&
      !selectedLindonganId &&
      Array.isArray(lindonganList) &&
      lindonganList.length > 0
    ) {
      onSelectLindonganChange?.(String(lindonganList[0].id));
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-[#D9E7FF] shadow-2xs p-3 sm:px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-extrabold text-[#123B7A] uppercase tracking-wider px-1">
          Mode Tampilan:
        </span>

        {/* Mode 1: Satu Kampung Utuh */}
        <button
          type="button"
          onClick={() => handleSelectMode("satu_kampung")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            filterMode === "satu_kampung"
              ? "bg-[#155EEF] text-white shadow-xs"
              : "bg-[#F4F8FF] text-[#123B7A] hover:bg-blue-100/70 border border-[#D9E7FF]"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Satu Kampung Utuh</span>
        </button>

        {/* Mode 2: Semua Lindongan */}
        <button
          type="button"
          onClick={() => handleSelectMode("semua_lindongan")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            filterMode === "semua_lindongan"
              ? "bg-[#155EEF] text-white shadow-xs"
              : "bg-[#F4F8FF] text-[#123B7A] hover:bg-blue-100/70 border border-[#D9E7FF]"
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Semua {sebutanWilayah}</span>
        </button>

        {/* Mode 3: Filter per Lindongan */}
        <button
          type="button"
          onClick={() => handleSelectMode("filter_lindongan")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            filterMode === "filter_lindongan"
              ? "bg-[#155EEF] text-white shadow-xs"
              : "bg-[#F4F8FF] text-[#123B7A] hover:bg-blue-100/70 border border-[#D9E7FF]"
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>Filter {sebutanWilayah}</span>
        </button>
      </div>

      {/* Dropdown Pilih Lindongan */}
      {filterMode === "filter_lindongan" && (
        <div className="flex items-center gap-2">
          <label
            htmlFor="filter_lindongan_select"
            className="text-xs font-bold text-[#0B1F4D] shrink-0"
          >
            Pilih {sebutanWilayah}:
          </label>
          <select
            id="filter_lindongan_select"
            value={selectedLindonganId || ""}
            onChange={(e) => onSelectLindonganChange?.(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#D9E7FF] bg-[#F4F8FF] text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
          >
            <option value="">-- Pilih {sebutanWilayah} --</option>
            {lindonganList.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.nama_lindongan || `${sebutanWilayah} #${item.id}`}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
