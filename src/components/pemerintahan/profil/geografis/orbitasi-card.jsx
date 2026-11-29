import { Route, Info } from "lucide-react";

const DEFAULT_ORBITASI_ROWS = [
  {
    id: "kecamatan",
    tujuan: "Ibu Kota Kecamatan",
    jarakKey: "jarak_kecamatan",
    waktuKey: "waktu_kecamatan",
    transportKey: "transportasi_kecamatan",
  },
  {
    id: "kabupaten",
    tujuan: "Ibu Kota Kabupaten / Kota",
    jarakKey: "jarak_kabupaten",
    waktuKey: "waktu_kabupaten",
    transportKey: "transportasi_kabupaten",
  },
  {
    id: "provinsi",
    tujuan: "Ibu Kota Provinsi",
    jarakKey: "jarak_provinsi",
    waktuKey: "waktu_provinsi",
    transportKey: "transportasi_provinsi",
  },
];

export default function OrbitasiCard({ orbitasiData = null }) {
  // Mendukung array objek orbitasi dari backend atau single object
  const rows = Array.isArray(orbitasiData)
    ? orbitasiData
    : DEFAULT_ORBITASI_ROWS.map((item) => ({
        id: item.id,
        tujuan: item.tujuan,
        jarak: orbitasiData?.[item.jarakKey] || null,
        waktu_tempuh: orbitasiData?.[item.waktuKey] || null,
        transportasi: orbitasiData?.[item.transportKey] || null,
      }));

  const hasAnyData = rows.some(
    (r) => r.jarak || r.waktu_tempuh || r.transportasi,
  );

  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center border border-[#D9E7FF] shrink-0">
            <Route className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B1F4D]">
              Orbitasi & Aksesibilitas Wilayah
            </h2>
            <p className="text-xs text-slate-500">
              Jarak tempuh, estimasi waktu, dan sarana akses menuju pusat
              pemerintahan.
            </p>
          </div>
        </div>

        {!hasAnyData && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold self-start sm:self-auto">
            <Info className="w-3.5 h-3.5" />
            <span>Belum dikonfigurasi di database</span>
          </span>
        )}
      </div>

      {/* Tabel Clean */}
      <div className="overflow-x-auto rounded-2xl border border-[#D9E7FF]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F4F8FF] border-b border-[#D9E7FF] text-[11px] font-bold uppercase tracking-wider text-[#123B7A]">
              <th className="py-3.5 px-5">Pusat Pemerintahan / Tujuan</th>
              <th className="py-3.5 px-5">Jarak Tempuh</th>
              <th className="py-3.5 px-5">Estimasi Waktu</th>
              <th className="py-3.5 px-5">Sarana Transportasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map((row, idx) => (
              <tr
                key={row.id || idx}
                className="hover:bg-[#F4F8FF]/40 transition-colors"
              >
                <td className="py-3.5 px-5 font-bold text-[#0B1F4D]">
                  {row.tujuan || "-"}
                </td>
                <td className="py-3.5 px-5 font-semibold text-slate-700">
                  {row.jarak || "-"}
                </td>
                <td className="py-3.5 px-5 font-semibold text-slate-700">
                  {row.waktu_tempuh || "-"}
                </td>
                <td className="py-3.5 px-5 text-slate-600">
                  {row.transportasi || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
