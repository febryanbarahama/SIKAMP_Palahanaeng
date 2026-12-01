import { Suspense } from "react";
import AppFooter from "@/components/layout/app-footer";
import PetaWorkspace from "@/components/pemerintahan/profil/peta/peta-workspace";
import { supabaseAdmin } from "@/lib/supabase";

function PetaWorkspaceSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-16 rounded-2xl bg-white border border-[#D9E7FF]" />
      <div className="h-14 rounded-2xl bg-white border border-[#D9E7FF]" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-9 min-h-[560px] rounded-3xl bg-white border border-[#D9E7FF]" />
        <div className="lg:col-span-3 h-96 rounded-3xl bg-white border border-[#D9E7FF]" />
      </div>
    </div>
  );
}

async function PetaDataLoader() {
  let profil = {};
  let polygons = [];
  let lindonganList = [];

  try {
    const [{ data: profilRow }, { data: polyRows }, { data: lindRows }] =
      await Promise.all([
        supabaseAdmin
          .from("profil_desa")
          .select(
            "id, nama_desa, alamat_kantor, latitude, longitude, sebutan_wilayah_bawahan",
          )
          .eq("id", 1)
          .maybeSingle(),
        supabaseAdmin
          .from("wilayah_polygon")
          .select(
            `
            id,
            tingkat,
            id_lindongan,
            geojson,
            warna_area,
            warna_garis,
            updated_at,
            lindongan:id_lindongan (
              id,
              nama_lindongan,
              nomor_lindongan,
              nik_kepala_lindongan,
              luas_wilayah_ha,
              keterangan
            )
          `,
          )
          .order("id", { ascending: true }),
        supabaseAdmin
          .from("lindongan")
          .select("id, nama_lindongan, nomor_lindongan, nik_kepala_lindongan")
          .order("id", { ascending: true }),
      ]);

    if (profilRow) profil = profilRow;
    if (Array.isArray(polyRows)) polygons = polyRows;
    if (Array.isArray(lindRows)) lindonganList = lindRows;
  } catch (err) {
    console.error("Gagal memuat data awal Peta Kampung:", err);
  }

  return (
    <PetaWorkspace
      initialProfil={profil}
      initialPolygons={polygons}
      initialLindongan={lindonganList}
    />
  );
}

export default function PetaKampungPage() {
  return (
    <div className="bg-[#F4F8FF] min-h-screen">
      <div className="px-4 sm:px-9 py-6 pb-12">
        <Suspense fallback={<PetaWorkspaceSkeleton />}>
          <PetaDataLoader />
        </Suspense>
      </div>
      <AppFooter />
    </div>
  );
}
