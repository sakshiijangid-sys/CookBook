"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "../../lib/utils";
import type { CountryDishItem, CountrySectionData } from "../../data/regionalCatalog";
import { DishPlateMedia } from "../DishPlateMedia";

type CarouselApi = UseEmblaCarouselType[1];

export interface CountryDishGalleryProps {
  section: CountrySectionData;
  onViewRecipe: (dish: CountryDishItem) => void;
  onFilterInCatalog: (tag: string) => void;
  reversed?: boolean;
  autoplayDelay?: number;
}

export function CountryDishGallery({
  section,
  onViewRecipe,
  onFilterInCatalog,
  reversed = false,
  autoplayDelay = 3600,
}: CountryDishGalleryProps) {
  const dishCount = section.dishes.length;
  const [mainRef, mainApi] = useEmblaCarousel(
    { loop: dishCount >= 2, axis: "x" },
    dishCount > 1
      ? [Autoplay({ delay: autoplayDelay, stopOnInteraction: true, stopOnMouseEnter: true })]
      : []
  );
  const [thumbRef, thumbApi] = useEmblaCarousel({
    loop: dishCount > 2,
    axis: "x",
    containScroll: "trimSnaps",
  });
  const [current, setCurrent] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const plateParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const ringScrollRotate = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  useEffect(() => {
    const apis: (CarouselApi | undefined)[] = [mainApi, thumbApi];
    const cleanups: Array<() => void> = [];

    apis.forEach((api) => {
      if (!api) return;
      const onSelect = () => {
        const selectedIndex = api.selectedScrollSnap();
        setCurrent(selectedIndex);
        apis.forEach((other) => {
          if (other && other !== api) other.scrollTo(selectedIndex);
        });
      };
      api.on("select", onSelect);
      cleanups.push(() => api.off("select", onSelect));
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [mainApi, thumbApi]);

  const handleThumbClick = useCallback(
    (index: number) => {
      mainApi?.scrollTo(index);
    },
    [mainApi]
  );

  const activeDish = section.dishes[current] ?? section.dishes[0];

  return (
    <motion.section
      ref={sectionRef}
      id={`country-${section.id}`}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="scroll-mt-24 rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] shadow-[5px_5px_0_rgba(28,21,18,0.1)] overflow-hidden"
    >
      <div
        className="relative topas-cream-grid p-6 sm:p-10 lg:p-12 space-y-10"
        style={{
          backgroundColor: "#FFFDF9",
          backgroundImage: `radial-gradient(65% 75% at ${reversed ? "12%" : "88%"} 16%, color-mix(in oklab, ${section.accent} 18%, #FAF4E8) 0%, transparent 74%)`,
        }}
      >
        {/* Top Row: Country Eyebrow + Chef Circle Spotlight & Synchronized Rotating Circular Plate */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 items-center">
          <div
            className={cn(
              "flex flex-col justify-center gap-5 lg:col-span-2",
              reversed && "lg:order-2"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#1C1512]/15 pb-2.5">
              <span
                className="inline-flex w-fit max-w-full items-center text-[11px] sm:text-sm font-bold uppercase tracking-[0.14em] text-[#1C1512] border-b-2 pb-1 break-words"
                style={{ borderColor: "#B82925" }}
              >
                {section.eyebrow}
              </span>
              <span className="font-mono tabular-nums text-[11px] font-bold tracking-[0.14em] text-[#B82925] shrink-0">
                {String(current + 1).padStart(2, "0")} / {String(dishCount).padStart(2, "0")}
              </span>
            </div>

            {/* Chef Initials Circle & Tasting Note Moved Below Span */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDish.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-start gap-3.5"
              >
                <div
                  className="size-11 shrink-0 rounded-full border-[1.5px] border-[#1C1512] shadow-[2px_2px_0_#1C1512] flex items-center justify-center text-xs font-extrabold text-[#1C1512] mt-0.5"
                  style={{ backgroundColor: section.accent }}
                  aria-hidden="true"
                >
                  {activeDish.chefInitials}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <p className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1512] leading-tight">
                    {activeDish.name}{' '}
                    <span className="font-sans text-xs font-medium text-[#5C4F46] block sm:inline mt-0.5 sm:mt-0">
                      · {activeDish.chefName}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-[#4B4039] leading-relaxed">
                    {activeDish.tastingNote}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onViewRecipe(activeDish)}
                className="group inline-flex max-w-full items-center gap-2 rounded-xl border-[1.5px] border-[#1C1512] bg-[#B82925] hover:bg-[#1C1512] text-[#FFFDF9] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-[3px_3px_0_#1C1512] text-left"
              >
                <span className="break-words">View {activeDish.heroSubtitle} Recipe</span>
                <ArrowRightIcon className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onFilterInCatalog(section.tag)}
                className="inline-flex max-w-full items-center gap-2 rounded-xl bg-[#FFFDF9] hover:bg-[#FAF4E8] text-[#1C1512] border-[1.5px] border-[#1C1512] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-[2.5px_2.5px_0_rgba(28,21,18,0.16)] break-words"
              >
                Browse All {section.country}
              </motion.button>
            </div>
          </div>

          <div
            className={cn(
              "relative w-full lg:col-span-3",
              reversed && "lg:order-1"
            )}
          >
            {/* Subtle Scroll-Rotated Accent Ring Behind Active Plate */}
            <motion.div
              aria-hidden="true"
              style={{ rotate: ringScrollRotate, borderColor: "#B82925" }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-72 sm:size-80 lg:size-[22rem] rounded-full border border-dashed opacity-35"
            />
            <motion.div style={{ y: plateParallaxY }} ref={mainRef} className="relative overflow-hidden cursor-grab active:cursor-grabbing">
              <div className="-ml-4 flex">
                {section.dishes.map((dish, idx) => {
                  const isActive = current === idx;
                  return (
                    <div
                      key={dish.id}
                      className="min-w-0 shrink-0 grow-0 basis-full pl-4 flex items-center justify-center"
                    >
                      <button
                        type="button"
                        onClick={() => onViewRecipe(dish)}
                        aria-label={`Open ${dish.name} recipe`}
                        className="group relative flex items-center justify-center p-3 cursor-pointer focus:outline-none"
                      >
                        <motion.div
                          animate={{
                            rotate: isActive ? 0 : idx > current ? 18 : -18,
                            scale: isActive ? 1 : 0.88,
                            opacity: isActive ? 1 : 0.65,
                          }}
                          whileHover={{ scale: 1.04, rotate: 5 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                          className="size-64 sm:size-72 lg:size-80 rounded-full overflow-hidden bg-[#FFFDF9] p-2 shadow-[6px_6px_0_rgba(28,21,18,0.12)] ring-2 ring-[#1C1512]/15"
                        >
                          <DishPlateMedia
                            image={dish.image}
                            svgVariant={dish.svgVariant}
                            alt={dish.name}
                            loading="eager"
                          />
                        </motion.div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Row: Full-Width Synchronized Curved-Pedestal Thumbnails */}
        <div className="pt-4 border-t-[1.5px] border-[#1C1512]/12">
          <div className="relative w-full">
            {dishCount > 3 && (
              <>
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-12 bg-gradient-to-r from-[#FFFDF9] via-[#FFFDF9]/80 to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-12 bg-gradient-to-l from-[#FFFDF9] via-[#FFFDF9]/80 to-transparent" />
              </>
            )}
            <div ref={thumbRef} className="overflow-hidden">
              <div className={cn("-ml-3 my-1 flex", dishCount <= 4 && "justify-center")}>
                {section.dishes.map((dish, index) => {
                  const isActive = current === index;
                  return (
                    <motion.div
                      key={dish.id}
                      onClick={() => handleThumbClick(index)}
                      whileHover={{ y: -4, scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="min-w-0 shrink-0 grow-0 basis-1/2 sm:basis-1/3 md:basis-1/6 pl-3 cursor-pointer select-none"
                    >
                      <div className="relative flex flex-col h-36 items-center justify-center pt-1">
                        <div className="relative flex h-28 w-full items-center justify-center">
                          <div
                            className="absolute bottom-0 z-0 transition-colors duration-300"
                            style={{ color: isActive ? "#B82925" : "#C7B8A5" }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="148"
                              height="84"
                              viewBox="0 0 161 92"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M0.682517 80.6118L0.501193 39.6946C0.480127 34.9409 3.80852 30.8294 8.46241 29.8603L148.426 0.713985C154.636 -0.579105 160.465 4.16121 160.465 10.504V80.7397C160.465 86.2674 155.98 90.7465 150.453 90.7397L10.6701 90.5674C5.16936 90.5607 0.706893 86.1125 0.682517 80.6118Z"
                                fill={isActive ? "#F9EBE8" : "#FFFDF9"}
                                stroke="currentColor"
                                strokeWidth={isActive ? 2.2 : 1.3}
                              />
                            </svg>
                          </div>
                          <div
                            className={cn(
                              "relative z-10 size-22 sm:size-24 rounded-full overflow-hidden bg-[#FFFDF9] p-1 shadow-md transition-all duration-300",
                              isActive
                                ? "scale-108 -translate-y-1.5 ring-2 ring-[#B82925] shadow-lg rotate-3"
                                : "opacity-85 hover:opacity-100 ring-1 ring-[#1C1512]/15"
                            )}
                          >
                            <DishPlateMedia
                              image={dish.image}
                              svgVariant={dish.svgVariant}
                              alt={dish.heroSubtitle}
                              loading="lazy"
                            />
                          </div>
                        </div>
                        <span
                          className={cn(
                            "text-[11px] font-bold max-w-full px-1 line-clamp-1 text-center mt-1 transition-colors",
                            isActive ? "text-[#B82925]" : "text-[#5C4F46]"
                          )}
                        >
                          {dish.heroSubtitle}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export default CountryDishGallery;
