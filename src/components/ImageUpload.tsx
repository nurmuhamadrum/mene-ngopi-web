"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  ImageIcon,
  Sparkles,
  Link as LinkIcon,
  RefreshCw,
} from "lucide-react";
import {
  compressImage,
  validateImageFile,
  uploadImageToStorage,
  MAX_IMAGE_FILE_SIZE_MB,
} from "@/lib/image-upload";

interface ImageUploadProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  defaultImage: string;
  folder?: "menu" | "articles" | "cafe" | "gallery";
  aspectRatio?: "square" | "video";
  onNotify?: (type: "success" | "error" | "info", message: string) => void;
}

export function ImageUpload({
  label = "Foto",
  value,
  onChange,
  defaultImage,
  folder = "menu",
  aspectRatio = "video",
  onNotify,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [compressionStats, setCompressionStats] = useState<{
    originalKB: number;
    compressedKB: number;
    savedPercent: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cek apakah gambar saat ini adalah gambar kustom atau default
  const isDefaultImage = !value || value === defaultImage;
  const displayImage = value || defaultImage;

  const handleFileProcess = async (file: File) => {
    setErrorMsg(null);
    setCompressionStats(null);

    // 1. Validasi Ukuran & Format File (Maksimal 5MB)
    const validation = validateImageFile(file, MAX_IMAGE_FILE_SIZE_MB);
    if (!validation.valid) {
      const errMsg = validation.error || "File tidak valid.";
      setErrorMsg(errMsg);
      onNotify?.("error", errMsg);
      return;
    }

    try {
      setIsUploading(true);

      // 2. Kompresi Gambar Cerdas di Browser (Canvas WebP, max 1200px)
      setUploadProgressText("Mengompresi gambar tanpa pecah...");
      const compressed = await compressImage(file, 1200, 0.82);

      setCompressionStats({
        originalKB: compressed.originalSizeKB,
        compressedKB: compressed.compressedSizeKB,
        savedPercent: compressed.reductionPercentage,
      });

      // 3. Upload ke Supabase Storage (bucket: mene-images)
      setUploadProgressText("Mengunggah ke Supabase Storage...");
      const uploadRes = await uploadImageToStorage(compressed.file, folder);

      onChange(uploadRes.url);

      if (uploadRes.isFallback) {
        onNotify?.(
          "info",
          "Foto dikompresi & disimpan. (Supabase Storage offline/belum siap, menggunakan penyimpanan lokal)"
        );
      } else {
        onNotify?.(
          "success",
          `Foto berhasil diunggah ke Supabase Storage! Hemat ${compressed.reductionPercentage}% storage.`
        );
      }
    } catch (err: unknown) {
      const errText = (err as Error)?.message || "Gagal memproses upload gambar.";
      setErrorMsg(errText);
      onNotify?.("error", errText);
    } finally {
      setIsUploading(false);
      setUploadProgressText("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleResetToDefault = () => {
    onChange(defaultImage);
    setCompressionStats(null);
    setErrorMsg(null);
    onNotify?.("info", "Gambar dikembalikan ke gambar default.");
  };

  const aspectClass =
    aspectRatio === "square" ? "aspect-square max-w-[200px]" : "aspect-[16/9] max-w-full";

  return (
    <div className="space-y-2">
      {/* Label & Header */}
      <div className="flex items-center justify-between">
        <label className="block text-zinc-700 font-semibold text-xs">
          {label}
        </label>
        <span className="text-[11px] text-zinc-400 font-normal">
          Maks. {MAX_IMAGE_FILE_SIZE_MB}MB • Auto-kompres WebP
        </span>
      </div>

      {/* Main Image Box & Dropzone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-2xl p-3 sm:p-4 transition-all duration-200 bg-white ${
          isDragging
            ? "border-mene-orange bg-orange-50/50 scale-[1.01]"
            : "border-zinc-200 hover:border-zinc-300"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {/* Preview Image Thumbnail */}
          <div
            className={`relative rounded-xl overflow-hidden border border-zinc-200/80 bg-zinc-100 shrink-0 w-full sm:w-44 ${aspectClass} shadow-inner group`}
          >
            <BlurImage
              src={displayImage}
              alt="Preview"
              fill
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />

            {/* Status Badge Over Image */}
            <div className="absolute top-2 left-2 z-10">
              {isDefaultImage ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-900/75 text-zinc-100 backdrop-blur-sm shadow flex items-center gap-1">
                  <ImageIcon className="w-2.5 h-2.5 text-zinc-300" />
                  Default
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-600/90 text-white backdrop-blur-sm shadow flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Foto Kustom
                </span>
              )}
            </div>

            {/* Overlay Loading if Uploading */}
            {isUploading && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-2 text-center text-white z-20 animate-in fade-in">
                <Loader2 className="w-6 h-6 animate-spin text-mene-orange mb-1.5" />
                <span className="text-[11px] font-medium leading-tight">
                  {uploadProgressText}
                </span>
              </div>
            )}
          </div>

          {/* Action Area & Controls */}
          <div className="flex-1 w-full space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-orange-50 text-mene-orange hover:bg-orange-100 border border-orange-200/80 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>{isDefaultImage ? "Pilih & Upload Foto" : "Ganti Foto"}</span>
              </button>

              {!isDefaultImage && (
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-red-600 hover:bg-red-50 border border-zinc-200 hover:border-red-200 transition-all cursor-pointer"
                  title="Kembalikan ke gambar default"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Pakai Default</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-medium text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-all cursor-pointer ml-auto"
                title="Gunakan link URL langsung jika perlu"
              >
                <LinkIcon className="w-3 h-3" />
                <span>{showUrlInput ? "Tutup URL" : "Input URL"}</span>
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Tarik & jatuhkan (drag & drop) foto ke sini, atau klik tombol di atas.
              Foto otomatis dikompresi agar loading web super cepat & tidak membebani kuota storage.
            </p>

            {/* Compression Stats Badge */}
            {compressionStats && (
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-[11px] animate-in fade-in slide-in-from-top-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-semibold">Kompresi Berhasil:</span>
                <span>
                  {compressionStats.originalKB} KB ➔{" "}
                  <strong>{compressionStats.compressedKB} KB</strong> (Hemat{" "}
                  {compressionStats.savedPercent}%)
                </span>
              </div>
            )}

            {/* Error Feedback */}
            {errorMsg && (
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Optional Manual URL Input */}
        {showUrlInput && (
          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center gap-2 animate-in fade-in">
            <span className="text-[11px] text-zinc-500 font-medium shrink-0">
              Link URL:
            </span>
            <input
              type="url"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://..."
              className="flex-1 px-3 py-1.5 text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800 focus:outline-none focus:border-mene-orange"
            />
            {value !== defaultImage && (
              <button
                type="button"
                onClick={handleResetToDefault}
                className="text-[11px] text-zinc-400 hover:text-zinc-600 px-2 py-1"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

