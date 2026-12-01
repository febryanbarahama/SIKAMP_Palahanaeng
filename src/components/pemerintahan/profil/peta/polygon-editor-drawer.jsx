"use client";

import { useState, useEffect, useRef } from "react";
import {
  X,
  Save,
  Loader2,
  Pentagon,
  Upload,
  Trash2,
  MousePointerClick,
  Undo2,
  CheckCircle2,
  Code2,
  CopyPlus,
} from "lucide-react";

const DEFAULT_TINGKAT_OPTIONS = [
  { value: "lindongan", label: "Lindongan" },
  { value: "kampung", label: "Kampung" },
  { value: "dusun", label: "Dusun" },
  { value: "rw", label: "RW" },
  { value: "rt", label: "RT" },
];

// Fallback pusat default Kampung Palahanaeng, Kec. Tabukan Tengah
const DEFAULT_CENTER = [3.598187, 125.572399];

function createPinDivIcon(
  L,
  { fill = "#155EEF", stroke = "#FFFFFF", label = "" },
) {
  const safeLabel = String(label).replace(/</g, "&lt;");
  return L.divIcon({
    className: "custom-map-pin-marker",
    html: `
      <div style="
        position: relative;
        width: 32px;
        height: 40px;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        filter: drop-shadow(0 6px 10px rgba(11, 31, 77, 0.28));
      ">
        <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 1.5C8.268 1.5 2 7.768 2 15.5C2 25.875 16 38.5 16 38.5C16 38.5 30 25.875 30 15.5C30 7.768 23.732 1.5 16 1.5Z"
            fill="${fill}"
            stroke="${stroke}"
            stroke-width="2.2"
          />
          <circle cx="16" cy="15.2" r="8.2" fill="#FFFFFF" fill-opacity="0.96" />
        </svg>
        <span style="
          position: absolute;
          top: 8px;
          left: 0;
          right: 0;
          text-align: center;
          font-size: 10px;
          font-weight: 800;
          line-height: 14px;
          color: #0B1F4D;
          font-family: system-ui, -apple-system, sans-serif;
        ">${safeLabel}</span>
      </div>
    `,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    tooltipAnchor: [0, -36],
  });
}

function parseCoord(val) {
  if (val === null || val === undefined) return null;
  const cleaned = String(val).trim().replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isNaN(num) ? null : num;
}

