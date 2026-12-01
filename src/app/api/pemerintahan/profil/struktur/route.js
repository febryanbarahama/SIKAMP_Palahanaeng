import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const ALLOWED_UNSUR = ["pemerintah_kampung", "mtk"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const STORAGE_BUCKET = "public-assets";

function getExtensionFromFile(file) {
  const nameExt = String(file?.name || "")
    .split(".")
    .pop()
    ?.toLowerCase();
  if (nameExt && ["jpg", "jpeg", "png", "webp"].includes(nameExt)) {
    return nameExt === "jpeg" ? "jpg" : nameExt;
  }
  if (file?.type === "image/png") return "png";
  if (file?.type === "image/webp") return "webp";
  return "jpg";
}

function logServiceKeyStatus() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn(
      "[struktur route] SUPABASE_SERVICE_ROLE_KEY tidak ditemukan; supabaseAdmin menggunakan fallback anon key.",
    );
  }
}

export async function GET(request) {
  try {
    logServiceKeyStatus();
    const { searchParams } = new URL(request.url);
    const unsur = searchParams.get("unsur");
    const onlyActive = searchParams.get("active_only") !== "false";

    let query = supabaseAdmin
      .from("struktur_organisasi")
      .select("*")
      .order("updated_at", { ascending: false })
      .order("id", { ascending: false });

    if (unsur) {
      if (!ALLOWED_UNSUR.includes(unsur)) {
        return NextResponse.json(
          { success: false, message: "Unsur kelembagaan tidak valid." },
          { status: 400 },
        );
      }
      query = query.eq("unsur", unsur);
    }

    if (onlyActive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Supabase GET struktur_organisasi error:", error.message);
      return NextResponse.json(
        { success: false, message: error.message, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (err) {
    console.error("Server GET struktur_organisasi error:", err);
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal memuat data struktur organisasi.",
        error: err.message,
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    logServiceKeyStatus();
    const contentType = request.headers.get("content-type") || "";
    let unsur = "";
    let judul = "";
    let periode = null;
    let keterangan = null;
    let isActive = true;
    let gambarUrl = "";
    let fileObj = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      unsur = String(formData.get("unsur") || "").trim();
      judul = String(formData.get("judul") || "").trim();
      const rawPeriode = String(formData.get("periode") || "").trim();
      const rawKeterangan = String(formData.get("keterangan") || "").trim();
      const rawActive = formData.get("is_active");
      gambarUrl = String(formData.get("gambar_url") || "").trim();

      periode = rawPeriode ? rawPeriode.slice(0, 50) : null;
      keterangan = rawKeterangan || null;
      isActive =
        rawActive === null || rawActive === undefined
          ? true
          : rawActive === "true" || rawActive === "1" || rawActive === true;

      const maybeFile = formData.get("file");
      if (maybeFile && typeof maybeFile === "object" && maybeFile.size > 0) {
        fileObj = maybeFile;
      }
    } else {
      const body = await request.json();
      unsur = String(body.unsur || "").trim();
      judul = String(body.judul || "").trim();
      periode = body.periode ? String(body.periode).trim().slice(0, 50) : null;
      keterangan = body.keterangan ? String(body.keterangan).trim() : null;
      isActive = body.is_active !== undefined ? Boolean(body.is_active) : true;
      gambarUrl = String(body.gambar_url || "").trim();
    }

    if (!ALLOWED_UNSUR.includes(unsur)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unsur kelembagaan wajib berupa 'pemerintah_kampung' atau 'mtk'.",
        },
        { status: 400 },
      );
    }

    if (!judul) {
      return NextResponse.json(
        { success: false, message: "Judul bagan struktur wajib diisi." },
        { status: 400 },
      );
    }

    if (judul.length > 150) {
      return NextResponse.json(
        {
          success: false,
          message: "Judul bagan struktur maksimal 150 karakter.",
        },
        { status: 400 },
      );
    }

    if (fileObj) {
      if (!ALLOWED_MIME_TYPES.includes(fileObj.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Format gambar harus JPG, PNG, atau WebP.",
          },
          { status: 400 },
        );
      }

      if (fileObj.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Ukuran file gambar maksimal 5 MB.",
          },
          { status: 400 },
        );
      }

      const ext = getExtensionFromFile(fileObj);
      const filePath = `struktur/${unsur}-${Date.now()}.${ext}`;
      const arrayBuffer = await fileObj.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, buffer, {
          contentType: fileObj.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Supabase Storage upload error:", uploadError.message);
        return NextResponse.json(
          {
            success: false,
            message: `Gagal mengunggah gambar bagan: ${uploadError.message}`,
            error: uploadError.message,
          },
          { status: 500 },
        );
      }

      const { data: publicUrlData } = supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      gambarUrl = publicUrlData?.publicUrl || "";
    }

    if (!gambarUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "File gambar bagan wajib diunggah.",
        },
        { status: 400 },
      );
    }

    // Pastikan hanya ada satu bagan aktif per unsur bila bagan baru diset aktif
    if (isActive) {
      const { error: deactivateError } = await supabaseAdmin
        .from("struktur_organisasi")
        .update({
          is_active: false,
          updated_at: new Date().toISOString(),
        })
        .eq("unsur", unsur)
        .eq("is_active", true);

      if (deactivateError) {
        console.error(
          "Supabase deactivate struktur error:",
          deactivateError.message,
        );
        return NextResponse.json(
          {
            success: false,
            message: deactivateError.message,
            error: deactivateError.message,
          },
          { status: 500 },
        );
      }
    }

    const nowIso = new Date().toISOString();
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("struktur_organisasi")
      .insert([
        {
          unsur,
          judul,
          periode,
          gambar_url: gambarUrl,
          keterangan,
          is_active: isActive,
          created_at: nowIso,
          updated_at: nowIso,
        },
      ])
      .select("*")
      .single();

    if (insertError) {
      console.error("Supabase insert struktur error:", insertError.message);
      return NextResponse.json(
        {
          success: false,
          message: insertError.message,
          error: insertError.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Bagan struktur organisasi berhasil disimpan.",
        data: inserted,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Server POST struktur error:", err);
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Terjadi kesalahan saat menyimpan bagan.",
        error: err.message,
      },
      { status: 500 },
    );
  }
}
