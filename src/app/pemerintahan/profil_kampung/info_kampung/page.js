"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Edit3 } from "lucide-react";
import AppFooter from "@/components/layout/app-footer";
import IdentityCard from "@/components/pemerintahan/profil/info/identity-card";
import ContactSocialCard from "@/components/pemerintahan/profil/info/contact-social-card";
import HistoryCard from "@/components/pemerintahan/profil/info/history-card";

export default function InfoKampungPage() {
  const [profil, setProfil] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/pemerintahan/profil/info");
        const json = await res.json();

        if (json.success && json.data) {
          setProfil(json.data);
        } else {
          console.error("Gagal memuat profil desa:", json.message);
        }
      } catch (err) {
        console.error("Exception saat mengambil profil desa:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="px-4 sm:px-9 py-6 space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-slate-200 pb-4">
          <div className="space-y-2">
            <div className="w-64 h-7 bg-slate-200 rounded-xl"></div>
            <div className="w-80 h-3 bg-slate-200 rounded-full"></div>
          </div>
          <div className="w-36 h-10 bg-slate-200 rounded-xl"></div>
        </div>

        {/* Hero Section Skeleton */}
        <div className="w-full h-[300px] bg-slate-200 rounded-3xl"></div>

        {/* Main Split 2-Kolom Skeleton (5 : 7) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-80 bg-slate-200 rounded-3xl"></div>
          <div className="lg:col-span-7 h-80 bg-slate-200 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F8FF] min-h-screen">
      {/* 1. Executive Hero Banner (Full-Width) */}
      <div className="relative overflow-hidden flex flex-col justify-center bg-slate-900 text-white shadow-xl border-b border-slate-200/20 w-full min-h-[300px] mb-8">
        {/* Foto Kantor Jelas di Latar Belakang */}
        <div className="absolute inset-0 z-0">
          <img
            src={profil.foto_kantor || "/ilustrasi_sysadmin.png"}
            alt="Kantor Kampung"
            className="w-full h-full object-cover object-center"
          />
          {/* Gradien gelap halus di sisi kiri untuk kontras teks, sisi kanan dibiarkan jernih */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 sm:via-slate-950/60 to-transparent z-10" />
        </div>

        {/* Konten Utama */}
        <div className="relative z-20 p-6 sm:p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-2xl">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 backdrop-blur-md border-2 border-white/20 p-2 shadow-lg flex items-center justify-center shrink-0">
              <img
                src={profil.logo_desa || "/logo.png"}
                alt="Logo Desa"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30 text-[11px] font-semibold backdrop-blur-md">
                  Kode: {profil.kode_desa || "-"}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 text-[11px] font-semibold backdrop-blur-md">
                  Wilayah Bawahan:{" "}
                  {profil.sebutan_wilayah_bawahan || "Lindongan"}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
                {profil.nama_desa || "Nama Kampung Belum Diatur"}
              </h2>

              <p className="text-xs sm:text-sm text-slate-200 font-medium drop-shadow-sm">
                Kecamatan {profil.kecamatan || "-"}, Kabupaten{" "}
                {profil.kabupaten || "-"}, Provinsi {profil.provinsi || "-"}
              </p>
            </div>
          </div>

          {/* Kontak Card: Efek Kaca Transparan Jernih (Crystal Glass) */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 space-y-2.5 min-w-[260px] text-xs shadow-xl text-white">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-300 shrink-0" />
              <span className="truncate">
                {profil.email_desa || "Email belum diatur"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{profil.telepon_desa || "Telepon belum diatur"}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                {profil.alamat_kantor || "Alamat kantor belum diatur"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Konten Utama */}
      <div className="px-4 sm:px-9 space-y-6 pb-12">
        {/* 2. Header Halaman & Aksi Edit */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2">
          <div>
            <h1 className="text-2xl font-black text-[#0B1F4D] tracking-tight">
              Info Kampung
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Identitas resmi, kontak, dan sejarah kampung.
            </p>
          </div>

          <Link
            href="/pemerintahan/profil_kampung/info_kampung/edit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Info Kampung</span>
          </Link>
        </div>

        {/* 3. Split Grid 2-Kolom Asimetris (5 : 7) Tanpa Tab */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri (5 Kolom): Identitas & Kontak/Media Sosial */}
          <div className="lg:col-span-5 space-y-6">
            <IdentityCard profil={profil} />
            <ContactSocialCard profil={profil} />
          </div>

          {/* Kolom Kanan (7 Kolom): Sejarah Kampung */}
          <div className="lg:col-span-7">
            <HistoryCard profil={profil} />
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
}