function isValidLatLng(lat, lng) {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function isValidLngLat(lng, lat) {
  return isValidLatLng(lat, lng);
}

function buildPolygonFromLatLngs(latLngPoints) {
  if (!Array.isArray(latLngPoints) || latLngPoints.length < 3) return null;

  const ring = latLngPoints
    .map((pt) => [
      Number(Number(pt.lng).toFixed(6)),
      Number(Number(pt.lat).toFixed(6)),
    ])
    .filter(([lng, lat]) => isValidLngLat(lng, lat));

  if (ring.length < 3) return null;

  const first = ring[0];
  const last = ring[ring.length - 1];
  const closedRing =
    first[0] === last[0] && first[1] === last[1] ? ring : [...ring, [...first]];

  return {
    type: "Polygon",
    coordinates: [closedRing],
  };
}

function extractRingFromPolygonGeometry(geom) {
  if (!geom || typeof geom !== "object") return [];
  if (geom.type === "Polygon" && Array.isArray(geom.coordinates?.[0])) {
    return geom.coordinates[0]
      .filter(
        (coord) => Array.isArray(coord) && isValidLngLat(coord[0], coord[1]),
      )
      .map(([lng, lat]) => ({ lat, lng }));
  }
  if (
    geom.type === "MultiPolygon" &&
    Array.isArray(geom.coordinates?.[0]?.[0])
  ) {
    return geom.coordinates[0][0]
      .filter(
        (coord) => Array.isArray(coord) && isValidLngLat(coord[0], coord[1]),
      )
      .map(([lng, lat]) => ({ lat, lng }));
  }
  return [];
}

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

function parseKmlCoordinatesToPolygon(kmlText) {
  try {
    const parser = new DOMParser();
    const xml = parser.parseFromString(kmlText, "text/xml");
    const coordEl =
      xml.querySelector("Polygon outerBoundaryIs linearRing coordinates") ||
      xml.querySelector("coordinates");
    if (!coordEl?.textContent) return null;

    const pairs = coordEl.textContent
      .trim()
      .split(/\s+/)
      .map((token) => token.split(",").map(Number))
      .filter(([lng, lat]) => isValidLngLat(lng, lat))
      .map(([lng, lat]) => [Number(lng.toFixed(6)), Number(lat.toFixed(6))]);

    if (pairs.length < 3) return null;
    const first = pairs[0];
    const last = pairs[pairs.length - 1];
    const closed =
      first[0] === last[0] && first[1] === last[1]
        ? pairs
        : [...pairs, [...first]];

    return {
      type: "Polygon",
      coordinates: [closed],
    };
  } catch {
    return null;
  }
}

export default function PolygonEditorDrawer({
  isOpen,
  onClose,
  onSuccess,
  lindonganList = [],
  existingPolygons = [],
  initialPolygon = null,
  initialLatitude = "",
  initialLongitude = "",
  sebutanWilayah = "Lindongan",
}) {
  const isEditMode = Boolean(initialPolygon?.id);

  const [selectedId, setSelectedId] = useState("");
  const [idLindongan, setIdLindongan] = useState("");
  const [tingkat, setTingkat] = useState("lindongan");
  const [warnaArea, setWarnaArea] = useState("#3B82F6");
  const [warnaGaris, setWarnaGaris] = useState("#1D4ED8");

  const [geojsonObj, setGeojsonObj] = useState(null);
  const [drawPoints, setDrawPoints] = useState([]);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const [rawJsonInput, setRawJsonInput] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const officeLayerGroupRef = useRef(null);
  const drawLayerGroupRef = useRef(null);
  const leafletLibRef = useRef(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    isDrawingRef.current = isDrawingMode;
  }, [isDrawingMode]);

  const getOfficeCenter = () => {
    const pLat = parseCoord(initialLatitude);
    const pLng = parseCoord(initialLongitude);
    return isValidLatLng(pLat, pLng) ? [pLat, pLng] : DEFAULT_CENTER;
  };

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    setShowRawJson(false);

    if (initialPolygon) {
      const norm = extractPolygonGeometry(initialPolygon.geojson);
      setSelectedId(String(initialPolygon.id));
      setIdLindongan(String(initialPolygon.id_lindongan || ""));
      setTingkat(initialPolygon.tingkat || "lindongan");
      setWarnaArea(initialPolygon.warna_area || "#3B82F6");
      setWarnaGaris(initialPolygon.warna_garis || "#1D4ED8");
      setGeojsonObj(norm);
      setDrawPoints(extractRingFromPolygonGeometry(norm));
      setRawJsonInput(norm ? JSON.stringify(norm, null, 2) : "");
      setIsDrawingMode(false);
    } else {
      setSelectedId("");
      setIdLindongan(
        lindonganList.length > 0 ? String(lindonganList[0].id) : "",
      );
      setTingkat("lindongan");
      setWarnaArea("#3B82F6");
      setWarnaGaris("#1D4ED8");
      setGeojsonObj(null);
      setDrawPoints([]);
      setRawJsonInput("");
      setIsDrawingMode(true);
    }
  }, [isOpen, initialPolygon, lindonganList]);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    let cancelled = false;
    let mapInstance = null;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletLibRef.current = L;

      const center = getOfficeCenter();
      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 16,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const officeGroup = L.layerGroup().addTo(map);
      const drawGroup = L.layerGroup().addTo(map);
      officeLayerGroupRef.current = officeGroup;
      drawLayerGroupRef.current = drawGroup;

      map.on("click", (e) => {
        if (!isDrawingRef.current) return;
        const { lat, lng } = e.latlng;
        setDrawPoints((prev) => [...prev, { lat, lng }]);
      });

      mapInstance = map;
      mapRef.current = map;

      const t1 = setTimeout(() => {
        if (!cancelled) map.invalidateSize({ animate: false });
      }, 100);
      const t2 = setTimeout(() => {
        if (!cancelled) map.invalidateSize({ animate: false });
      }, 300);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    let cleanupTimers = null;
    initMap().then((fn) => {
      cleanupTimers = fn;
    });

    return () => {
      cancelled = true;
      if (typeof cleanupTimers === "function") cleanupTimers();
      if (mapInstance) {
        mapInstance.remove();
      }
      mapRef.current = null;
      officeLayerGroupRef.current = null;
      drawLayerGroupRef.current = null;
      leafletLibRef.current = null;
    };
  }, [isOpen]);

  // Pin lokasi Kantor Kampung (tidak terhapus saat titik poligon di-update)
  useEffect(() => {
    const officeGroup = officeLayerGroupRef.current;
    const L = leafletLibRef.current;
    if (!isOpen || !officeGroup || !L) return;

    officeGroup.clearLayers();
    const pLat = parseCoord(initialLatitude);
    const pLng = parseCoord(initialLongitude);
    if (isValidLatLng(pLat, pLng)) {
      L.marker([pLat, pLng], {
        interactive: false,
        icon: createPinDivIcon(L, {
          fill: "#F59E0B",
          stroke: "#FFFFFF",
          label: "K",
        }),
      })
        .bindTooltip("Lokasi Kantor Kampung", { direction: "top" })
        .addTo(officeGroup);
    }
  }, [isOpen, initialLatitude, initialLongitude]);

  // Render poligon referensi, garis batas, dan pin bernomor tiap simpul
  useEffect(() => {
    const map = mapRef.current;
    const group = drawLayerGroupRef.current;
    const L = leafletLibRef.current;
    if (!isOpen || !map || !group || !L) return;

    group.clearLayers();

    for (const poly of existingPolygons) {
      if (String(poly.id) === String(selectedId)) continue;
      if (!poly?.geojson) continue;
      try {
        L.geoJSON(poly.geojson, {
          interactive: false,
          style: {
            color: "#94A3B8",
            weight: 1.5,
            dashArray: "4 4",
            fillColor: "#CBD5E1",
            fillOpacity: 0.12,
          },
        }).addTo(group);
      } catch {
        // Lewati geometri referensi yang tidak valid
      }
    }

    if (drawPoints.length > 0) {
      const latLngs = drawPoints.map((p) => [p.lat, p.lng]);

      if (latLngs.length >= 3 && !isDrawingMode) {
        const finalPoly = L.polygon(latLngs, {
          color: warnaGaris || "#1D4ED8",
          weight: 2.5,
          fillColor: warnaArea || "#3B82F6",
          fillOpacity: 0.35,
        }).addTo(group);

        const b = finalPoly.getBounds();
        if (b.isValid()) {
          map.fitBounds(b, { padding: [24, 24], maxZoom: 17 });
        }
      } else {
        L.polyline(latLngs, {
          color: warnaGaris || "#1D4ED8",
          weight: 2.5,
          dashArray: "5 5",
        }).addTo(group);
      }

      latLngs.forEach(([lat, lng], idx) => {
        const isFirst = idx === 0;
        L.marker([lat, lng], {
          icon: createPinDivIcon(L, {
            fill: isFirst ? "#059669" : "#155EEF",
            stroke: "#FFFFFF",
            label: String(idx + 1),
          }),
        })
          .bindTooltip(isFirst ? `Titik Awal (1)` : `Titik ${idx + 1}`, {
            direction: "top",
          })
          .addTo(group);
      });
    } else if (geojsonObj) {
      try {
        const layer = L.geoJSON(geojsonObj, {
          style: {
            color: warnaGaris || "#1D4ED8",
            weight: 2.5,
            fillColor: warnaArea || "#3B82F6",
            fillOpacity: 0.35,
          },
        }).addTo(group);

        const b = layer.getBounds();
        if (b.isValid()) {
          map.fitBounds(b, { padding: [24, 24], maxZoom: 17 });
        }
      } catch {
        // Abaikan jika gagal render
      }
    } else {
      map.setView(getOfficeCenter(), 16, { animate: false });
    }
  }, [
    isOpen,
    drawPoints,
    geojsonObj,
    isDrawingMode,
    warnaArea,
    warnaGaris,
    existingPolygons,
    selectedId,
    initialLatitude,
    initialLongitude,
  ]);

  if (!isOpen) return null;

  const handlePickExistingPolygon = (polyIdStr) => {
    setErrorMsg("");
    setSelectedId(polyIdStr);

    if (!polyIdStr) {
      setIdLindongan(
        lindonganList.length > 0 ? String(lindonganList[0].id) : "",
      );
      setTingkat("lindongan");
      setWarnaArea("#3B82F6");
      setWarnaGaris("#1D4ED8");
      setGeojsonObj(null);
      setDrawPoints([]);
      setRawJsonInput("");
      setIsDrawingMode(true);
      mapRef.current?.setView(getOfficeCenter(), 16, { animate: true });
      return;
    }

    const found = existingPolygons.find(
      (item) => String(item.id) === String(polyIdStr),
    );
    if (found) {
      const norm = extractPolygonGeometry(found.geojson);
      setIdLindongan(String(found.id_lindongan || ""));
      setTingkat(found.tingkat || "lindongan");
      setWarnaArea(found.warna_area || "#3B82F6");
      setWarnaGaris(found.warna_garis || "#1D4ED8");
      setGeojsonObj(norm);
      setDrawPoints(extractRingFromPolygonGeometry(norm));
      setRawJsonInput(norm ? JSON.stringify(norm, null, 2) : "");
      setIsDrawingMode(false);
    }
  };

  const handleFinishDrawing = () => {
    setErrorMsg("");
    const built = buildPolygonFromLatLngs(drawPoints);
    if (!built) {
      setErrorMsg(
        "Klik minimal 3 titik di peta untuk membentuk poligon wilayah.",
      );
      return;
    }
    setGeojsonObj(built);
    setRawJsonInput(JSON.stringify(built, null, 2));
    setIsDrawingMode(false);
  };

  const handleUndoPoint = () => {
    setErrorMsg("");
    setDrawPoints((prev) => prev.slice(0, -1));
    setIsDrawingMode(true);
  };

  const handleClearDrawing = () => {
    setErrorMsg("");
    setDrawPoints([]);
    setGeojsonObj(null);
    setRawJsonInput("");
    setIsDrawingMode(true);
    mapRef.current?.setView(getOfficeCenter(), 16, { animate: true });
  };

  const handleCopyFromExistingTemplate = (templatePolyId) => {
    setErrorMsg("");
    const source = existingPolygons.find(
      (p) => String(p.id) === String(templatePolyId),
    );
    if (!source?.geojson) return;
    const norm = extractPolygonGeometry(source.geojson);
    if (!norm) return;

    setGeojsonObj(norm);
    setDrawPoints(extractRingFromPolygonGeometry(norm));
    setRawJsonInput(JSON.stringify(norm, null, 2));
    setIsDrawingMode(false);
  };

  const handleUploadGeojsonFile = (e) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "").trim();
      if (file.name.toLowerCase().endsWith(".kml")) {
        const kmlPoly = parseKmlCoordinatesToPolygon(content);
        if (!kmlPoly) {
          setErrorMsg(
            "File KML tidak memiliki koordinat poligon yang dapat dibaca.",
          );
          return;
        }
        setGeojsonObj(kmlPoly);
        setDrawPoints(extractRingFromPolygonGeometry(kmlPoly));
        setRawJsonInput(JSON.stringify(kmlPoly, null, 2));
        setIsDrawingMode(false);
        return;
      }

      try {
        const parsed = JSON.parse(content);
        const norm = extractPolygonGeometry(parsed);
        if (!norm) {
          setErrorMsg(
            "File GeoJSON harus berisi geometri bertipe Polygon atau MultiPolygon.",
          );
          return;
        }
        setGeojsonObj(norm);
        setDrawPoints(extractRingFromPolygonGeometry(norm));
        setRawJsonInput(JSON.stringify(norm, null, 2));
        setIsDrawingMode(false);
      } catch {
        setErrorMsg("File tidak berisi struktur GeoJSON/JSON yang valid.");
      }
    };
    reader.readAsText(file);
  };

  const handleApplyRawJson = () => {
    setErrorMsg("");
    try {
      const parsed = JSON.parse(rawJsonInput);
      const norm = extractPolygonGeometry(parsed);
      if (!norm) {
        setErrorMsg("Format GeoJSON harus bertipe Polygon atau MultiPolygon.");
        return;
      }
      setGeojsonObj(norm);
      setDrawPoints(extractRingFromPolygonGeometry(norm));
      setIsDrawingMode(false);
    } catch {
      setErrorMsg("Teks JSON tidak valid. Periksa tanda kurung dan koma.");
    }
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

    let finalGeometry = geojsonObj;
    if (!finalGeometry && drawPoints.length >= 3) {
      finalGeometry = buildPolygonFromLatLngs(drawPoints);
    }
    if (!finalGeometry && rawJsonInput.trim()) {
      try {
        finalGeometry = extractPolygonGeometry(JSON.parse(rawJsonInput));
      } catch {
        finalGeometry = null;
      }
    }

    if (!finalGeometry) {
      setErrorMsg(
        "Belum ada batas poligon. Klik minimal 3 titik di peta lalu klik Tutup Poligon, atau unggah file .geojson / .kml.",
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
          geojson: finalGeometry,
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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs z-999">
      <div className="w-full max-w-xl bg-white h-full border-l border-[#D9E7FF] shadow-2xl flex flex-col">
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
                Gambar langsung di peta atau unggah file batas per{" "}
                {sebutanWilayah.toLowerCase()}.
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

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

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

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0B1F4D]">
                Gambar Batas di Peta ({drawPoints.length} pin)
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsDrawingMode((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    isDrawingMode
                      ? "bg-[#155EEF] text-white"
                      : "bg-[#F4F8FF] text-[#123B7A] border border-[#D9E7FF]"
                  }`}
                >
                  <MousePointerClick className="w-3.5 h-3.5" />
                  <span>
                    {isDrawingMode ? "Mode Klik Aktif" : "Mulai Gambar"}
                  </span>
                </button>

                {drawPoints.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndoPoint}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-bold cursor-pointer"
                    title="Hapus pin terakhir"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>
                )}

                {drawPoints.length >= 3 && isDrawingMode && (
                  <button
                    type="button"
                    onClick={handleFinishDrawing}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tutup Poligon</span>
                  </button>
                )}

                {(drawPoints.length > 0 || geojsonObj) && (
                  <button
                    type="button"
                    onClick={handleClearDrawing}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                  >
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div
              ref={mapContainerRef}
              className="w-full h-64 rounded-2xl border border-[#D9E7FF] overflow-hidden"
            />

            <p className="text-[11px] text-slate-500">
              Pin <strong>K</strong> menandai Kantor Kampung, pin hijau (
              <strong>1</strong>) menandai titik awal, dan pin biru menandai
              sudut berikutnya. Klik minimal 3 titik lalu klik{" "}
              <strong>Tutup Poligon</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F4F8FF] hover:bg-blue-100/70 text-[#123B7A] border border-[#D9E7FF] text-xs font-bold cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#155EEF] shrink-0" />
              <span className="truncate">Upload .geojson / .kml</span>
              <input
                type="file"
                accept=".geojson,.json,.kml,application/geo+json,application/json,application/vnd.google-earth.kml+xml"
                onChange={handleUploadGeojsonFile}
                className="hidden"
              />
            </label>

            {existingPolygons.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F8FF] border border-[#D9E7FF]">
                <CopyPlus className="w-4 h-4 text-[#155EEF] shrink-0" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleCopyFromExistingTemplate(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="w-full bg-transparent text-xs font-bold text-[#123B7A] focus:outline-none cursor-pointer"
                  aria-label="Salin batas dari poligon lain"
                >
                  <option value="">Salin batas wilayah lain...</option>
                  {existingPolygons.map((poly) => (
                    <option key={poly.id} value={String(poly.id)}>
                      {poly.lindongan?.nama_lindongan ||
                        `${sebutanWilayah} #${poly.id_lindongan}`}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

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

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowRawJson((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-[#123B7A] cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>
                {showRawJson
                  ? "Sembunyikan Mode Teknis (JSON)"
                  : "Mode Teknis: Edit GeoJSON Manual"}
              </span>
            </button>

            {showRawJson && (
              <div className="mt-2.5 space-y-2 rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                <textarea
                  rows={5}
                  value={rawJsonInput}
                  onChange={(e) => setRawJsonInput(e.target.value)}
                  placeholder='{"type":"Polygon","coordinates":[[[125.572399,3.598187],[125.5735,3.598187],[125.5735,3.5992],[125.572399,3.5992],[125.572399,3.598187]]]}'
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-[11px] text-[#0B1F4D]"
                />
                <button
                  type="button"
                  onClick={handleApplyRawJson}
                  className="px-3 py-1.5 rounded-lg bg-[#0B1F4D] text-white text-[11px] font-bold cursor-pointer"
                >
                  Terapkan JSON ke Peta
                </button>
              </div>
            )}
          </div>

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
