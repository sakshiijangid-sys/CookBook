import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Recipe } from '../types';
import { CurrencyType, FALLBACK_RATES, formatPrice } from '../utils/currency';
import { X, Clock, Users, Flame, Check, HeartPulse } from 'lucide-react';
import { DEFAULT_DISH_IMAGE } from '../data/dishImages';
import { NotchedDishCard } from './ui/notched-dish-card';

interface RecipeDetailsModalProps {
  recipe: Recipe;
  currency?: CurrencyType;
  exchangeRates?: Record<string, number>;
  onClose: () => void;
  onScanInNutriCare?: (mealName: string) => void;
}

export default function RecipeDetailsModal({
  recipe,
  currency = 'USD',
  exchangeRates = FALLBACK_RATES,
  onClose,
  onScanInNutriCare,
}: RecipeDetailsModalProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsCompactViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const toggleIngredient = (name: string) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1512]/65 backdrop-blur-[3px] p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl"
      >
        <NotchedDishCard
          id="recipe-details-modal"
          imageId={`recipe-details-img-${recipe._id}`}
          image={recipe.image}
          svgVariant={recipe.svgVariant}
          imageAlt={recipe.name}
          fallbackImage={DEFAULT_DISH_IMAGE}
          plateSize={isCompactViewport ? 100 : 136}
          scoopGap={isCompactViewport ? 8 : 10}
          offsetX={isCompactViewport ? 18 : 24}
          offsetY={isCompactViewport ? 14 : 20}
          outerRadius={26}
          filletRadius={isCompactViewport ? 16 : 20}
          animatePlateOnMount={true}
          wrapperClassName="w-full"
          cardClassName="flex flex-col max-h-[82vh] bg-[#FFFDF9]"
          borderClassName="stroke-[#1C1512]/75"
          plateClassName="ring-4 ring-[#FFFDF9] shadow-2xl"
        >
          {/* Editorial Header Cleared Cleanly Around the Circular Corner Plate */}
          <div className="relative shrink-0 border-b border-[#1C1512]/15 bg-[radial-gradient(60%_115%_at_6%_0%,#F6E1DD_0%,#FFFDF9_74%)] pl-[104px] sm:pl-[140px] pr-14 pt-5 pb-5 min-h-[108px] sm:min-h-[126px] flex flex-col justify-center">
            <button
              id="close-details-top"
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] p-2 text-[#1C1512] hover:bg-[#B82925] hover:text-[#FFFDF9] transition shadow-[2px_2px_0_rgba(28,21,18,0.16)] cursor-pointer"
              title="Close recipe view"
              aria-label="Close recipe view"
            >
              <X size={16} />
            </button>

            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B82925]">
              {recipe.country ? `${recipe.country} · ${recipe.category}` : recipe.category}
            </span>
            <h2 className="font-editorial text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#1C1512] mt-1">
              {recipe.name}
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#4B4039] mt-1.5 line-clamp-2 max-w-2xl leading-relaxed">
              {recipe.description}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 select-none">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#FAF4E8] p-4 rounded-xl border-[1.5px] border-[#1C1512]/20 tabular-nums">
              <div className="flex flex-col items-center justify-center text-center py-2 border-r border-[#1C1512]/12">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#78685B] font-mono mb-1">
                  Prepared In
                </span>
                <div className="flex items-center gap-1">
                  <Clock size={13} className="text-[#B82925]" />
                  <span className="font-sans text-xs font-bold text-[#1C1512]">{recipe.prepTime} mins</span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center py-2 md:border-r border-[#1C1512]/12">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#78685B] font-mono mb-1">
                  Cook Time
                </span>
                <div className="flex items-center gap-1">
                  <Flame size={13} className="text-[#B82925]" />
                  <span className="font-sans text-xs font-bold text-[#1C1512]">{recipe.cookTime} mins</span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center py-2 border-r border-[#1C1512]/12">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#78685B] font-mono mb-1">
                  Yields
                </span>
                <div className="flex items-center gap-1">
                  <Users size={13} className="text-[#245940]" />
                  <span className="font-sans text-xs font-bold text-[#1C1512]">{recipe.servings} Servings</span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center py-2">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#78685B] font-mono mb-1">
                  Est. Cost
                </span>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-xs font-extrabold text-[#B82925]">
                    {formatPrice(recipe.price, currency, exchangeRates)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
              <div className="md:col-span-2 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1C1512] border-b border-[#1C1512]/15 pb-2">
                  Ingredients Checklist
                </h3>
                <p className="font-sans text-[11px] text-[#78685B] mb-1 leading-normal">
                  Check off ingredients you have stocked already:
                </p>

                <div className="space-y-2">
                  {recipe.ingredients.map((ing, idx) => {
                    const isChecked = Boolean(checkedIngredients[ing.name]);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleIngredient(ing.name)}
                        className={`flex items-start gap-3 p-2 rounded-xl transition duration-150 cursor-pointer ${
                          isChecked ? 'bg-[#FAF4E8] text-[#78685B]' : 'hover:bg-[#F9EBE8]/60'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-[1.5px] text-white transition ${
                            isChecked ? 'bg-[#B82925] border-[#B82925]' : 'border-[#1C1512]/35 bg-[#FFFDF9]'
                          }`}
                        >
                          {isChecked && <Check size={11} strokeWidth={3} />}
                        </span>

                        <div className="font-sans text-xs flex-1">
                          <span
                            className={`font-semibold mr-1 ${
                              isChecked ? 'line-through text-[#78685B]' : 'text-[#4B4039]'
                            }`}
                          >
                            {ing.amount} {ing.unit}
                          </span>
                          <span className={isChecked ? 'line-through text-[#78685B]' : 'text-[#1C1512]'}>
                            {ing.name}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-3 space-y-4">
                <div className="flex items-center justify-between border-b border-[#1C1512]/15 pb-2">
                  <h3 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1C1512]">
                    Directions
                  </h3>
                  <span className="font-mono tabular-nums text-[11px] font-bold text-[#B82925]">
                    {recipe.steps.length} Steps
                  </span>
                </div>
                <p className="font-sans text-[11px] text-[#78685B] leading-normal">
                  Click a step to highlight it as you cook:
                </p>

                <div className="space-y-3">
                  {recipe.steps.map((step, idx) => {
                    const isHighlighted = activeStep === idx;
                    return (
                      <div
                        key={idx}
                        onClick={() => setActiveStep(idx)}
                        className={`flex gap-4 p-3 rounded-xl transition duration-200 cursor-pointer border-[1.5px] ${
                          isHighlighted
                            ? 'bg-[#F9EBE8] border-[#B82925]/60 shadow-[2px_2px_0_rgba(184,41,37,0.16)]'
                            : 'border-transparent hover:bg-[#FAF4E8]'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold leading-none transition ${
                            isHighlighted
                              ? 'bg-[#B82925] text-[#FFFDF9]'
                              : 'bg-[#F3E9D8] text-[#1C1512]'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <p
                          className={`font-sans text-xs leading-relaxed ${
                            isHighlighted ? 'font-medium text-[#1C1512]' : 'text-[#4B4039]'
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1512]/15 px-6 py-4 bg-[#FAF4E8] shrink-0">
            {onScanInNutriCare ? (
              <button
                type="button"
                onClick={() => {
                  onScanInNutriCare(recipe.name);
                  onClose();
                }}
                className="flex items-center gap-1.5 bg-[#FFFDF9] hover:bg-[#F9EBE8] border-[1.5px] border-[#1C1512] px-4 py-2 rounded-xl font-sans text-xs font-bold text-[#1C1512] hover:text-[#B82925] transition shadow-[2px_2px_0_rgba(28,21,18,0.14)] cursor-pointer"
              >
                <HeartPulse size={14} className="text-[#B82925]" />
                Analyze in NutriCare
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] px-5 py-2.5 rounded-xl font-sans text-xs font-bold text-[#FFFDF9] transition leading-none shadow-[3px_3px_0_#1C1512] cursor-pointer"
            >
              Finished Cooking
            </button>
          </div>
        </NotchedDishCard>
      </motion.div>
    </motion.div>
  );
}
