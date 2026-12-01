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

  if (
    geom.type === "Polygon" &&
    Array.isArray(geom.coordinates) &&
    geom.coordinates.length > 0
  ) {
    return { type: "Polygon", coordinates: geom.coordinates };
  }

  if (
    geom.type === "MultiPolygon" &&
    Array.isArray(geom.coordinates) &&
    geom.coordinates.length > 0
  ) {
    return { type: "MultiPolygon", coordinates: geom.coordinates };
  }

  return null;
}

async function handlePolygonUpdate(request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID poligon tidak valid." },
        { status: 400 },
      );
    }

    const { data: existing, error: findError } = await supabaseAdmin
      .from("wilayah_polygon")
      .select("*")
      .eq("id", numericId)
      .maybeSingle();

    if (findError) {
      return NextResponse.json(
        { success: false, message: findError.message },
        { status: 500 },
      );
    }

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Data poligon tidak ditemukan." },
        { status: 404 },
      );
    }

    const body = await request.json();

    const idLindongan =
      body.id_lindongan !== undefined
        ? Number(body.id_lindongan)
        : Number(existing.id_lindongan);
    const tingkat =
      body.tingkat !== undefined
        ? String(body.tingkat || "").trim()
        : existing.tingkat;
    const warnaArea =
      body.warna_area !== undefined
        ? String(body.warna_area || "").trim()
        : existing.warna_area || "#3B82F6";
    const warnaGaris =
      body.warna_garis !== undefined
        ? String(body.warna_garis || "").trim()
        : existing.warna_garis || "#1D4ED8";

    let nextGeojson = existing.geojson;
    if (body.geojson !== undefined) {
      const parsed =
        typeof body.geojson === "string"
          ? JSON.parse(body.geojson)
          : body.geojson;
      const normalized = normalizeGeoJsonGeometry(parsed);
      if (!normalized) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Geometri GeoJSON tidak valid. Gunakan tipe Polygon atau MultiPolygon.",
          },
          { status: 400 },
        );
      }
      nextGeojson = normalized;
    }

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

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("wilayah_polygon")
      .update({
        id_lindongan: idLindongan,
        tingkat,
        geojson: nextGeojson,
        warna_area: warnaArea,
        warna_garis: warnaGaris,
        updated_at: new Date().toISOString(),
      })
      .eq("id", numericId)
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

    if (updateError) {
      return NextResponse.json(
        { success: false, message: updateError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Poligon wilayah berhasil diperbarui.",
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal memperbarui poligon wilayah.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request, context) {
  return handlePolygonUpdate(request, context);
}

export async function PATCH(request, context) {
  return handlePolygonUpdate(request, context);
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID poligon tidak valid." },
        { status: 400 },
      );
    }

    const { error: deleteError } = await supabaseAdmin
      .from("wilayah_polygon")
      .delete()
      .eq("id", numericId);

    if (deleteError) {
      return NextResponse.json(
        { success: false, message: deleteError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Poligon wilayah berhasil dihapus.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal menghapus poligon wilayah.",
      },
      { status: 500 },
    );
  }
}
