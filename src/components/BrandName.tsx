import React from "react";
import Image from "next/image";

interface BrandNameProps {
  name?: string;
  dotClassName?: string;
  asImage?: boolean;
  variant?: "dark" | "white";
  className?: string;
  imageClassName?: string;
}

export function BrandName({
  name = "mene.",
  dotClassName = "text-mene-orange",
  asImage = true,
  variant = "dark",
  className = "",
  imageClassName = "",
}: BrandNameProps) {
  const isDefaultMene =
    !name ||
    name.trim().toLowerCase() === "mene." ||
    name.trim().toLowerCase() === "mene";

  if (asImage && isDefaultMene) {
    const src =
      variant === "white"
        ? "/images/mene-brand-logo-white.png"
        : "/images/mene-brand-logo.png";

    return (
      <span className={`inline-flex items-center align-middle ${className}`}>
        <Image
          src={src}
          alt="mene."
          width={1003}
          height={203}
          className={`h-6 sm:h-7 w-auto object-contain shrink-0 ${imageClassName}`}
          priority
        />
      </span>
    );
  }

  if (!name) return null;
  if (name.endsWith(".")) {
    const main = name.slice(0, -1);
    return (
      <span className={className}>
        {main}
        <span className={dotClassName}>.</span>
      </span>
    );
  }
  return <span className={className}>{name}</span>;
}

export default BrandName;

