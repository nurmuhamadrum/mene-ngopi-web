import React from "react";

interface BrandNameProps {
  name?: string;
  dotClassName?: string;
}

export function BrandName({
  name = "mene.",
  dotClassName = "text-mene-orange",
}: BrandNameProps) {
  if (!name) return null;
  if (name.endsWith(".")) {
    const main = name.slice(0, -1);
    return (
      <>
        {main}
        <span className={dotClassName}>.</span>
      </>
    );
  }
  return <>{name}</>;
}

export default BrandName;

