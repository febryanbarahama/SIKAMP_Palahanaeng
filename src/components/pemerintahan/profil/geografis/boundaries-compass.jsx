import {
  Compass,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export default function BoundariesCompass({ profil = {} }) {
  const boundaries = [
    {
      key: "utara",
      label: "Batas Sebelah Utara",
      value: profil.batas_utara,
      icon: ArrowUp,
      highlight: true,
    },
    {
      key: "timur",
      label: "Batas Sebelah Timur",
      value: profil.batas_timur,
      icon: ArrowRight,
      highlight: false,
    },
    {
      key: "selatan",
      label: "Batas Sebelah Selatan",
      value: profil.batas_selatan,
      icon: ArrowDown,
      highlight: false,
    },
    {
      key: "barat",
      label: "Batas Sebelah Barat",
      value: profil.batas_barat,
      icon: ArrowLeft,
      highlight: false,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-5 h-full">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1F4D]">
              Batas Teritorial Wilayah
            </h2>
            <p className="text-xs text-slate-500">
              Batas administratif kampung berdasarkan empat penjuru mata angin.
            </p>
          </div>
        </div>
      </div>

      <dl className="divide-y divide-slate-100 my-auto">
        {boundaries.map(({ key, label, value, icon: Icon, highlight }) => (
          <div
            key={key}
            className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <dt className="flex items-center gap-2.5 text-xs font-semibold text-slate-600">
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  highlight
                    ? "bg-[#FBBF24]/20 text-[#0B1F4D]"
                    : "bg-[#F4F8FF] text-[#155EEF]"
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span>{label}</span>
            </dt>
            <dd className="text-sm font-bold text-[#0B1F4D] sm:text-right pl-9 sm:pl-0">
              {value && value.trim() ? value : "-"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
