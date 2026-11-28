import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Share2,
  Video,
  ExternalLink,
} from "lucide-react";

export default function ContactSocialCard({ profil }) {
  const socials = [
    {
      label: "Facebook",
      url: profil.fb_desa,
      icon: Globe,
      style:
        "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white",
    },
    {
      label: "Instagram",
      url: profil.ig_desa,
      icon: Share2,
      style:
        "bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-600 hover:text-white",
    },
    {
      label: "YouTube",
      url: profil.yt_desa,
      icon: Video,
      style:
        "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white",
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-[#D9E7FF] shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-base font-bold text-[#0B1F4D]">
          Kanal Komunikasi & Media Sosial
        </h3>
        <p className="text-xs text-slate-500">
          Kontak resmi layanan dan akun media sosial kampung.
        </p>
      </div>

      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
          <Mail className="w-4 h-4 text-[#155EEF] shrink-0" />
          <span className="font-semibold text-[#0B1F4D] truncate">
            {profil.email_desa || "Email belum diatur"}
          </span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
          <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold text-[#0B1F4D]">
            {profil.telepon_desa || "Telepon / WhatsApp belum diatur"}
          </span>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
          <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span className="font-medium text-slate-700 leading-relaxed">
            {profil.alamat_kantor || "Alamat kantor belum diatur"}
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Media Sosial Resmi
        </p>
        <div className="flex flex-wrap gap-2">
          {socials.map(({ label, url, icon: Icon, style }) =>
            url ? (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${style}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            ) : null,
          )}
          {!profil.fb_desa && !profil.ig_desa && !profil.yt_desa && (
            <span className="text-xs text-slate-400 italic">
              Belum ada tautan media sosial yang diatur.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
