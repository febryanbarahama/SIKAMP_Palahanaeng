import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const ALLOWED_UNSUR = ["pemerintah_kampung", "mtk"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const STORAGE_BUCKET = "profil-assets";

function getSupabaseServer() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });
}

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

function extractStoragePathFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
}

async function handleUpdate(request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID struktur tidak valid." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseServer();

    const { data: existing, error: findError } = await supabase
      .from("struktur_organisasi")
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
        { success: false, message: "Data struktur tidak ditemukan." },
        { status: 404 },
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let unsur = existing.unsur;
    let judul = existing.judul;
    let periode = existing.periode;
    let keterangan = existing.keterangan;
    let isActive = existing.is_active;
    let gambarUrl = existing.gambar_url;
    let fileObj = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      if (formData.has("unsur")) {
        unsur = String(formData.get("unsur") || "").trim();
      }
      if (formData.has("judul")) {
        judul = String(formData.get("judul") || "").trim();
      }
      if (formData.has("periode")) {
        const p = String(formData.get("periode") || "").trim();
        periode = p ? p.slice(0, 50) : null;
      }
      if (formData.has("keterangan")) {
        const k = String(formData.get("keterangan") || "").trim();
        keterangan = k || null;
      }
      if (formData.has("is_active")) {
        const rawActive = formData.get("is_active");
        isActive =
          rawActive === "true" || rawActive === "1" || rawActive === true;
      }
      if (formData.has("gambar_url")) {
        const nextUrl = String(formData.get("gambar_url") || "").trim();
        if (nextUrl) gambarUrl = nextUrl;
      }

      const maybeFile = formData.get("file");
      if (maybeFile && typeof maybeFile === "object" && maybeFile.size > 0) {
        fileObj = maybeFile;
      }
    } else {
      const body = await request.json();
      if (body.unsur !== undefined) unsur = String(body.unsur || "").trim();
      if (body.judul !== undefined) judul = String(body.judul || "").trim();
      if (body.periode !== undefined) {
        const p = String(body.periode || "").trim();
        periode = p ? p.slice(0, 50) : null;
      }
      if (body.keterangan !== undefined) {
        const k = String(body.keterangan || "").trim();
        keterangan = k || null;
      }
      if (body.is_active !== undefined) {
        isActive = Boolean(body.is_active);
      }
      if (body.gambar_url !== undefined && String(body.gambar_url).trim()) {
        gambarUrl = String(body.gambar_url).trim();
      }
    }

    if (!ALLOWED_UNSUR.includes(unsur)) {
      return NextResponse.json(
        { success: false, message: "Unsur kelembagaan tidak valid." },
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

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, buffer, {
          contentType: fileObj.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          {
            success: false,
            message: `Gagal mengunggah gambar baru: ${uploadError.message}`,
          },
          { status: 500 },
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      gambarUrl = publicUrlData?.publicUrl || gambarUrl;
    }

    const nowIso = new Date().toISOString();

    if (isActive) {
      await supabase
        .from("struktur_organisasi")
        .update({
          is_active: false,
          updated_at: nowIso,
        })
        .eq("unsur", unsur)
        .neq("id", numericId)
        .eq("is_active", true);
    }

    const { data: updated, error: updateError } = await supabase
      .from("struktur_organisasi")
      .update({
        unsur,
        judul,
        periode,
        gambar_url: gambarUrl,
        keterangan,
        is_active: isActive,
        updated_at: nowIso,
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
      message: "Bagan struktur organisasi berhasil diperbarui.",
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal memperbarui data struktur.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request, context) {
  return handleUpdate(request, context);
}

export async function PATCH(request, context) {
  return handleUpdate(request, context);
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID struktur tidak valid." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseServer();

    const { data: existing } = await supabase
      .from("struktur_organisasi")
      .select("id, gambar_url")
      .eq("id", numericId)
      .maybeSingle();

    const { error: deleteError } = await supabase
      .from("struktur_organisasi")
      .delete()
      .eq("id", numericId);

    if (deleteError) {
      return NextResponse.json(
        { success: false, message: deleteError.message },
        { status: 500 },
      );
    }

    const storagePath = extractStoragePathFromUrl(existing?.gambar_url);
    if (storagePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    }

    return NextResponse.json({
      success: true,
      message: "Data bagan struktur berhasil dihapus.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message || "Gagal menghapus data struktur.",
      },
      { status: 500 },
    );
  }
}
