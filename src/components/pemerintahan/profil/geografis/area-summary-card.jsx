import { Maximize2, Layers, Navigation } from "lucide-react";

export default function AreaSummaryCard({
  luasWilayahHa,
  totalLindongan = 0,
  sebutanWilayah = "Lindongan",
  latitude = null,
  longitude = null,
}) {
  const formattedLuas =
    luasWilayahHa !== null &&
    luasWilayahHa !== undefined &&
    luasWilayahHa !== ""
      ? Number(luasWilayahHa).toLocaleString("id-ID", {
          maximumFractionDigits: 2,
        })
      : "-";

  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6 h-full">
      <div className="space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#0B1F4D]">
            Ringkasan Kewilayahan
          </h2>
          <p className="text-xs text-slate-500">
            Luas area, wilayah bawahan aktif, dan titik koordinat utama.
          </p>
        </div>

        {/* KPI Luas & Total Lindongan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] space-y-1.5">
            <div className="flex items-center justify-between text-[#123B7A]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Luas Wilayah
              </span>
              <Maximize2 className="w-4 h-4 text-[#155EEF]" />
            </div>
            <p className="text-2xl font-black text-[#0B1F4D] tracking-tight">
              {formattedLuas}{" "}
              <span className="text-xs font-bold text-slate-500">Ha</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] space-y-1.5">
            <div className="flex items-center justify-between text-[#123B7A]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Total {sebutanWilayah}
              </span>
              <Layers className="w-4 h-4 text-[#155EEF]" />
            </div>
            <p className="text-2xl font-black text-[#0B1F4D] tracking-tight">
              {totalLindongan}{" "}
              <span className="text-xs font-bold text-slate-500">
                {sebutanWilayah}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Koordinat Geografis (Latitude & Longitude) */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          <Navigation className="w-3.5 h-3.5 text-[#155EEF]" />
          <span>Titik Koordinat Wilayah</span>
        </div>

        <dl className="divide-y divide-slate-100 text-xs">
          <div className="py-2.5 flex items-center justify-between gap-2">
            <dt className="font-semibold text-slate-500">Latitude (Lintang)</dt>
            <dd className="font-bold text-[#0B1F4D] font-mono">
              {latitude && String(latitude).trim() ? latitude : "-"}
            </dd>
          </div>
          <div className="py-2.5 last:pb-0 flex items-center justify-between gap-2">
            <dt className="font-semibold text-slate-500">Longitude (Bujur)</dt>
            <dd className="font-bold text-[#0B1F4D] font-mono">
              {longitude && String(longitude).trim() ? longitude : "-"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
