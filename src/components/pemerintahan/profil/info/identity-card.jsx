import { Building2 } from "lucide-react";

export default function IdentityCard({ profil }) {
  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 space-y-5">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#155EEF] flex items-center justify-center border border-blue-100 shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#0B1F4D]">
            Identitas Resmi & Hierarki Wilayah
          </h3>
          <p className="text-xs text-slate-500">
            Data administratif dan lokasi kantor kampung.
          </p>
        </div>
      </div>

      <dl className="divide-y divide-slate-100 text-xs">
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Nama Kampung</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.nama_desa || "-"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Kode Kemendagri</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.kode_desa || "-"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Wilayah Bawahan</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.sebutan_wilayah_bawahan || "Lindongan"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Kecamatan</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.kecamatan || "-"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Kabupaten</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.kabupaten || "-"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Provinsi</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.provinsi || "-"}
          </dd>
        </div>
        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="font-semibold text-slate-500">Kode Pos</dt>
          <dd className="font-bold text-[#0B1F4D] sm:text-right">
            {profil.kode_pos || "-"}
          </dd>
        </div>
        <div className="py-2.5 space-y-1">
          <dt className="font-semibold text-slate-500">Alamat Kantor</dt>
          <dd className="font-bold text-[#0B1F4D] leading-relaxed">
            {profil.alamat_kantor || "-"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
