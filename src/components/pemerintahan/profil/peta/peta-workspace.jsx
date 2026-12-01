"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { MapPin, Pentagon } from "lucide-react";
import MapFilterBar from "./map-filter-bar";
import MapSidebarPanel from "./map-sidebar-panel";

const KantorCoordDialog = dynamic(() => import("./kantor-coord-dialog"), {
  ssr: false,
});

const PolygonEditorDrawer = dynamic(() => import("./polygon-editor-drawer"), {
  ssr: false,
});

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full min-h-[560px] rounded-3xl border border-[#D9E7FF] bg-white flex items-center justify-center text-xs font-semibold text-[#123B7A] animate-pulse">
      Memuat kanvas peta interaktif...
    </div>
  ),
});

export default function PetaWorkspace({
  initialProfil = {},
  initialPolygons = [],
  initialLindongan = [],
}) {
  const [profil, setProfil] = useState(initialProfil || {});
  const [polygons, setPolygons] = useState(
    Array.isArray(initialPolygons) ? initialPolygons : [],
  );
  const [lindonganList, setLindonganList] = useState(
    Array.isArray(initialLindongan) ? initialLindongan : [],
  );

  const [filterMode, setFilterMode] = useState("semua_lindongan");
  const [selectedLindonganId, setSelectedLindonganId] = useState("");
  const [selectedPolygon, setSelectedPolygon] = useState(null);
  const [layerVisibility, setLayerVisibility] = useState({
    kantor: true,
    poligon: true,
  });

  const [coordDialogOpen, setCoordDialogOpen] = useState(false);
  const [polygonDrawerOpen, setPolygonDrawerOpen] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const sebutanWilayah = profil?.sebutan_wilayah_bawahan || "Lindongan";

  const refreshSpatialData = useCallback(async () => {
    try {
      const [profilRes, polyRes, lindRes] = await Promise.allSettled([
        fetch("/api/pemerintahan/profil/info", { cache: "no-store" }),
        fetch("/api/pemerintahan/profil/peta/polygon", { cache: "no-store" }),
        fetch("/api/pemerintahan/profil/lindongan", { cache: "no-store" }),
      ]);

      if (profilRes.status === "fulfilled" && profilRes.value.ok) {
        const pJson = await profilRes.value.json();
        if (pJson.success && pJson.data) {
          setProfil((prev) => ({ ...prev, ...pJson.data }));
        }
      }

      if (polyRes.status === "fulfilled" && polyRes.value.ok) {
        const gJson = await polyRes.value.json();
        if (gJson.success && Array.isArray(gJson.data)) {
          setPolygons(gJson.data);
        }
      }

      if (lindRes.status === "fulfilled" && lindRes.value.ok) {
        const lJson = await lindRes.value.json();
        if (lJson.success && Array.isArray(lJson.data)) {
          setLindonganList(lJson.data);
        }
      }
    } catch (err) {
      console.error("Gagal menyegarkan data peta:", err);
    }
  }, []);

  useEffect(() => {
    if (
      !initialProfil?.id &&
      (!initialPolygons || initialPolygons.length === 0)
    ) {
      refreshSpatialData();
    }
  }, [initialProfil, initialPolygons, refreshSpatialData]);

  const handleSelectLindonganFilter = (lindIdStr) => {
    setSelectedLindonganId(lindIdStr);
    if (!lindIdStr) {
      setSelectedPolygon(null);
      return;
    }
    const matched = polygons.find(
      (p) => String(p.id_lindongan) === String(lindIdStr),
    );
    if (matched) {
      setSelectedPolygon(matched);
    }
  };

  const handleSelectPolygonFromMap = useCallback((polyRow) => {
    setSelectedPolygon(polyRow || null);
    if (polyRow?.id_lindongan) {
      setSelectedLindonganId(String(polyRow.id_lindongan));
    }
  }, []);

  const handleToggleLayer = (layerId) => {
    setLayerVisibility((prev) => ({
      ...prev,
      [layerId]: !prev[layerId],
    }));
  };

  const handleCoordSuccess = (updatedCoord) => {
    setProfil((prev) => ({
      ...prev,
      ...updatedCoord,
    }));
    setFeedback({
      type: "success",
      text: "Koordinat kantor kampung berhasil diperbarui.",
    });
  };

  const handlePolygonSuccess = (_saved, _wasEdit, wasDeleted) => {
    refreshSpatialData();
    setSelectedPolygon(null);
    setFeedback({
      type: "success",
      text: wasDeleted
        ? "Poligon wilayah berhasil dihapus."
        : "Poligon wilayah berhasil disimpan.",
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Peta Kampung */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#D9E7FF]">
        <div>
          <h1 className="text-2xl font-black text-[#0B1F4D] tracking-tight">
            Peta Kampung {profil?.nama_desa || "Palahanaeng"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualisasi spasial titik kantor kampung dan lapisan poligon batas
            per {sebutanWilayah.toLowerCase()}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFeedback({ type: "", text: "" });
              setCoordDialogOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F4F8FF] text-[#123B7A] border border-[#D9E7FF] text-xs font-semibold transition-all cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#155EEF]" />
            <span>Atur Koordinat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFeedback({ type: "", text: "" });
              setPolygonDrawerOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Pentagon className="w-4 h-4" />
            <span>Kelola Poligon</span>
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Filter Bar 3 Mode */}
      <MapFilterBar
        filterMode={filterMode}
        onFilterModeChange={setFilterMode}
        lindonganList={lindonganList}
        selectedLindonganId={selectedLindonganId}
        onSelectLindonganChange={handleSelectLindonganFilter}
        sebutanWilayah={sebutanWilayah}
      />

      {/* Split Asimetris 9 : 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 min-h-[560px]">
          <MapCanvas
            profil={profil}
            polygons={polygons}
            filterMode={filterMode}
            selectedLindonganId={selectedLindonganId}
            layerVisibility={layerVisibility}
            onSelectPolygon={handleSelectPolygonFromMap}
          />
        </div>

        <div className="lg:col-span-3">
          <MapSidebarPanel
            profil={profil}
            layerVisibility={layerVisibility}
            onToggleLayer={handleToggleLayer}
            selectedPolygon={selectedPolygon}
            sebutanWilayah={sebutanWilayah}
            onOpenCoordDialog={() => setCoordDialogOpen(true)}
          />
        </div>
      </div>

      <KantorCoordDialog
        isOpen={coordDialogOpen}
        onClose={() => setCoordDialogOpen(false)}
        onSuccess={handleCoordSuccess}
        initialLatitude={profil?.latitude}
        initialLongitude={profil?.longitude}
      />

      <PolygonEditorDrawer
        isOpen={polygonDrawerOpen}
        onClose={() => setPolygonDrawerOpen(false)}
        onSuccess={handlePolygonSuccess}
        lindonganList={lindonganList}
        existingPolygons={polygons}
        initialPolygon={selectedPolygon}
        initialLatitude={profil?.latitude}
        initialLongitude={profil?.longitude}
        sebutanWilayah={sebutanWilayah}
      />
    </div>
  );
}
