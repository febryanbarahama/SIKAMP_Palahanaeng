"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { ExternalLink } from "lucide-react";

export default function KantorMarkerLayer({
  map,
  visible = true,
  latitude,
  longitude,
  namaKampung = "Kantor Kampung",
  alamatKantor = "",
  onFocusOffice,
}) {
  const markerRef = useRef(null);

  const hasCoords =
    latitude !== null &&
    latitude !== undefined &&
    latitude !== "" &&
    longitude !== null &&
    longitude !== undefined &&
    longitude !== "" &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude));

  useEffect(() => {
    if (!map) return;

    if (markerRef.current) {
      map.removeLayer(markerRef.current);
      markerRef.current = null;
    }

    if (!visible || !hasCoords) return;

    const lat = Number(latitude);
    const lng = Number(longitude);

    const officeIcon = L.divIcon({
      className: "custom-office-marker",
      html: `
        <div style="
          width: 36px;
          height: 36px;
          border-radius: 9999px;
          background: #155EEF;
          border: 3px solid #FBBF24;
          box-shadow: 0 8px 18px rgba(11, 31, 77, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          font-weight: 800;
          font-size: 12px;
        ">K</div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -20],
    });

    const gmapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    const safeTitle = String(namaKampung || "Kantor Kampung")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const safeAddress = String(alamatKantor || "Alamat kantor belum tercatat")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const popupHtml = `
      <div style="min-width: 210px; font-family: inherit;">
        <div style="font-size: 11px; font-weight: 700; color: #155EEF; text-transform: uppercase; letter-spacing: 0.04em;">
          Titik Pusat Pemerintahan
        </div>
        <div style="font-size: 13px; font-weight: 800; color: #0B1F4D; margin-top: 2px;">
          ${safeTitle}
        </div>
        <div style="font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.4;">
          ${safeAddress}
        </div>
        <div style="font-size: 11px; font-family: monospace; color: #123B7A; margin-top: 6px; background: #F4F8FF; padding: 4px 8px; border-radius: 8px; border: 1px solid #D9E7FF;">
          ${lat.toFixed(6)}, ${lng.toFixed(6)}
        </div>
        <a
          href="${gmapsUrl}"
          target="_blank"
          rel="noopener noreferrer"
          style="
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 6px 10px;
            border-radius: 8px;
            background: #0B1F4D;
            color: #FFFFFF;
            font-size: 11px;
            font-weight: 700;
            text-decoration: none;
          "
        >
          Buka di Google Maps ↗
        </a>
      </div>
    `;

    const marker = L.marker([lat, lng], { icon: officeIcon }).addTo(map);
    marker.bindPopup(popupHtml);
    markerRef.current = marker;

    return () => {
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
    };
  }, [map, visible, hasCoords, latitude, longitude, namaKampung, alamatKantor]);

  if (!hasCoords || !onFocusOffice) return null;

  return (
    <button
      type="button"
      onClick={onFocusOffice}
      className="hidden items-center gap-1 text-[11px] font-semibold text-[#155EEF]"
      aria-hidden="true"
    >
      <ExternalLink className="w-3 h-3" />
    </button>
  );
}
