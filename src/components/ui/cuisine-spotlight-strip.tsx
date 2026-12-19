import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Clock, Compass, Globe } from 'lucide-react';
import type { CountryDishItem, CountrySectionData } from '../../data/regionalCatalog';
import { CurrencyType, FALLBACK_RATES, formatPrice } from '../../utils/currency';
import { DishPlateMedia } from '../DishPlateMedia';

interface CuisineSpotlightStripProps {
  sections: CountrySectionData[];
  currency: CurrencyType;
  exchangeRates: Record<string, number>;
  onViewDish: (dish: CountryDishItem) => void;
  onOpenCountryGallery: (countryId: string) => void;
  onFilterByTag: (tag: string) => void;
}

export default function CuisineSpotlightStrip({
  sections,
  currency,
  exchangeRates = FALLBACK_RATES,
  onViewDish,
  onOpenCountryGallery,
  onFilterByTag,
}: CuisineSpotlightStripProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  const activeSection = useMemo(
    () => sections.find((s) => s.id === activeId) ?? sections[0],
    [sections, activeId]
  );

  if (!activeSection) return null;

  const avgTime = Math.round(
    activeSection.dishes.reduce((sum, d) => sum + d.prepTime + d.cookTime, 0) /
      Math.max(1, activeSection.dishes.length)
  );
  const avgPrice =
    activeSection.dishes.reduce((sum, d) => sum + d.price, 0) /
    Math.max(1, activeSection.dishes.length);
  const featuredDish = activeSection.dishes[0];

  return (
    <section
      aria-label="Interactive World Cuisine Explorer"
      className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] shadow-[5px_5px_0_rgba(28,21,18,0.1)] overflow-hidden"
    >
      {/* Interactive region selector bar */}
      <div className="border-b-[1.5px] border-[#1C1512]/15 bg-[#FAF4E8] px-4 sm:px-6 pt-4 pb-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#B82925]">
            <Globe size={13} />
            Interactive Atlas · Pick a Region
          </span>
          <span className="font-mono tabular-nums text-[11px] font-semibold text-[#5C4F46]">
            {sections.length} Regions · {activeSection.dishes.length} Dishes Each
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {sections.map((section) => {
            const isSelected = section.id === activeSection.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveId(section.id)}
                onMouseEnter={() => setActiveId(section.id)}
                className={`relative px-3.5 py-2 rounded-xl font-sans text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isSelected
                    ? 'text-[#FFFDF9]'
                    : 'text-[#4B4039] hover:text-[#1C1512]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="cuisine-atlas-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#B82925] border-[1.5px] border-[#1C1512] shadow-[2px_2px_0_#1C1512]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{section.country}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live region spotlight */}
      <div
        className="relative topas-cream-grid p-6 sm:p-8 lg:p-10 transition-colors duration-500"
        style={{
          backgroundImage: `radial-gradient(60% 80% at 86% 24%, color-mix(in oklab, ${activeSection.accent} 24%, #FAF4E8) 0%, transparent 72%)`,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Copy + quick metrics */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#B82925]">
                  {activeSection.eyebrow}
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1C1512] leading-[1.06]">
                  {activeSection.heading}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#4B4039] leading-relaxed max-w-xl">
                  {activeSection.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 max-w-sm tabular-nums">
                <div className="rounded-xl border-[1.5px] border-[#1C1512]/18 bg-[#FFFDF9]/90 px-3 py-2.5 min-w-0">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78685B] block">
                    Avg Time
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold text-[#1C1512] mt-0.5">
                    <Clock size={12} className="text-[#B82925] shrink-0" />
                    {avgTime}m
                  </span>
                </div>
                <div className="rounded-xl border-[1.5px] border-[#1C1512]/18 bg-[#FFFDF9]/90 px-3 py-2.5 min-w-0">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78685B] block">
                    Avg Cost
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold text-[#245940] mt-0.5 block break-words">
                    {formatPrice(avgPrice, currency, exchangeRates)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onViewDish(featuredDish)}
                  className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#1C1512] bg-[#B82925] hover:bg-[#1C1512] px-4 py-2.5 font-sans text-xs font-bold text-[#FFFDF9] shadow-[3px_3px_0_#1C1512] transition-colors cursor-pointer"
                >
                  Open {featuredDish.heroSubtitle}
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onFilterByTag(activeSection.tag)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] hover:bg-[#F9EBE8] px-4 py-2.5 font-sans text-xs font-bold text-[#1C1512] shadow-[2.5px_2.5px_0_rgba(28,21,18,0.14)] transition-colors cursor-pointer"
                >
                  Filter {activeSection.country} Recipes
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCountryGallery(activeSection.id)}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-bold text-[#B82925] hover:text-[#1C1512] transition-colors cursor-pointer px-1"
                >
                  <Compass size={13} />
                  Full Gallery
                </button>
              </div>
            </div>

            {/* Rotating mini dish fan */}
            <div className="lg:col-span-5 flex items-center justify-center overflow-hidden">
              <div className="relative flex items-center justify-center gap-2 sm:gap-4 py-2">
                {activeSection.dishes.slice(0, 3).map((dish, idx) => {
                  const isCenter = idx === 1;
                  return (
                    <motion.button
                      key={dish.id}
                      type="button"
                      onClick={() => onViewDish(dish)}
                      initial={{ opacity: 0, scale: 0.85, rotate: idx === 0 ? -12 : idx === 2 ? 12 : 0 }}
                      animate={{ opacity: 1, scale: 1, rotate: idx === 0 ? -6 : idx === 2 ? 6 : 0 }}
                      whileHover={{ scale: 1.08, rotate: 0, y: -6 }}
                      transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      title={`View ${dish.name}`}
                      aria-label={`View ${dish.name}`}
                      className={`group relative rounded-full overflow-hidden bg-[#FFFDF9] p-1 sm:p-1.5 border-[1.5px] border-[#1C1512] cursor-pointer focus:outline-none shrink-0 ${
                        isCenter
                          ? 'size-28 sm:size-40 lg:size-44 shadow-[5px_5px_0_#B82925] z-10'
                          : 'size-18 sm:size-26 lg:size-28 shadow-[3px_3px_0_rgba(28,21,18,0.16)] opacity-92 hover:opacity-100 hover:z-20'
                      }`}
                    >
                      <DishPlateMedia
                        image={dish.image}
                        svgVariant={dish.svgVariant}
                        alt={dish.name}
                        loading="lazy"
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
