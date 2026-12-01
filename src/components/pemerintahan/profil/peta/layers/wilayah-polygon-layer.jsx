"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import union from "@turf/union";

function toGeoJsonFeature(geom, properties = {}) {
  if (!geom || typeof geom !== "object") return null;

  if (geom.type === "Feature" && geom.geometry) {
    return {
      type: "Feature",
      properties: { ...(geom.properties || {}), ...properties },
      geometry: geom.geometry,
    };
  }

  if (
    (geom.type === "Polygon" || geom.type === "MultiPolygon") &&
    Array.isArray(geom.coordinates) &&
    geom.coordinates.length > 0
  ) {
    return {
      type: "Feature",
      properties,
      geometry: {
        type: geom.type,
        coordinates: geom.coordinates,
      },
    };
  }

  return null;
}

function mergePolygonFeatures(features) {
  if (!Array.isArray(features) || features.length === 0) return null;
  if (features.length === 1) return features[0];

  // Kompatibel baik untuk @turf/union v7+ (FeatureCollection) maupun v6 (2 feature)
  try {
    const fcResult = union({
      type: "FeatureCollection",
      features,
    });
    if (fcResult) return fcResult;
  } catch {
    // Coba metode penggabungan berpasangan di bawah
  }

  try {
    let acc = features[0];
    for (let i = 1; i < features.length; i += 1) {
      const merged = union(acc, features[i]);
      if (merged) acc = merged;
    }
    return acc;
  } catch {
    return null;
  }
}

function getCentroidLatLng(geom) {
  try {
    const tempLayer = L.geoJSON(geom);
    const bounds = tempLayer.getBounds();
    if (!bounds.isValid()) return null;
    const center = bounds.getCenter();
    return [center.lat, center.lng];
  } catch {
    return null;
  }
}

