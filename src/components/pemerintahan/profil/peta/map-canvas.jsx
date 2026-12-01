"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Layers,
  Plus,
  Minus,
  RotateCcw,
  Crosshair,
  Maximize2,
  Minimize2,
  Info,
} from "lucide-react";
import KantorMarkerLayer from "./layers/kantor-marker-layer";
import WilayahPolygonLayer from "./layers/wilayah-polygon-layer";

// Pusat default Kecamatan Tabukan Tengah (Kepulauan Sangihe)
const DEFAULT_CENTER = [3.5167, 125.5167];
const DEFAULT_ZOOM = 14;

const BASEMAPS = {
  osm: {
    id: "osm",
    label: "Peta Jalan (OSM)",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
  },
  satellite: {
    id: "satellite",
    label: "Citra Satelit (Esri)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
  },
};

export default function MapCanvas({
  profil = {},
  polygons = [],
  filterMode = "semua_lindongan",
  selectedLindonganId = null,
  layerVisibility = {
    kantor: true,
    poligon: true,
  },
  onSelectPolygon,
}) {
  const wrapperRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);

  const [mapReady, setMapReady] = useState(false);
  const [basemap, setBasemap] = useState("osm");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const lat = Number(profil?.latitude);
  const lng = Number(profil?.longitude);
  const hasOfficeCoords =
    profil?.latitude !== null &&
    profil?.latitude !== undefined &&
    profil?.latitude !== "" &&
    profil?.longitude !== null &&
    profil?.longitude !== undefined &&
    profil?.longitude !== "" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const hasPolygons = Array.isArray(polygons) && polygons.length > 0;
  const isEmptyState = !hasOfficeCoords && !hasPolygons;

  // Inisialisasi instance Leaflet + ResizeObserver + invalidateSize
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter = hasOfficeCoords ? [lat, lng] : DEFAULT_CENTER;
    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
    });

    const initialTile = L.tileLayer(BASEMAPS.osm.url, {
      attribution: BASEMAPS.osm.attribution,
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = initialTile;
    mapInstanceRef.current = map;
    setMapReady(true);

    const syncSize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize({ animate: false });
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });

    if (wrapperRef.current) {
      resizeObserver.observe(wrapperRef.current);
    }

    const t1 = setTimeout(syncSize, 50);
    const t2 = setTimeout(syncSize, 250);
    const t3 = setTimeout(syncSize, 600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Ganti basemap (OSM / Citra Satelit)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const selected = BASEMAPS[basemap] || BASEMAPS.osm;
    tileLayerRef.current = L.tileLayer(selected.url, {
      attribution: selected.attribution,
      maxZoom: 19,
    }).addTo(map);

    map.invalidateSize({ animate: false });
  }, [basemap]);

  const handleFocusOffice = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || !hasOfficeCoords) return;
    map.setView([lat, lng], 16, { animate: true });
  }, [hasOfficeCoords, lat, lng]);

  const handleResetView = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (Array.isArray(polygons) && polygons.length > 0) {
      try {
        const temp = L.geoJSON(polygons.map((p) => p.geojson).filter(Boolean));
        const b = temp.getBounds();
        if (b.isValid()) {
          map.fitBounds(b, { padding: [32, 32], maxZoom: 16 });
          return;
        }
      } catch {
        // Fallback ke koordinat kantor atau default
      }
    }

    if (hasOfficeCoords) {
      map.setView([lat, lng], DEFAULT_ZOOM, { animate: true });
    } else {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true });
    }
  }, [polygons, hasOfficeCoords, lat, lng]);

  const handleToggleFullscreen = async () => {
    try {
      if (
        !document.fullscreenElement &&
        wrapperRef.current?.requestFullscreen
      ) {
        await wrapperRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize({ animate: false });
      }, 150);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative isolate w-full h-[560px] lg:h-[640px] rounded-3xl border border-[#D9E7FF] bg-white overflow-hidden shadow-sm"
    >
      {/* Kanvas Leaflet */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Layer Modular */}
      {mapReady && mapInstanceRef.current && (
        <>
          <WilayahPolygonLayer
            map={mapInstanceRef.current}
            visible={Boolean(layerVisibility?.poligon)}
            polygons={polygons}
            filterMode={filterMode}
            selectedLindonganId={selectedLindonganId}
            onSelectPolygon={onSelectPolygon}
          />

          <KantorMarkerLayer
            map={mapInstanceRef.current}
            visible={Boolean(layerVisibility?.kantor)}
            latitude={profil?.latitude}
            longitude={profil?.longitude}
            namaKampung={profil?.nama_desa || "Kantor Kampung"}
            alamatKantor={profil?.alamat_kantor || ""}
            onFocusOffice={handleFocusOffice}
          />
        </>
      )}

      {/* Basemap Switcher (Pojok Kanan Atas) */}
      <div className="absolute top-4 right-4 z-[400] bg-white/95 backdrop-blur-xs border border-[#D9E7FF] rounded-2xl p-1.5 shadow-md flex items-center gap-1">
        <span
          className="px-2 text-[#123B7A] flex items-center"
          title="Pilih Basemap"
        >
          <Layers className="w-4 h-4 text-[#155EEF]" />
        </span>
        {Object.values(BASEMAPS).map((bm) => {
          const active = basemap === bm.id;
          return (
            <button
              key={bm.id}
              type="button"
              onClick={() => setBasemap(bm.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[#155EEF] text-white shadow-2xs"
                  : "text-[#123B7A] hover:bg-[#F4F8FF]"
              }`}
            >
              {bm.label}
            </button>
          );
        })}
      </div>

      {/* Utilitas Peta (Pojok Kiri Atas) */}
      <div className="absolute top-4 left-4 z-[400] flex flex-col gap-2">
        <div className="bg-white/95 backdrop-blur-xs border border-[#D9E7FF] rounded-2xl p-1 shadow-md flex flex-col">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="w-9 h-9 rounded-xl hover:bg-[#F4F8FF] text-[#0B1F4D] flex items-center justify-center transition-colors cursor-pointer"
            title="Perbesar peta"
            aria-label="Perbesar peta"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomOut()}
            className="w-9 h-9 rounded-xl hover:bg-[#F4F8FF] text-[#0B1F4D] flex items-center justify-center transition-colors cursor-pointer"
            title="Perkecil peta"
            aria-label="Perkecil peta"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white/95 backdrop-blur-xs border border-[#D9E7FF] rounded-2xl p-1 shadow-md flex flex-col">
          <button
            type="button"
            onClick={handleResetView}
            className="w-9 h-9 rounded-xl hover:bg-[#F4F8FF] text-[#123B7A] flex items-center justify-center transition-colors cursor-pointer"
            title="Reset tampilan seluruh wilayah"
            aria-label="Reset tampilan peta"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {hasOfficeCoords && (
            <button
              type="button"
              onClick={handleFocusOffice}
              className="w-9 h-9 rounded-xl hover:bg-[#F4F8FF] text-[#155EEF] flex items-center justify-center transition-colors cursor-pointer"
              title="Fokus ke Kantor Kampung"
              aria-label="Fokus ke Kantor Kampung"
            >
              <Crosshair className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="w-9 h-9 rounded-xl hover:bg-[#F4F8FF] text-[#0B1F4D] flex items-center justify-center transition-colors cursor-pointer"
            title={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
            aria-label="Layar penuh peta"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Legenda Dinamis (Pojok Kiri Bawah) */}
      {hasPolygons && Boolean(layerVisibility?.poligon) && (
        <div className="absolute bottom-4 left-4 z-[400] max-w-xs bg-white/95 backdrop-blur-xs border border-[#D9E7FF] rounded-2xl p-3.5 shadow-md space-y-2">
          <p className="text-[11px] font-extrabold text-[#0B1F4D] uppercase tracking-wider">
            Legenda Wilayah
          </p>

          {filterMode === "satu_kampung" ? (
            <div className="flex items-center gap-2 text-xs text-[#123B7A] font-semibold">
              <span
                className="w-3.5 h-3.5 rounded-sm shrink-0 border border-[#0B1F4D]"
                style={{ backgroundColor: "rgba(21, 94, 239, 0.35)" }}
              />
              <span>Kesatuan Wilayah Kampung</span>
            </div>
          ) : (
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {polygons.map((row) => {
                const label =
                  row.lindongan?.nama_lindongan ||
                  (row.id_lindongan
                    ? `Wilayah #${row.id_lindongan}`
                    : `Poligon #${row.id}`);
                return (
                  <div
                    key={row.id}
                    className="flex items-center gap-2 text-xs text-[#0B1F4D]"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-sm shrink-0 border"
                      style={{
                        backgroundColor: row.warna_area || "#3B82F6",
                        borderColor: row.warna_garis || "#1D4ED8",
                      }}
                    />
                    <span className="truncate font-medium">{label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Banner Panduan Empty State (Pusat Default Kec. Tabukan Tengah) */}
      {isEmptyState && (
        <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-[400] bg-white/95 backdrop-blur-xs border border-[#D9E7FF] rounded-2xl p-4 shadow-lg flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#F4F8FF] text-[#155EEF] border border-[#D9E7FF] flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-extrabold text-[#0B1F4D]">
              Peta Ditampilkan di Pusat Kec. Tabukan Tengah
            </p>
            <p className="text-slate-600 leading-relaxed">
              Koordinat kantor kampung dan poligon wilayah belum terisi. Gunakan
              tombol <strong>Atur Koordinat</strong> dan{" "}
              <strong>Kelola Poligon</strong> untuk melengkapi data spasial.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
