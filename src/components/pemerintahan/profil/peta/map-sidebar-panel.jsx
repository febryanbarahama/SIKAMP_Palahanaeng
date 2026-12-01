"use client";

import { useState } from "react";
import {
  Layers,
  MapPin,
  Copy,
  Check,
  ExternalLink,
  Compass,
  UserCheck,
  Clock,
  Building2,
  Users,
} from "lucide-react";

const LAYER_REGISTRY = [
  {
    id: "kantor",
    label: "Titik Kantor Kampung",
    category: "utama",
    available: true,
    icon: MapPin,
  },
  {
    id: "poligon",
    label: "Poligon Batas / Lindongan",
    category: "utama",
    available: true,
    icon: Compass,
  },
  {
    id: "fasum",
    label: "Sebaran Gedung / Fasum (Siap GIS)",
    category: "tematik",
    available: false,
    icon: Building2,
  },
  {
    id: "penduduk",
    label: "Sebaran Rumah / Penduduk (Siap GIS)",
    category: "tematik",
    available: false,
    icon: Users,
  },
];

function formatUpdatedAt(val) {
  if (!val) return "-";
  const parsed = new Date(val);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function MapSidebarPanel({
  profil = {},
  layerVisibility = { kantor: true, poligon: true },
  onToggleLayer,
  selectedPolygon = null,
  sebutanWilayah = "Lindongan",
  onOpenCoordDialog,
}) {
  const [copied, setCopied] = useState(false);

  const lat = Number(profil?.latitude);
  const lng = Number(profil?.longitude);
  const hasCoords =
    profil?.latitude !== null &&
    profil?.latitude !== undefined &&
    profil?.latitude !== "" &&
    profil?.longitude !== null &&
    profil?.longitude !== undefined &&
    profil?.longitude !== "" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const handleCopyCoords = async () => {
    if (!hasCoords) return;
    const text = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lindonganInfo = selectedPolygon?.lindongan || null;
  const wilayahName =
    lindonganInfo?.nama_lindongan ||
    (selectedPolygon?.id_lindongan
      ? `${sebutanWilayah} #${selectedPolygon.id_lindongan}`
      : selectedPolygon
        ? `Poligon #${selectedPolygon.id}`
        : null);

  return (
    <aside className="w-full space-y-5">
      {/* 1. Kontrol Layer GIS Modular */}
      <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
          <div className="w-8 h-8 rounded-xl bg-[#F4F8FF] text-[#155EEF] border border-[#D9E7FF] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#0B1F4D]">
              Kontrol Layer GIS
            </h2>
            <p className="text-[11px] text-slate-500">
              Atur lapisan spasial pada peta.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {LAYER_REGISTRY.map((layer) => {
            const IconComp = layer.icon;
            const isChecked = layer.available
              ? Boolean(layerVisibility?.[layer.id])
              : false;

            return (
              <label
                key={layer.id}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl border text-xs transition-colors ${
                  layer.available
                    ? "bg-[#F4F8FF]/60 border-[#D9E7FF] hover:bg-[#F4F8FF] cursor-pointer"
                    : "bg-slate-50/70 border-slate-100 opacity-65 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <IconComp
                    className={`w-4 h-4 shrink-0 ${
                      layer.available ? "text-[#155EEF]" : "text-slate-400"
                    }`}
                  />
                  <span className="font-semibold text-[#0B1F4D] truncate">
                    {layer.label}
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={!layer.available}
                  onChange={() => layer.available && onToggleLayer?.(layer.id)}
                  className="w-4 h-4 accent-[#155EEF] cursor-pointer disabled:cursor-not-allowed"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Kartu Koordinat Kantor */}
      <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[#123B7A] uppercase tracking-wider">
            Koordinat Kantor
          </span>

          {hasCoords && (
            <button
              type="button"
              onClick={handleCopyCoords}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F8FF] hover:bg-blue-100/70 text-[#123B7A] border border-[#D9E7FF] text-[11px] font-bold transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-[#155EEF]" />
                  <span>Salin</span>
                </>
              )}
            </button>
          )}
        </div>

        {hasCoords ? (
          <>
            <div className="rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] p-3 font-mono text-xs text-[#0B1F4D] space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Lat:</span>
                <span className="font-bold">{lat.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lng:</span>
                <span className="font-bold">{lng.toFixed(6)}</span>
              </div>
            </div>

            <a
              href={`https://www.google.com/maps?q=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0B1F4D] hover:bg-[#123B7A] text-white text-xs font-semibold transition-colors"
            >
              <span>Buka di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </>
        ) : (
          <div className="rounded-2xl bg-[#F4F8FF]/70 border border-dashed border-[#D9E7FF] p-4 text-center space-y-2">
            <p className="text-xs font-bold text-[#0B1F4D]">
              Koordinat Belum Diatur
            </p>
            <p className="text-[11px] text-slate-500">
              Tetapkan titik lokasi kantor kampung agar marker tampil di peta.
            </p>
            {onOpenCoordDialog && (
              <button
                type="button"
                onClick={onOpenCoordDialog}
                className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Atur Sekarang
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. Detail Wilayah Terpilih */}
      <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-5 space-y-3.5">
        <span className="text-[11px] font-extrabold text-[#123B7A] uppercase tracking-wider block">
          Detail Wilayah Terpilih
        </span>

        {selectedPolygon ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] p-3.5 space-y-1">
              <p className="text-xs font-extrabold text-[#0B1F4D]">
                {wilayahName}
              </p>
              {selectedPolygon.tingkat && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-[#D9E7FF] text-[11px] font-bold text-[#123B7A]">
                  Tingkat: {selectedPolygon.tingkat}
                </span>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-400">
                    Kepala {sebutanWilayah}
                  </p>
                  <p className="font-bold text-[#0B1F4D]">
                    {lindonganInfo?.nama_kepala ||
                      lindonganInfo?.nik_kepala_lindongan ||
                      "Belum tercatat"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#155EEF] shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400">
                    Pembaruan Terakhir
                  </p>
                  <p className="font-semibold text-[#123B7A]">
                    {formatUpdatedAt(selectedPolygon.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#F4F8FF]/60 border border-dashed border-[#D9E7FF] p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">
              Klik salah satu poligon pada peta atau pilih {sebutanWilayah}{" "}
              untuk melihat detail wilayah.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
