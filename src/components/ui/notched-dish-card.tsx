import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { DishPlateMedia } from '../DishPlateMedia';

export interface NotchedDishCardProps {
  id?: string;
  imageId?: string;
  image?: string;
  svgVariant?: string;
  imageAlt: string;
  fallbackImage?: string;
  plateSize?: number;
  scoopGap?: number;
  offsetX?: number;
  offsetY?: number;
  outerRadius?: number;
  filletRadius?: number;
  wrapperClassName?: string;
  cardClassName?: string;
  plateClassName?: string;
  borderClassName?: string;
  onClick?: () => void;
  animatePlateOnMount?: boolean;
  children: React.ReactNode;
}

function buildNotchedPath(
  width: number,
  height: number,
  cx: number,
  cy: number,
  scoopRadius: number,
  outerRadius: number,
  filletRadius: number
): string {
  const rf = Math.max(4, filletRadius);
  const combined = scoopRadius + rf;

  const dx1 = Math.sqrt(Math.max(0, combined * combined - (rf - cy) * (rf - cy)));
  const dy2 = Math.sqrt(Math.max(0, combined * combined - (rf - cx) * (rf - cx)));

  const xF1 = cx + dx1;
  const yF2 = cy + dy2;

  const safeW = Math.max(width, xF1 + outerRadius + 4);
  const safeH = Math.max(height, yF2 + outerRadius + 4);
  const rOut = Math.min(outerRadius, safeW / 3, safeH / 3);

  const ratio = scoopRadius / combined;
  const sTopX = cx + (xF1 - cx) * ratio;
  const sTopY = cy + (rf - cy) * ratio;
  const sLeftX = cx + (rf - cx) * ratio;
  const sLeftY = cy + (yF2 - cy) * ratio;

  return [
    `M ${xF1.toFixed(2)} 0`,
    `L ${(safeW - rOut).toFixed(2)} 0`,
    `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 0 1 ${safeW.toFixed(2)} ${rOut.toFixed(2)}`,
    `L ${safeW.toFixed(2)} ${(safeH - rOut).toFixed(2)}`,
    `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 0 1 ${(safeW - rOut).toFixed(2)} ${safeH.toFixed(2)}`,
    `L ${rOut.toFixed(2)} ${safeH.toFixed(2)}`,
    `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 0 1 0 ${(safeH - rOut).toFixed(2)}`,
    `L 0 ${yF2.toFixed(2)}`,
    `A ${rf.toFixed(2)} ${rf.toFixed(2)} 0 0 1 ${sLeftX.toFixed(2)} ${sLeftY.toFixed(2)}`,
    `A ${scoopRadius.toFixed(2)} ${scoopRadius.toFixed(2)} 0 0 0 ${sTopX.toFixed(2)} ${sTopY.toFixed(2)}`,
    `A ${rf.toFixed(2)} ${rf.toFixed(2)} 0 0 1 ${xF1.toFixed(2)} 0`,
    'Z',
  ].join(' ');
}

export function NotchedDishCard({
  id,
  imageId,
  image,
  svgVariant,
  imageAlt,
  fallbackImage,
  plateSize = 92,
  scoopGap = 8,
  offsetX = 18,
  offsetY = 14,
  outerRadius = 22,
  filletRadius = 15,
  wrapperClassName,
  cardClassName,
  plateClassName,
  borderClassName = 'stroke-[#1C1512]/70 group-hover:stroke-[#B82925]',
  onClick,
  animatePlateOnMount = false,
  children,
}: NotchedDishCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const clipId = useId().replace(/:/g, '');
  const [dims, setDims] = useState({ width: 360, height: 340 });

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const updateDims = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0 && h > 0) {
        setDims((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };

    updateDims();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => updateDims());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const plateRadius = plateSize / 2;
  const scoopRadius = plateRadius + scoopGap;

  const padTop = Math.max(0, Math.ceil(plateRadius - offsetY + 4));
  const padLeft = Math.max(0, Math.ceil(plateRadius - offsetX + 4));

  const pathD = useMemo(
    () =>
      buildNotchedPath(
        dims.width,
        dims.height,
        offsetX,
        offsetY,
        scoopRadius,
        outerRadius,
        filletRadius
      ),
    [dims.width, dims.height, offsetX, offsetY, scoopRadius, outerRadius, filletRadius]
  );

  return (
    <div
      id={id}
      onClick={onClick}
      className={cn('relative select-none', wrapperClassName)}
      style={{
        paddingTop: padTop,
        paddingLeft: padLeft,
      }}
    >
      {/* Hidden SVG ClipPath definition in exact userSpaceOnUse pixels */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute opacity-0"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path d={pathD} />
          </clipPath>
        </defs>
      </svg>

      {/* Circular Recipe Dish nestled in the concave top-left corner pocket */}
      <motion.div
        id={imageId}
        initial={animatePlateOnMount ? { opacity: 0, scale: 0.82, rotate: -14 } : false}
        animate={animatePlateOnMount ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: plateSize,
          height: plateSize,
          left: padLeft + offsetX - plateRadius,
          top: padTop + offsetY - plateRadius,
        }}
        className={cn(
          'absolute z-20 rounded-full overflow-hidden bg-[#FFFDF9] p-1.5 shadow-lg ring-[1.5px] ring-[#1C1512]/20 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          plateClassName
        )}
      >
        <DishPlateMedia
          image={image || (svgVariant ? '' : fallbackImage)}
          svgVariant={svgVariant}
          alt={imageAlt}
          loading="lazy"
        />
      </motion.div>

      {/* Shadow wrapper tracing the exact notched card silhouette */}
      <div className="relative flex-1 w-full drop-shadow-[4px_4px_0_rgba(28,21,18,0.09)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:drop-shadow-[6px_6px_0_rgba(184,41,37,0.22)]">
        <div
          ref={cardRef}
          style={{ clipPath: `url(#${clipId})` }}
          className={cn('relative w-full bg-[#FFFDF9]', cardClassName)}
        >
          {children}
        </div>

        {/* Crisp SVG outline along the notched edge & corners */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${dims.width} ${dims.height}`}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        >
          <path
            d={pathD}
            fill="none"
            strokeWidth={1.5}
            className={cn('transition-colors duration-300', borderClassName)}
          />
        </svg>
      </div>
    </div>
  );
}

export default NotchedDishCard;
