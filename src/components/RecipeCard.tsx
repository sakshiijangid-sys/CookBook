import React from 'react';
import { Recipe } from '../types';
import { CurrencyType, FALLBACK_RATES, formatPrice } from '../utils/currency';
import { Clock, Users, Flame, BookOpen } from 'lucide-react';
import { DEFAULT_DISH_IMAGE } from '../data/dishImages';
import { NotchedDishCard } from './ui/notched-dish-card';

interface RecipeCardProps {
  recipe: Recipe;
  currency?: CurrencyType;
  exchangeRates?: Record<string, number>;
  onSelect: (recipe: Recipe) => void;
}

function RecipeCard({
  recipe,
  currency = 'USD',
  exchangeRates = FALLBACK_RATES,
  onSelect,
}: RecipeCardProps) {
  const { name, description, image, svgVariant, country, category, prepTime, cookTime, servings, price, tags } = recipe;
  const totalTime = prepTime + cookTime;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="h-full [--mx:50%] [--my:50%]"
    >
    <NotchedDishCard
      id={`recipe-card-${recipe._id}`}
      imageId={`recipe-card-img-${recipe._id}`}
      image={image}
      svgVariant={svgVariant}
      imageAlt={name}
      fallbackImage={DEFAULT_DISH_IMAGE}
      plateSize={92}
      scoopGap={8}
      offsetX={18}
      offsetY={14}
      outerRadius={22}
      filletRadius={15}
      wrapperClassName="group h-full flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 cursor-pointer"
      cardClassName="relative flex flex-1 flex-col h-full bg-[#FFFDF9]"
      plateClassName="group-hover:scale-106 group-hover:rotate-8"
      onClick={() => onSelect(recipe)}
    >
      {/* Pointer-tracked warm editorial hover sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(280px circle at var(--mx) var(--my), rgba(184, 41, 37, 0.085), transparent 70%)',
        }}
      />

      {/* Top Header Zone cleared cleanly around the concave corner scoop */}
      <div className="relative pl-[96px] pr-4 sm:pr-5 pt-4 pb-3 min-h-[86px] flex flex-col justify-center min-w-0 bg-[radial-gradient(80%_125%_at_0%_0%,#F6E1DD_0%,#FFFDF9_74%)]">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 min-w-0">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#B82925] truncate max-w-full">
            {country ? `${country} · ${category}` : category}
          </span>
          <span className="font-mono tabular-nums text-xs font-bold text-[#1C1512] shrink-0">
            {formatPrice(price, currency, exchangeRates)}
          </span>
        </div>
        <p className="mt-1 font-sans text-[11px] font-medium text-[#5C4F46] break-words tabular-nums">
          {totalTime}m total · {servings} servings
        </p>
      </div>

      {/* Main Card Content */}
      <div className="relative flex flex-1 flex-col min-w-0 px-4 sm:px-5 pb-5 pt-1">
        <h3 className="font-editorial text-base sm:text-lg font-bold tracking-tight text-[#1C1512] group-hover:text-[#B82925] transition-colors duration-200 line-clamp-2 break-words leading-snug">
          {name}
        </h3>

        <p className="mt-1.5 mb-4 min-h-[2.5rem] line-clamp-2 break-words font-sans text-xs text-[#4B4039] leading-relaxed">
          {description}
        </p>

        <div className="mb-4 grid grid-cols-3 gap-2 border-t border-b border-[#1C1512]/12 py-3 font-sans text-xs text-[#4B4039] leading-none tabular-nums">
          <div className="flex flex-col items-center justify-center border-r border-[#1C1512]/12 px-1 py-0.5">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78685B] mb-1">
              Prep
            </span>
            <div className="flex items-center gap-1">
              <Clock size={11} className="text-[#B82925]" />
              <span className="font-semibold text-[#1C1512]">{prepTime}m</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center border-r border-[#1C1512]/12 px-1 py-0.5">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78685B] mb-1">
              Cook
            </span>
            <div className="flex items-center gap-1">
              <Flame size={11} className="text-[#B82925]" />
              <span className="font-semibold text-[#1C1512]">{cookTime}m</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center px-1 py-0.5">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78685B] mb-1">
              Serves
            </span>
            <div className="flex items-center gap-1">
              <Users size={11} className="text-[#245940]" />
              <span className="font-semibold text-[#1C1512]">{servings}</span>
            </div>
          </div>
        </div>

        <p className="font-sans text-[11px] font-medium text-[#5C4F46] truncate">
          {tags.slice(0, 3).join(' · ')}
          {tags.length > 3 ? ` · +${tags.length - 3}` : ''}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[#1C1512]/75 bg-[#FAF4E8] py-2.5 text-xs font-bold text-[#1C1512] shadow-[2px_2px_0_rgba(28,21,18,0.12)] group-hover:bg-[#B82925] group-hover:text-[#FFFDF9] group-hover:border-[#1C1512] group-hover:shadow-[2.5px_2.5px_0_#1C1512] transition-all duration-200">
            <BookOpen size={13} />
            View Full Recipe
          </div>
        </div>
      </div>
    </NotchedDishCard>
    </div>
  );
}

export default React.memo(RecipeCard);
