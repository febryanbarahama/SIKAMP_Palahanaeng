import Link from "next/link";
import { BookOpen, Clock, Edit3 } from "lucide-react";

function formatUpdatedAt(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export default function HistoryCard({ profil }) {
  const formattedDate = formatUpdatedAt(profil.updated_at);
  const hasHistory = Boolean(profil.sejarah_desa && profil.sejarah_desa.trim());

  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6 h-full">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0B1F4D]">
                Sejarah Kampung
              </h3>
              <p className="text-xs text-slate-500">
                Latar belakang historis dan perjalanan wilayah kampung.
              </p>
            </div>
          </div>

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              Diperbarui: {formattedDate}
            </span>
          )}
        </div>

        {hasHistory ? (
          <div className="text-[15px] sm:text-base text-slate-700 leading-[1.75] whitespace-pre-line">
            {profil.sejarah_desa}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center space-y-3 my-4">
            <p className="text-sm font-bold text-[#0B1F4D]">
              Narasi Sejarah Kampung Belum Tersedia
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Tambahkan catatan sejarah berdirinya kampung agar informasi profil
              wilayah tampil lengkap untuk masyarakat dan administrasi.
            </p>
            <div className="pt-1">
              <Link
                href="/pemerintahan/profil_kampung/info_kampung/edit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Lengkapi Sejarah Kampung</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
