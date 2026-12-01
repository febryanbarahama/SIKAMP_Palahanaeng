import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

async function handlePartialCoordUpdate(request) {
  try {
    const body = await request.json();

    const lat =
      body.latitude === null ||
      body.latitude === "" ||
      body.latitude === undefined
        ? null
        : Number(body.latitude);
    const lng =
      body.longitude === null ||
      body.longitude === "" ||
      body.longitude === undefined
        ? null
        : Number(body.longitude);

    if (lat === null || Number.isNaN(lat) || lat < -90 || lat > 90) {
      return NextResponse.json(
        {
          success: false,
          message: "Latitude wajib berupa angka desimal antara -90 sampai 90.",
        },
        { status: 400 },
      );
    }

    if (lng === null || Number.isNaN(lng) || lng < -180 || lng > 180) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Longitude wajib berupa angka desimal antara -180 sampai 180.",
        },
        { status: 400 },
      );
    }

    const nowIso = new Date().toISOString();

    const { data: existing } = await supabaseAdmin
      .from("profil_desa")
      .select("id")
      .eq("id", 1)
      .maybeSingle();

    if (!existing) {
      const { data: inserted, error: insertError } = await supabaseAdmin
        .from("profil_desa")
        .insert({
          id: 1,
          latitude: lat,
          longitude: lng,
          updated_at: nowIso,
        })
        .select("id, latitude, longitude, nama_desa, alamat_kantor, updated_at")
        .single();

      if (insertError) {
        return NextResponse.json(
          { success: false, message: insertError.message },
          { status: 500 },
        );
      }

      return NextResponse.json({
        success: true,
        message: "Koordinat kantor kampung berhasil disimpan.",
        data: inserted,
      });
    }

    // Partial update: hanya menyentuh latitude, longitude, dan updated_at
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("profil_desa")
      .update({
        latitude: lat,
        longitude: lng,
        updated_at: nowIso,
      })
      .eq("id", 1)
      .select("id, latitude, longitude, nama_desa, alamat_kantor, updated_at")
      .single();

    if (updateError) {
      return NextResponse.json(
        { success: false, message: updateError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Koordinat kantor kampung berhasil diperbarui.",
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal memperbarui koordinat kantor kampung.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  return handlePartialCoordUpdate(request);
}

export async function PUT(request) {
  return handlePartialCoordUpdate(request);
}