export default function WilayahPolygonLayer({
  map,
  visible = true,
  polygons = [],
  filterMode = "semua_lindongan", // "satu_kampung" | "semua_lindongan" | "filter_lindongan"
  selectedLindonganId = null,
  onSelectPolygon,
}) {
  const layerGroupRef = useRef(null);
  const labelGroupRef = useRef(null);
  const lastFittedKeyRef = useRef("");

  useEffect(() => {
    if (!map) return;

    const polyGroup = L.layerGroup().addTo(map);
    const labelGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = polyGroup;
    labelGroupRef.current = labelGroup;

    return () => {
      map.removeLayer(polyGroup);
      map.removeLayer(labelGroup);
      layerGroupRef.current = null;
      labelGroupRef.current = null;
    };
  }, [map]);

  useEffect(() => {
    const polyGroup = layerGroupRef.current;
    const labelGroup = labelGroupRef.current;
    if (!map || !polyGroup || !labelGroup) return;

    polyGroup.clearLayers();
    labelGroup.clearLayers();

    if (!visible || !Array.isArray(polygons) || polygons.length === 0) {
      return;
    }

    // Mode 1: Semua Wilayah (Satu Kampung Utuh)
    if (filterMode === "satu_kampung") {
      const features = polygons
        .map((row) => toGeoJsonFeature(row.geojson, { id: row.id }))
        .filter(Boolean);

      const mergedFeature = mergePolygonFeatures(features);

      if (mergedFeature) {
        const mergedLayer = L.geoJSON(mergedFeature, {
          style: {
            color: "#0B1F4D",
            weight: 3,
            opacity: 0.95,
            fillColor: "#155EEF",
            fillOpacity: 0.22,
          },
        });

        mergedLayer.on("click", () => {
          onSelectPolygon?.(polygons[0]);
        });

        mergedLayer.addTo(polyGroup);

        const fitKey = `satu_kampung_${polygons.length}`;
        if (lastFittedKeyRef.current !== fitKey) {
          const b = mergedLayer.getBounds();
          if (b.isValid()) {
            map.fitBounds(b, { padding: [32, 32], maxZoom: 16 });
            lastFittedKeyRef.current = fitKey;
          }
        }
      }
      return;
    }

    // Mode 2 & 3: Semua Lindongan (Berwarna) atau Filter per Lindongan
    const activeBoundsList = [];

    for (const row of polygons) {
      const feature = toGeoJsonFeature(row.geojson, {
        id: row.id,
        id_lindongan: row.id_lindongan,
      });
      if (!feature) continue;

      const isFilteredMode =
        filterMode === "filter_lindongan" &&
        selectedLindonganId !== null &&
        selectedLindonganId !== undefined &&
        selectedLindonganId !== "";

      const isHighlighted =
        !isFilteredMode ||
        Number(row.id_lindongan) === Number(selectedLindonganId);

      const fillColor = row.warna_area || "#3B82F6";
      const strokeColor = row.warna_garis || "#1D4ED8";

      const geoLayer = L.geoJSON(feature, {
        style: () => ({
          color: strokeColor,
          weight: isHighlighted ? (isFilteredMode ? 3.5 : 2) : 1.2,
          opacity: isHighlighted ? 0.95 : 0.35,
          fillColor,
          fillOpacity: isHighlighted ? (isFilteredMode ? 0.45 : 0.32) : 0.08,
        }),
      });

      geoLayer.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectPolygon?.(row);
      });

      geoLayer.on("mouseover", () => {
        geoLayer.setStyle({
          weight: 3.5,
          fillOpacity: isHighlighted ? 0.5 : 0.18,
        });
      });

      geoLayer.on("mouseout", () => {
        geoLayer.setStyle({
          color: strokeColor,
          weight: isHighlighted ? (isFilteredMode ? 3.5 : 2) : 1.2,
          opacity: isHighlighted ? 0.95 : 0.35,
          fillColor,
          fillOpacity: isHighlighted ? (isFilteredMode ? 0.45 : 0.32) : 0.08,
        });
      });

      geoLayer.addTo(polyGroup);

      if (isHighlighted) {
        const b = geoLayer.getBounds();
        if (b.isValid()) {
          activeBoundsList.push(b);
        }
      }

      const labelText =
        row.lindongan?.nama_lindongan ||
        (row.id_lindongan
          ? `Wilayah #${row.id_lindongan}`
          : `Poligon #${row.id}`);
      const center = getCentroidLatLng(feature);

      if (center && isHighlighted) {
        const labelMarker = L.marker(center, {
          interactive: false,
          icon: L.divIcon({
            className: "lindongan-centroid-label",
            html: `
              <div style="
                transform: translate(-50%, -50%);
                background: rgba(11, 31, 77, 0.88);
                color: #FFFFFF;
                padding: 3px 9px;
                border-radius: 999px;
                font-size: 11px;
                font-weight: 700;
                white-space: nowrap;
                border: 1px solid rgba(255, 255, 255, 0.35);
                box-shadow: 0 4px 10px rgba(11, 31, 77, 0.25);
              ">${String(labelText).replace(/</g, "&lt;")}</div>
            `,
            iconSize: [0, 0],
          }),
        });
        labelMarker.addTo(labelGroup);
      }
    }

    if (
      filterMode === "filter_lindongan" &&
      selectedLindonganId &&
      activeBoundsList.length > 0
    ) {
      const combined = activeBoundsList.reduce(
        (acc, cur) => acc.extend(cur),
        activeBoundsList[0],
      );
      const fitKey = `filter_${selectedLindonganId}`;
      if (lastFittedKeyRef.current !== fitKey && combined.isValid()) {
        map.fitBounds(combined, { padding: [36, 36], maxZoom: 17 });
        lastFittedKeyRef.current = fitKey;
      }
    } else if (filterMode === "semua_lindongan") {
      lastFittedKeyRef.current = "";
    }
  }, [
    map,
    visible,
    polygons,
    filterMode,
    selectedLindonganId,
    onSelectPolygon,
  ]);

  return null;
}
