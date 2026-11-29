import { Plus, UserCheck, Pencil, Trash2, MapPin } from "lucide-react";

export default function LindonganSection({
  items = [],
  sebutanWilayah = "Lindongan",
  onAddClick,
  onEditClick,
  onDeleteClick,
}) {
  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-[#0B1F4D]">
            Pembagian Wilayah Administrasi ({sebutanWilayah})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar satuan {sebutanWilayah} beserta penanggung jawab wilayah.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah {sebutanWilayah}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9E7FF] bg-[#F4F8FF]/60 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-[#0B1F4D]">
            Belum Ada Data {sebutanWilayah}
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Tambahkan pembagian wilayah {sebutanWilayah} untuk mencatat cakupan
            area dan Kepala {sebutanWilayah} terkait.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah {sebutanWilayah} Pertama</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const kepala = item.kepala_lindongan || item.penduduk || null;
            const namaKepala =
              kepala?.nama_lengkap || item.nama_kepala || "Belum ditetapkan";
            const nikKepala = kepala?.nik || item.nik_kepala_lindongan || "-";
            const hpKepala = kepala?.no_hp || item.no_hp_kepala || null;
            const isActive = item.status_aktif !== false;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#D9E7FF] bg-[#F4F8FF]/40 p-5 flex flex-col justify-between gap-4 hover:border-[#155EEF]/40 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#123B7A]">
                      {item.nama_wilayah || item.nama_lindongan || "-"}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}
                    >
                      {isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  {item.keterangan && (
                    <div className="flex items-start gap-2 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-[#155EEF] shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{item.keterangan}</p>
                    </div>
                  )}

                  <div className="rounded-xl bg-white border border-[#D9E7FF]/80 p-3 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#123B7A]">
                      <UserCheck className="w-3.5 h-3.5 text-[#155EEF]" />
                      <span>Kepala {sebutanWilayah}</span>
                    </div>
                    <p className="font-bold text-[#0B1F4D]">{namaKepala}</p>
                    <p className="text-[11px] text-slate-500">
                      NIK: {nikKepala}
                      {hpKepala ? ` • ${hpKepala}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => onEditClick?.(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#0B1F4D] border border-slate-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteClick?.(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
