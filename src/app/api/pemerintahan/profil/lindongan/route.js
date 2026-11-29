import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabaseServer() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });
}

export async function GET() {
  try {
    const supabase = getSupabaseServer();

    const { data: lindonganRows, error: lindonganError } = await supabase
      .from("lindongan")
      .select("*")
      .order("nomor_lindongan", { ascending: true });

    if (lindonganError) {
      return NextResponse.json(
        { success: false, message: lindonganError.message },
        { status: 500 },
      );
    }

    const nikList = Array.from(
      new Set(
        (lindonganRows || [])
          .map((row) => row.nik_kepala_lindongan)
          .filter(Boolean),
      ),
    );

    let pendudukMap = {};
    if (nikList.length > 0) {
      const { data: pendudukRows, error: pendudukError } = await supabase
        .from("penduduk")
        .select("*")
        .in("nik", nikList);

      if (!pendudukError && Array.isArray(pendudukRows)) {
        pendudukMap = pendudukRows.reduce((acc, p) => {
          acc[p.nik] = p;
          return acc;
        }, {});
      }
    }

    const enrichedData = (lindonganRows || []).map((row) => ({
      ...row,
      kepala_lindongan: pendudukMap[row.nik_kepala_lindongan] || null,
    }));

    return NextResponse.json({
      success: true,
      data: enrichedData,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Terjadi kesalahan server." },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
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

    // Validasi NIK ada pada tabel penduduk sebelum insert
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

    // Cek duplikasi nomor_lindongan atau nama_lindongan
    const { data: existing, error: dupError } = await supabase
      .from("lindongan")
      .select("id, nama_lindongan, nomor_lindongan")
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
          message:
            "Nama atau Nomor Lindongan sudah terdaftar. Gunakan nama/nomor yang berbeda.",
        },
        { status: 409 },
      );
    }

    const { data: inserted, error: insertError } = await supabase
      .from("lindongan")
      .insert([
        {
          nama_lindongan,
          nomor_lindongan,
          nik_kepala_lindongan,
          luas_wilayah_ha,
          keterangan,
        },
      ])
      .select("*")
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
        message: "Data Lindongan berhasil ditambahkan.",
        data: {
          ...inserted,
          kepala_lindongan: warga,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Gagal menambah data." },
      { status: 500 },
    );
  }
}
