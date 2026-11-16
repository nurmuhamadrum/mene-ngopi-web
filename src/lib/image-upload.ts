import { createClient } from "./supabase/client";

export const DEFAULT_MENU_IMAGE =
  "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop";

export const DEFAULT_ARTICLE_IMAGE =
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1200&auto=format&fit=crop";

export const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop";

export const MAX_IMAGE_FILE_SIZE_MB = 5;
export const MAX_IMAGE_FILE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;
export const STORAGE_BUCKET_NAME = "mene-images";

export interface CompressionResult {
  file: File;
  blob: Blob;
  previewUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
  reductionPercentage: number;
}

/**
 * Validasi tipe file dan ukuran file sebelum diproses
 */
export function validateImageFile(file: File, maxMB = MAX_IMAGE_FILE_SIZE_MB): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Tidak ada file yang dipilih." };
  }

  if (!file.type.startsWith("image/")) {
    return {
      valid: false,
      error: `File harus berupa gambar (JPG, PNG, WebP, AVIF). Tipe file terdeteksi: ${file.type || "tidak dikenal"}.`,
    };
  }

  const maxBytes = maxMB * 1024 * 1024;
  if (file.size > maxBytes) {
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Ukuran file (${fileSizeMB} MB) melebihi batas maksimal ${maxMB} MB. Silakan pilih foto dengan resolusi lebih kecil.`,
    };
  }

  return { valid: true };
}

/**
 * Kompres gambar di sisi browser menggunakan Canvas API:
 * - Menjaga aspect ratio, batasi dimensi maksimal 1200x1200px (sangat tajam untuk layar Retina/desktop)
 * - Simpan dalam format WebP (kualitas 0.82) sehingga hemat ukuran tanpa terlihat pecah
 */
export async function compressImage(
  file: File,
  maxDimension = 1200,
  quality = 0.82
): Promise<CompressionResult> {
  const originalSizeKB = Math.round(file.size / 1024);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Hitung scaling tanpa merusak rasio gambar
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Gagal menginisialisasi context canvas gambar."));
          return;
        }

        // Aktifkan kualitas smoothing terbaik
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // Draw image ke canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Export ke WebP (format modern & sangat ringan)
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengompresi gambar."));
              return;
            }

            const cleanFileName = file.name
              .replace(/\.[^/.]+$/, "")
              .toLowerCase()
              .replace(/[^a-z0-9_-]/g, "-")
              .slice(0, 40);

            const compressedFile = new File([blob], `${cleanFileName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            });

            const compressedSizeKB = Math.round(blob.size / 1024);
            const reductionPercentage = Math.max(
              0,
              Math.round(((file.size - blob.size) / file.size) * 100)
            );
            const previewUrl = URL.createObjectURL(blob);

            resolve({
              file: compressedFile,
              blob,
              previewUrl,
              originalSizeKB,
              compressedSizeKB,
              reductionPercentage,
            });
          },
          "image/webp",
          quality
        );
      };

      img.onerror = () => reject(new Error("Gagal memuat gambar untuk proses kompresi."));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload gambar langsung ke Supabase Storage (bucket: mene-images).
 * Jika bucket belum aktif atau offline, otomatis fallback ke base64 Data URL
 * agar proses simpan admin tidak pernah terblokir/gagal.
 */
export async function uploadImageToStorage(
  file: File | Blob,
  folder: "menu" | "articles" | "cafe" | "gallery" = "menu",
  customName?: string
): Promise<{ url: string; isFallback: boolean; error?: string }> {
  const supabase = createClient();

  // Konversi blob ke base64 fallback jika diperlukan
  const getBase64Fallback = async (): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  if (!supabase) {
    const base64Url = await getBase64Fallback();
    return {
      url: base64Url,
      isFallback: true,
      error: "Supabase belum terkonfigurasi. Menggunakan penyimpanan data lokal.",
    };
  }

  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const fileName = customName ? `${customName}.webp` : `${timestamp}-${randomStr}.webp`;
  const filePath = `${folder}/${fileName}`;

  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET_NAME)
      .upload(filePath, file, {
        contentType: "image/webp",
        upsert: true,
      });

    if (error) {
      console.warn("Supabase storage upload issue:", error.message);
      const base64Url = await getBase64Fallback();
      return {
        url: base64Url,
        isFallback: true,
        error: `Supabase Storage info: ${error.message}. Foto tersimpan secara lokal.`,
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET_NAME)
      .getPublicUrl(data?.path || filePath);

    return {
      url: publicUrlData.publicUrl,
      isFallback: false,
    };
  } catch (err: unknown) {
    console.error("Gagal upload gambar ke Supabase Storage:", err);
    const base64Url = await getBase64Fallback();
    return {
      url: base64Url,
      isFallback: true,
      error: (err as Error)?.message || "Gagal mengunggah ke storage.",
    };
  }
}

/**
 * Hapus file dari Supabase Storage jika URL berasal dari bucket mene-images.
 * Tidak menghapus jika URL adalah gambar default atau link eksternal (Unsplash, dll).
 */
export async function deleteImageFromStorage(imageUrl?: string): Promise<boolean> {
  if (!imageUrl) return false;

  // Jangan hapus jika gambar default, gambar base64 lokal, atau link eksternal
  if (
    imageUrl === DEFAULT_MENU_IMAGE ||
    imageUrl === DEFAULT_ARTICLE_IMAGE ||
    imageUrl === DEFAULT_HERO_IMAGE ||
    imageUrl.startsWith("data:") ||
    !imageUrl.includes(STORAGE_BUCKET_NAME)
  ) {
    return false;
  }

  const supabase = createClient();
  if (!supabase) return false;

  try {
    const bucketMarker = `/${STORAGE_BUCKET_NAME}/`;
    const markerIndex = imageUrl.indexOf(bucketMarker);
    if (markerIndex === -1) return false;

    // Ambil path file setelah nama bucket (misal: "menu/173165...-kopi.webp")
    const filePath = imageUrl.substring(markerIndex + bucketMarker.length).split("?")[0];
    if (!filePath) return false;

    const { error } = await supabase.storage.from(STORAGE_BUCKET_NAME).remove([filePath]);
    if (error) {
      console.warn("Peringatan saat menghapus file storage:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Gagal menghapus file dari storage:", err);
    return false;
  }
}


