import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function normalizeGeoJsonGeometry(input) {
  if (!input || typeof input !== "object") return null;

  let geom = input;
  if (input.type === "Feature") {
    geom = input.geometry;
  } else if (
    input.type === "FeatureCollection" &&
    Array.isArray(input.features)
  ) {
    const firstPoly = input.features.find((f) =>
      ["Polygon", "MultiPolygon"].includes(f?.geometry?.type),
    );
    geom = firstPoly?.geometry || null;
  }

  if (!geom || typeof geom !== "object") return null;

  if (geom.type === "Polygon") {
    if (!Array.isArray(geom.coordinates) || geom.coordinates.length === 0) {
      return null;
    }
    return {
      type: "Polygon",
      coordinates: geom.coordinates,
    };
  }

  if (geom.type === "MultiPolygon") {
    if (!Array.isArray(geom.coordinates) || geom.coordinates.length === 0) {
      return null;
    }
    return {
      type: "MultiPolygon",
      coordinates: geom.coordinates,
    };
  }

  return null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const idLindongan = searchParams.get("id_lindongan");
    const tingkat = searchParams.get("tingkat");

    let query = supabaseAdmin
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
      .order("id", { ascending: true });

    if (idLindongan) {
      const parsedId = Number(idLindongan);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        return NextResponse.json(
          { success: false, message: "Parameter id_lindongan tidak valid." },
          { status: 400 },
        );
      }
      query = query.eq("id_lindongan", parsedId);
    }

    if (tingkat) {
      query = query.eq("tingkat", String(tingkat).trim());
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 },
      );
    }

    // Lengkapi nama kepala wilayah jika relasi penduduk tersedia
    const rows = data || [];
    const nikList = [
      ...new Set(
        rows.map((r) => r?.lindongan?.nik_kepala_lindongan).filter(Boolean),
      ),
    ];

    let pendudukMap = {};
    if (nikList.length > 0) {
      const { data: wargaRows } = await supabaseAdmin
        .from("penduduk")
        .select("nik, nama_lengkap, no_hp")
        .in("nik", nikList);

      if (Array.isArray(wargaRows)) {
        pendudukMap = Object.fromEntries(
          wargaRows.map((w) => [String(w.nik), w]),
        );
      }
    }

    const enriched = rows.map((row) => {
      const nik = row?.lindongan?.nik_kepala_lindongan;
      const warga = nik ? pendudukMap[String(nik)] || null : null;
      return {
        ...row,
        lindongan: row.lindongan
          ? {
              ...row.lindongan,
              nama_kepala: warga?.nama_lengkap || null,
              no_hp_kepala: warga?.no_hp || null,
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: enriched,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal memuat data poligon wilayah.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const idLindongan = Number(body.id_lindongan);
    const tingkat = String(body.tingkat || "").trim();
    const warnaArea = String(body.warna_area || "#3B82F6").trim();
    const warnaGaris = String(body.warna_garis || "#1D4ED8").trim();

    let rawGeojson = body.geojson;
    if (typeof rawGeojson === "string") {
      rawGeojson = JSON.parse(rawGeojson);
    }
    const normalizedGeojson = normalizeGeoJsonGeometry(rawGeojson);

    if (!Number.isInteger(idLindongan) || idLindongan <= 0) {
      return NextResponse.json(
        { success: false, message: "Wilayah Lindongan wajib dipilih." },
        { status: 400 },
      );
    }

    if (!tingkat) {
      return NextResponse.json(
        { success: false, message: "Tingkat poligon wajib diisi." },
        { status: 400 },
      );
    }

    if (!normalizedGeojson) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Geometri GeoJSON tidak valid. Gunakan tipe Polygon atau MultiPolygon.",
        },
        { status: 400 },
      );
    }

    if (!HEX_COLOR_REGEX.test(warnaArea) || !HEX_COLOR_REGEX.test(warnaGaris)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Format warna area dan warna garis harus kode hex valid (#RRGGBB).",
        },
        { status: 400 },
      );
    }

    // Pastikan lindongan tujuan ada di tabel lindongan
    const { data: lindonganExists, error: lindonganErr } = await supabaseAdmin
      .from("lindongan")
      .select("id, nama_lindongan, nomor_lindongan, nik_kepala_lindongan")
      .eq("id", idLindongan)
      .maybeSingle();

    if (lindonganErr) {
      return NextResponse.json(
        { success: false, message: lindonganErr.message },
        { status: 500 },
      );
    }

    if (!lindonganExists) {
      return NextResponse.json(
        { success: false, message: "Data Lindongan rujukan tidak ditemukan." },
        { status: 404 },
      );
    }

    const nowIso = new Date().toISOString();

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("wilayah_polygon")
      .insert([
        {
          id_lindongan: idLindongan,
          tingkat,
          geojson: normalizedGeojson,
          warna_area: warnaArea,
          warna_garis: warnaGaris,
          updated_at: nowIso,
        },
      ])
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
      .single();

    if (insertError) {
      return NextResponse.json(
        { success: false, message: insertError.message },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Poligon wilayah berhasil disimpan.",
        data: inserted,
      },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal menyimpan poligon wilayah.",
      },
      { status: 500 },
    );
  }
}
