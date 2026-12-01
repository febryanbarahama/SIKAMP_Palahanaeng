"use client";

import { useState, useEffect } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react";

export default function StrukturLightbox({
  isOpen,
  onClose,
  imageUrl = "",
  title = "Bagan Struktur Organisasi",
  subtitle = "",
}) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
    }
  }, [isOpen, imageUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(3, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.75, Number((prev - 0.25).toFixed(2))));
  };

  const handleReset = () => {
    setZoom(1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex flex-col z-999">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-4 bg-[#0B1F4D]/95 border-b border-white/10 text-white">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-bold truncate">{title}</h3>
          {subtitle && (
            <p className="text-xs text-slate-300 truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 0.75}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
            title="Perkecil"
            aria-label="Perkecil gambar"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-mono font-bold min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
            title="Perbesar"
            aria-label="Perbesar gambar"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            title="Reset ukuran"
            aria-label="Reset ukuran gambar"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <a
            href={imageUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#155EEF] hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Unduh</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 flex items-center justify-center transition-colors cursor-pointer ml-1"
            title="Tutup"
            aria-label="Tutup lightbox"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={title}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
          className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl transition-transform duration-150 select-none"
        />
      </div>
    </div>
  );
}
