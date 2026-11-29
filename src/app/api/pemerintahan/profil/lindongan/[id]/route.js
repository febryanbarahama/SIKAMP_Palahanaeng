import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabaseServer() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });
}

export async function PUT(request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID Lindongan tidak valid." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const nama_lindongan = String(body.nama_lindongan || "").trim();
    const nomor_lindongan = Number(body.nomor_lindongan);
    const nik_kepala_lindongan = String(body.nik_kepala_lindongan || "").trim();
    const keterangan =
      body.keterangan !== undefined && body.keterangan !== null
        ? String(body.keterangan).trim() || null
        : null;

    const luasRaw = body.luas_wilayah_ha;
    const luas_wilayah_ha =
      luasRaw === "" || luasRaw === null || luasRaw === undefined
        ? null
        : Number(luasRaw);

    if (!nama_lindongan) {
      return NextResponse.json(
        { success: false, message: "Nama Lindongan wajib diisi." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(nomor_lindongan) || nomor_lindongan <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Nomor Lindongan wajib berupa angka bulat positif.",
        },
        { status: 400 },
      );
    }

    if (!nik_kepala_lindongan) {
      return NextResponse.json(
        { success: false, message: "NIK Kepala Lindongan wajib dipilih." },
        { status: 400 },
      );
    }

    if (
      luas_wilayah_ha !== null &&
      (Number.isNaN(luas_wilayah_ha) || luas_wilayah_ha < 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Luas wilayah harus berupa angka >= 0.",
        },
        { status: 400 },
      );
    }

    const supabase = getSupabaseServer();

    const { data: warga, error: wargaError } = await supabase
      .from("penduduk")
      .select("*")
      .eq("nik", nik_kepala_lindongan)
      .maybeSingle();

    if (wargaError) {
      return NextResponse.json(
        { success: false, message: wargaError.message },
        { status: 500 },
      );
    }

    if (!warga) {
      return NextResponse.json(
        {
          success: false,
          message: `NIK ${nik_kepala_lindongan} tidak ditemukan pada data penduduk.`,
        },
        { status: 400 },
      );
    }

    // Cek duplikasi di luar record id yang sedang diedit
    const { data: existing, error: dupError } = await supabase
      .from("lindongan")
      .select("id")
      .neq("id", numericId)
      .or(
        `nomor_lindongan.eq.${nomor_lindongan},nama_lindongan.ilike.${nama_lindongan}`,
      )
      .limit(1);

    if (dupError) {
      return NextResponse.json(
        { success: false, message: dupError.message },
        { status: 500 },
      );
    }

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Nama atau Nomor Lindongan sudah digunakan unit lain.",
        },
        { status: 409 },
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("lindongan")
      .update({
        nama_lindongan,
        nomor_lindongan,
        nik_kepala_lindongan,
        luas_wilayah_ha,
        keterangan,
      })
      .eq("id", numericId)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json(
        { success: false, message: updateError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data Lindongan berhasil diperbarui.",
      data: {
        ...updated,
        kepala_lindongan: warga,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Gagal memperbarui data." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID Lindongan tidak valid." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseServer();

    const { error } = await supabase
      .from("lindongan")
      .delete()
      .eq("id", numericId);

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data Lindongan berhasil dihapus.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Gagal menghapus data." },
      { status: 500 },
    );
  }
}
