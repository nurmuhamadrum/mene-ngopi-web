"use client";

import React, { useState, useEffect, useRef, useCallback, forwardRef } from "react";
import Image, { ImageProps } from "next/image";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";

// SVG Shimmer Base64 Data URL for smooth loading placeholder
const shimmer = (w: number, h: number) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#f4f4f5" offset="20%" />
      <stop stop-color="#e4e4e7" offset="50%" />
      <stop stop-color="#f4f4f5" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#f4f4f5" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1.2s" repeatCount="indefinite"  />
</svg>`;

const toBase64 = (str: string) =>
  typeof window === "undefined"
    ? Buffer.from(str).toString("base64")
    : window.btoa(str);

export const defaultBlurDataURL = `data:image/svg+xml;base64,${toBase64(shimmer(700, 475))}`;

export interface BlurImageProps extends ImageProps {
  wrapperClassName?: string;
  fallbackSrc?: string;
}

const BlurImage = forwardRef<HTMLImageElement, BlurImageProps>(function BlurImage(
  {
    src,
    alt,
    className = "",
    placeholder = "blur",
    blurDataURL = defaultBlurDataURL,
    loading = "lazy",
    fallbackSrc = DEFAULT_MENU_IMAGE,
    onLoad,
    onError,
    ...props
  },
  forwardedRef
) {
  const currentSrc = src || fallbackSrc;
  const [imgSrc, setImgSrc] = useState(currentSrc);
  const [isLoading, setIsLoading] = useState(true);

  const prevSrcRef = useRef(currentSrc);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Helper untuk memeriksa apakah gambar sudah selesai dimuat oleh browser
  const markCompleteIfReady = useCallback((node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) {
      setIsLoading(false);
      return true;
    }
    return false;
  }, []);

  // Update imgSrc hanya jika src berubah secara riil
  useEffect(() => {
    if (prevSrcRef.current !== currentSrc) {
      prevSrcRef.current = currentSrc;
      setImgSrc(currentSrc);
      setIsLoading(true);
    }
  }, [currentSrc]);

  // Callback ref untuk mendeteksi status gambar saat pertama kali di-mount ke DOM
  const handleRef = useCallback(
    (node: HTMLImageElement | null) => {
      imgRef.current = node;

      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        (forwardedRef as React.MutableRefObject<HTMLImageElement | null>).current = node;
      }

      if (!node) return;

      // Jika gambar sudah ada di cache browser, langsung hilangkan blur tanpa menunggu event onLoad
      if (markCompleteIfReady(node)) return;

      // Pasang native load listener sebagai backup jika event onLoad Next.js terlewat
      const handleNativeLoad = () => {
        setIsLoading(false);
      };
      node.addEventListener("load", handleNativeLoad, { once: true });

      // Coba decode secara asynchronous jika didukung browser
      if ("decode" in node) {
        node
          .decode()
          .then(() => {
            setIsLoading(false);
          })
          .catch(() => {
            // Abaikan abort/error decode
          });
      }
    },
    [forwardedRef, markCompleteIfReady]
  );

  // Polling fallback dan safety timeout agar gambar tidak pernah tertahan dalam kondisi blur
  useEffect(() => {
    if (!isLoading) return;

    if (markCompleteIfReady(imgRef.current)) return;

    const interval = setInterval(() => {
      if (markCompleteIfReady(imgRef.current)) {
        clearInterval(interval);
      }
    }, 150);

    // Safety timeout: jika dalam 2.5 detik gambar sudah complete di DOM, paksa lepas blur
    const timer = setTimeout(() => {
      clearInterval(interval);
      if (imgRef.current?.complete) {
        setIsLoading(false);
      }
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isLoading, imgSrc, markCompleteIfReady]);

  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 animate-pulse z-0 pointer-events-none" />
      )}
      <Image
        ref={handleRef}
        src={imgSrc}
        alt={alt || ""}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        loading={props.priority ? undefined : loading}
        className={`transition-all duration-500 ease-out ${
          isLoading
            ? "scale-105 blur-md grayscale opacity-60"
            : "scale-100 blur-none grayscale-0 opacity-100"
        } ${className.replace(/transition-transform/g, "")}`}
        onLoad={(e) => {
          setIsLoading(false);
          if (onLoad) onLoad(e);
        }}
        onError={(e) => {
          if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          }
          setIsLoading(false);
          if (onError) onError(e);
        }}
        {...props}
      />
    </>
  );
});

export default BlurImage;
