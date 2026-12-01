"use client";

import { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { X, Save, Loader2, Pentagon, Upload, Trash2 } from "lucide-react";

const DEFAULT_TINGKAT_OPTIONS = [
  { value: "lindongan", label: "Lindongan" },
  { value: "kampung", label: "Kampung" },
  { value: "dusun", label: "Dusun" },
  { value: "rw", label: "RW" },
  { value: "rt", label: "RT" },
];

const DEFAULT_CENTER = [3.5167, 125.5167];

function extractPolygonGeometry(parsed) {
  if (!parsed || typeof parsed !== "object") return null;
  let geom = parsed;
  if (parsed.type === "Feature") {
    geom = parsed.geometry;
  } else if (
    parsed.type === "FeatureCollection" &&
    Array.isArray(parsed.features)
  ) {
    const found = parsed.features.find((f) =>
      ["Polygon", "MultiPolygon"].includes(f?.geometry?.type),
    );
    geom = found?.geometry || null;
  }
  if (!geom || !["Polygon", "MultiPolygon"].includes(geom.type)) return null;
  if (!Array.isArray(geom.coordinates) || geom.coordinates.length === 0) {
    return null;
  }
  return { type: geom.type, coordinates: geom.coordinates };
}

export default function PolygonEditorDrawer({
  isOpen,
  onClose,
  onSuccess,
  lindonganList = [],
  existingPolygons = [],
  initialPolygon = null,
  sebutanWilayah = "Lindongan",
}) {
  const isEditMode = Boolean(initialPolygon?.id);

  const [selectedId, setSelectedId] = useState("");
  const [idLindongan, setIdLindongan] = useState("");
  const [tingkat, setTingkat] = useState("lindongan");
  const [warnaArea, setWarnaArea] = useState("#3B82F6");
  const [warnaGaris, setWarnaGaris] = useState("#1D4ED8");
  const [geojsonText, setGeojsonText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const previewLayerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");

    if (initialPolygon) {
      setSelectedId(String(initialPolygon.id));
      setIdLindongan(String(initialPolygon.id_lindongan || ""));
      setTingkat(initialPolygon.tingkat || "lindongan");
      setWarnaArea(initialPolygon.warna_area || "#3B82F6");
      setWarnaGaris(initialPolygon.warna_garis || "#1D4ED8");
      setGeojsonText(
        initialPolygon.geojson
          ? JSON.stringify(initialPolygon.geojson, null, 2)
          : "",
      );
    } else {
      setSelectedId("");
      setIdLindongan(
        lindonganList.length > 0 ? String(lindonganList[0].id) : "",
      );
      setTingkat("lindongan");
      setWarnaArea("#3B82F6");
      setWarnaGaris("#1D4ED8");
      setGeojsonText("");
    }
  }, [isOpen, initialPolygon, lindonganList]);

  // Pratinjau GeoJSON pada peta mini saat drawer terbuka
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 14,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    // Dukungan opsional Leaflet Geoman jika terpasang di proyek
    if (map.pm?.addControls) {
      map.pm.addControls({
        position: "topleft",
        drawCircle: false,
        drawCircleMarker: false,
        drawMarker: false,
        drawPolyline: false,
        drawRectangle: false,
        cutPolygon: false,
        rotateMode: false,
      });

      map.on("pm:create", (e) => {
        if (previewLayerRef.current) {
          map.removeLayer(previewLayerRef.current);
        }
        const layer = e.layer;
        previewLayerRef.current = layer;
        const geo = layer.toGeoJSON();
        const norm = extractPolygonGeometry(geo);
        if (norm) {
          setGeojsonText(JSON.stringify(norm, null, 2));
        }
      });
    }

    mapRef.current = map;
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      map.remove();
      mapRef.current = null;
      previewLayerRef.current = null;
    };
  }, [isOpen]);

  // Sinkronkan perubahan teks GeoJSON ke layer pratinjau
  useEffect(() => {
    const map = mapRef.current;
    if (!isOpen || !map) return;

    if (previewLayerRef.current) {
      map.removeLayer(previewLayerRef.current);
      previewLayerRef.current = null;
    }

    if (!geojsonText.trim()) return;

    try {
      const parsed = JSON.parse(geojsonText);
      const norm = extractPolygonGeometry(parsed);
      if (!norm) return;

      const layer = L.geoJSON(norm, {
        style: {
          color: warnaGaris || "#1D4ED8",
          weight: 2.5,
          fillColor: warnaArea || "#3B82F6",
          fillOpacity: 0.35,
        },
      }).addTo(map);

      previewLayerRef.current = layer;
      const b = layer.getBounds();
      if (b.isValid()) {
        map.fitBounds(b, { padding: [24, 24], maxZoom: 17 });
      }
    } catch {
      // Abaikan saat user sedang mengetik JSON
    }
  }, [isOpen, geojsonText, warnaArea, warnaGaris]);

  if (!isOpen) return null;

  const handlePickExistingPolygon = (polyIdStr) => {
    setSelectedId(polyIdStr);
    if (!polyIdStr) {
      setIdLindongan(
        lindonganList.length > 0 ? String(lindonganList[0].id) : "",
      );
      setTingkat("lindongan");
      setWarnaArea("#3B82F6");
      setWarnaGaris("#1D4ED8");
      setGeojsonText("");
      return;
    }

    const found = existingPolygons.find(
      (item) => String(item.id) === String(polyIdStr),
    );
    if (found) {
      setIdLindongan(String(found.id_lindongan || ""));
      setTingkat(found.tingkat || "lindongan");
      setWarnaArea(found.warna_area || "#3B82F6");
      setWarnaGaris(found.warna_garis || "#1D4ED8");
      setGeojsonText(
        found.geojson ? JSON.stringify(found.geojson, null, 2) : "",
      );
    }
  };

  const handleUploadGeojsonFile = (e) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = String(reader.result || "");
        const parsed = JSON.parse(raw);
        const norm = extractPolygonGeometry(parsed);
        if (!norm) {
          setErrorMsg(
            "File GeoJSON harus berisi geometri bertipe Polygon atau MultiPolygon.",
          );
          return;
        }
        setGeojsonText(JSON.stringify(norm, null, 2));
      } catch {
        setErrorMsg("File tidak berisi struktur JSON / GeoJSON yang valid.");
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!idLindongan) {
      setErrorMsg(`Pilih ${sebutanWilayah} terlebih dahulu.`);
      return;
    }

    if (!tingkat.trim()) {
      setErrorMsg("Tingkat poligon wajib dipilih.");
      return;
    }

    let normalizedGeo;
    try {
      const parsed = JSON.parse(geojsonText);
      normalizedGeo = extractPolygonGeometry(parsed);
    } catch {
      normalizedGeo = null;
    }

    if (!normalizedGeo) {
      setErrorMsg(
        "Geometri GeoJSON tidak valid. Unggah file .geojson/.json atau gambar/tempel objek Polygon / MultiPolygon.",
      );
      return;
    }

    setSaving(true);
    try {
      const targetId =
        selectedId || (isEditMode ? String(initialPolygon.id) : "");
      const endpoint = targetId
        ? `/api/pemerintahan/profil/peta/polygon/${targetId}`
        : "/api/pemerintahan/profil/peta/polygon";
      const method = targetId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_lindongan: Number(idLindongan),
          tingkat: tingkat.trim(),
          geojson: normalizedGeo,
          warna_area: warnaArea,
          warna_garis: warnaGaris,
        }),
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menyimpan poligon wilayah.");
      }

      onSuccess?.(json.data, Boolean(targetId));
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan poligon.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const targetId =
      selectedId || (isEditMode ? String(initialPolygon.id) : "");
    if (!targetId) return;

    setDeleting(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/pemerintahan/profil/peta/polygon/${targetId}`,
        { method: "DELETE" },
      );
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menghapus poligon wilayah.");
      }
      onSuccess?.(null, true, true);
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menghapus poligon.");
    } finally {
      setDeleting(false);
    }
  };

  const activeTargetId =
    selectedId || (isEditMode ? String(initialPolygon.id) : "");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white h-full border-l border-[#D9E7FF] shadow-2xl flex flex-col">
        {/* Header Drawer */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-[#F4F8FF]/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center shrink-0">
              <Pentagon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0B1F4D]">
                Kelola Poligon Wilayah
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tambah baru atau perbarui poligon batas per {sebutanWilayah}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || deleting}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Scrollable */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Pilih Poligon Tersimpan untuk Diedit atau Buat Baru */}
          {existingPolygons.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="pilih_poligon_edit"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Mode Aksi Poligon
              </label>
              <select
                id="pilih_poligon_edit"
                value={selectedId}
                onChange={(e) => handlePickExistingPolygon(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F4F8FF]/60 text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              >
                <option value="">+ Buat Poligon Wilayah Baru</option>
                {existingPolygons.map((poly) => (
                  <option key={poly.id} value={String(poly.id)}>
                    Edit:{" "}
                    {poly.lindongan?.nama_lindongan ||
                      `${sebutanWilayah} #${poly.id_lindongan}`}{" "}
                    ({poly.tingkat})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Wilayah Lindongan & Tingkat Poligon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="poly_lindongan"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Wilayah {sebutanWilayah}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <select
                id="poly_lindongan"
                value={idLindongan}
                onChange={(e) => setIdLindongan(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              >
                <option value="">-- Pilih {sebutanWilayah} --</option>
                {lindonganList.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.nama_lindongan}
                    {item.nama_kepala ? ` (${item.nama_kepala})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="poly_tingkat"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Tingkat Poligon <span className="text-rose-500">*</span>
              </label>
              <select
                id="poly_tingkat"
                value={tingkat}
                onChange={(e) => setTingkat(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              >
                {DEFAULT_TINGKAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Warna Area & Warna Garis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="warna_area_input"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Warna Area (Fill)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={warnaArea}
                  onChange={(e) => setWarnaArea(e.target.value)}
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer bg-white p-0.5"
                />
                <input
                  id="warna_area_input"
                  type="text"
                  maxLength={7}
                  value={warnaArea}
                  onChange={(e) => setWarnaArea(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 font-mono text-xs font-bold text-[#0B1F4D]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="warna_garis_input"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Warna Garis (Stroke)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={warnaGaris}
                  onChange={(e) => setWarnaGaris(e.target.value)}
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer bg-white p-0.5"
                />
                <input
                  id="warna_garis_input"
                  type="text"
                  maxLength={7}
                  value={warnaGaris}
                  onChange={(e) => setWarnaGaris(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 font-mono text-xs font-bold text-[#0B1F4D]"
                />
              </div>
            </div>
          </div>

          {/* Kanvas Pratinjau Geometri */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0B1F4D]">
                Pratinjau Geometri Peta
              </span>
              <span className="text-[11px] text-slate-400">
                Mendukung gambar poligon bila Geoman aktif
              </span>
            </div>
            <div
              ref={mapContainerRef}
              className="w-full h-52 rounded-2xl border border-[#D9E7FF] overflow-hidden z-0"
            />
          </div>

          {/* Upload File GeoJSON & Teks JSON */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="geojson_textarea"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Geometri GeoJSON (Polygon / MultiPolygon){" "}
                <span className="text-rose-500">*</span>
              </label>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F8FF] hover:bg-blue-100/70 text-[#123B7A] border border-[#D9E7FF] text-[11px] font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#155EEF]" />
                <span>Upload .geojson / .json</span>
                <input
                  type="file"
                  accept=".geojson,.json,application/geo+json,application/json"
                  onChange={handleUploadGeojsonFile}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              id="geojson_textarea"
              rows={6}
              value={geojsonText}
              onChange={(e) => setGeojsonText(e.target.value)}
              placeholder='{"type":"Polygon","coordinates":[[[125.51,3.51],[125.52,3.51],[125.52,3.52],[125.51,3.52],[125.51,3.51]]]}'
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-[11px] text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
            />
          </div>

          {/* Footer Tombol */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div>
              {activeTargetId && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving || deleting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>Hapus</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={saving || deleting}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={saving || deleting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? "Menyimpan..." : "Simpan Poligon"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
