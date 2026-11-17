"use client";

import { useState, useEffect } from "react";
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

export default function BlurImage({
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
}: BlurImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
    setIsLoading(true);
  }, [src, fallbackSrc]);

  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 animate-pulse z-0 pointer-events-none" />
      )}
      <Image
        src={imgSrc}
        alt={alt || ""}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        loading={props.priority ? undefined : loading}
        className={`transition-all duration-700 ease-out ${
          isLoading
            ? "scale-105 blur-lg grayscale opacity-60"
            : "scale-100 blur-0 grayscale-0 opacity-100"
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
}
