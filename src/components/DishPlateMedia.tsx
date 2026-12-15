import React, { useEffect, useState } from "react";
import { Utensils } from "lucide-react";
import { cn } from "../lib/utils";
import { DEFAULT_DISH_IMAGE, getDishImage } from "../data/dishImages";

export interface DishPlateMediaProps {
  image?: string;
  svgVariant?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

export function DishPlateMedia({
  image,
  svgVariant,
  alt,
  className,
  loading = "lazy",
}: DishPlateMediaProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedSrc = image || (svgVariant ? getDishImage(svgVariant) : DEFAULT_DISH_IMAGE);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  if (!imgFailed && resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={loading}
        className={cn("h-full w-full rounded-full object-cover", className)}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "h-full w-full rounded-full bg-gradient-to-br from-[#F9EBE8] via-[#FAF4E8] to-[#EFE4D1] flex flex-col items-center justify-center p-2 text-center",
        className
      )}
    >
      <Utensils className="size-6 text-[#B82925]/70" />
    </div>
  );
}

export default DishPlateMedia;
