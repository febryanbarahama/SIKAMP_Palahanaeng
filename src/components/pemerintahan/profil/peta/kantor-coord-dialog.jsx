"use client";

import { useState, useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import {
  X,
  Save,
  Loader2,
  MapPin,
  ShieldCheck,
  LocateFixed,
  MousePointerClick,
} from "lucide-react";

const DEFAULT_COORD = [3.5167, 125.5167];

function isValidLatLng(lat, lng) {
  return (
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export default function KantorCoordDialog({
  isOpen,
  onClose,
  onSuccess,
  initialLatitude = "",
  initialLongitude = "",
}) {
  const [latInput, setLatInput] = useState("");
  const [lngInput, setLngInput] = useState("");
  const [basemap, setBasemap] = useState("osm");
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const tileLayerRef = useRef(null);
  const leafletLibRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");

    const parsedLat = Number(initialLatitude);
    const parsedLng = Number(initialLongitude);
    const hasValid =
      initialLatitude !== null &&
      initialLatitude !== undefined &&
      initialLatitude !== "" &&
      initialLongitude !== null &&
      initialLongitude !== undefined &&
      initialLongitude !== "" &&
      isValidLatLng(parsedLat, parsedLng);

    setLatInput(hasValid ? String(parsedLat) : String(DEFAULT_COORD[0]));
    setLngInput(hasValid ? String(parsedLng) : String(DEFAULT_COORD[1]));
    setBasemap("osm");
  }, [isOpen, initialLatitude, initialLongitude]);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    let cancelled = false;
    let mapInstance = null;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletLibRef.current = L;

      const startLat = Number(latInput);
      const startLng = Number(lngInput);
      const center = isValidLatLng(startLat, startLng)
        ? [startLat, startLng]
        : DEFAULT_COORD;

      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 16,
      });

      const osmUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      const tile = L.tileLayer(osmUrl, {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.divIcon({
        className: "coord-picker-pin",
        html: `
          <div style="
            width: 34px;
            height: 34px;
            border-radius: 9999px;
            background: #155EEF;
            border: 3px solid #FBBF24;
            box-shadow: 0 8px 18px rgba(11, 31, 77, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #FFFFFF;
            font-weight: 800;
            font-size: 11px;
            cursor: grab;
          ">K</div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker(center, {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        setLatInput(Number(pos.lat).toFixed(6));
        setLngInput(Number(pos.lng).toFixed(6));
      });

      // Klik langsung pada titik mana saja di peta untuk memindahkan pin & mengisi koordinat
      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setLatInput(Number(lat).toFixed(6));
        setLngInput(Number(lng).toFixed(6));
      });

      mapInstance = map;
      mapRef.current = map;
      markerRef.current = marker;
      tileLayerRef.current = tile;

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
      markerRef.current = null;
      tileLayerRef.current = null;
      leafletLibRef.current = null;
    };
  }, [isOpen]);

  // Ganti basemap di dalam modal picker (OSM / Citra Satelit)
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletLibRef.current;
    if (!isOpen || !map || !L) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const isSat = basemap === "satellite";
    tileLayerRef.current = L.tileLayer(
      isSat
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: isSat
          ? "Tiles &copy; Esri"
          : "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      },
    ).addTo(map);
  }, [isOpen, basemap]);

  const handleManualCoordChange = (nextLatStr, nextLngStr) => {
    setLatInput(nextLatStr);
    setLngInput(nextLngStr);

    const nLat = Number(nextLatStr);
    const nLng = Number(nextLngStr);
    if (
      nextLatStr.trim() !== "" &&
      nextLngStr.trim() !== "" &&
      isValidLatLng(nLat, nLng) &&
      markerRef.current &&
      mapRef.current
    ) {
      markerRef.current.setLatLng([nLat, nLng]);
      mapRef.current.panTo([nLat, nLng], { animate: true });
    }
  };

  const handleUseCurrentLocation = () => {
    setErrorMsg("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Browser tidak mendukung geolokasi GPS.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const curLat = Number(pos.coords.latitude).toFixed(6);
        const curLng = Number(pos.coords.longitude).toFixed(6);
        setLatInput(curLat);
        setLngInput(curLng);

        if (markerRef.current && mapRef.current) {
          markerRef.current.setLatLng([Number(curLat), Number(curLng)]);
          mapRef.current.setView([Number(curLat), Number(curLng)], 17, {
            animate: true,
          });
        }
        setLocating(false);
      },
      (err) => {
        setErrorMsg(
          err?.message ||
            "Gagal mengambil lokasi GPS. Pastikan izin lokasi di browser diaktifkan.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const numLat = Number(latInput);
    const numLng = Number(lngInput);

    if (latInput.trim() === "" || !isValidLatLng(numLat, 0)) {
      setErrorMsg("Latitude harus berupa angka desimal antara -90 s/d 90.");
      return;
    }

    if (lngInput.trim() === "" || !isValidLatLng(0, numLng)) {
      setErrorMsg("Longitude harus berupa angka desimal antara -180 s/d 180.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/pemerintahan/profil/peta/koordinat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: numLat,
          longitude: numLng,
        }),
      });

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menyimpan koordinat kantor.");
      }

      onSuccess?.(json.data || { latitude: numLat, longitude: numLng });
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan koordinat.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs overflow-y-auto z-999">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#D9E7FF] shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-[#F4F8FF]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#D9E7FF] text-[#155EEF] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0B1F4D]">
                Atur Koordinat Kantor Kampung
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik titik di peta, geser pin, gunakan GPS, atau isi koordinat
                secara manual.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-2xl bg-[#F4F8FF] border border-[#D9E7FF] px-4 py-3 flex items-center gap-2.5 text-xs text-[#123B7A]">
            <ShieldCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
            <span>
              Penyimpanan hanya memperbarui kolom <strong>latitude</strong> dan{" "}
              <strong>longitude</strong> pada data profil kampung.
            </span>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Baris Aksi Cepat: Basemap & Lokasi GPS */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#123B7A]">
              <MousePointerClick className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Klik di peta untuk memindahkan titik</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#D9E7FF] bg-[#F4F8FF] p-0.5">
                <button
                  type="button"
                  onClick={() => setBasemap("osm")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    basemap === "osm"
                      ? "bg-[#155EEF] text-white"
                      : "text-[#123B7A] hover:bg-white"
                  }`}
                >
                  Peta
                </button>
                <button
                  type="button"
                  onClick={() => setBasemap("satellite")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    basemap === "satellite"
                      ? "bg-[#155EEF] text-white"
                      : "text-[#123B7A] hover:bg-white"
                  }`}
                >
                  Satelit
                </button>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating || saving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4F8FF] text-[#123B7A] border border-[#D9E7FF] text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {locating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#155EEF]" />
                ) : (
                  <LocateFixed className="w-3.5 h-3.5 text-[#155EEF]" />
                )}
                <span>{locating ? "Mencari GPS..." : "Lokasi Saya"}</span>
              </button>
            </div>
          </div>

          {/* Peta Interaktif Klik & Geser Pin */}
          <div
            ref={mapContainerRef}
            className="w-full h-64 rounded-2xl border border-[#D9E7FF] overflow-hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="kantor_lat"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Latitude (-90 s/d 90) <span className="text-rose-500">*</span>
              </label>
              <input
                id="kantor_lat"
                type="number"
                step="any"
                min={-90}
                max={90}
                value={latInput}
                onChange={(e) =>
                  handleManualCoordChange(e.target.value, lngInput)
                }
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-mono text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="kantor_lng"
                className="text-xs font-bold text-[#0B1F4D]"
              >
                Longitude (-180 s/d 180){" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                id="kantor_lng"
                type="number"
                step="any"
                min={-180}
                max={180}
                value={lngInput}
                onChange={(e) =>
                  handleManualCoordChange(latInput, e.target.value)
                }
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-mono text-xs font-bold text-[#0B1F4D] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/20 focus:border-[#155EEF]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? "Menyimpan..." : "Simpan Koordinat"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
