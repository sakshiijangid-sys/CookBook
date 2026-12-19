import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { DayOfWeek, MealPlan, Recipe } from '../types';
import { CurrencyType, FALLBACK_RATES, formatPrice } from '../utils/currency';
import { Calendar, ArrowRight } from 'lucide-react';
import { DishPlateMedia } from './DishPlateMedia';

interface MealPlannerViewProps {
  recipes: Recipe[];
  mealPlans: MealPlan[];
  currency?: CurrencyType;
  exchangeRates?: Record<string, number>;
  onUpdateMeal: (day: DayOfWeek, slot: 'breakfast' | 'lunch' | 'dinner', recipeId: string | null) => Promise<void>;
  onSelectRecipeDetails: (recipe: Recipe) => void;
  onOpenShopping?: () => void;
}

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export default function MealPlannerView({
  recipes,
  mealPlans,
  currency = 'USD',
  exchangeRates = FALLBACK_RATES,
  onUpdateMeal,
  onSelectRecipeDetails,
  onOpenShopping,
}: MealPlannerViewProps) {
  const getRecipeById = (id?: string): Recipe | undefined => {
    if (!id) return undefined;
    return recipes.find((r) => r._id === id);
  };

  const getDayPlan = (day: DayOfWeek): MealPlan => {
    return mealPlans.find((p) => p.day === day) || { day };
  };

  const { totalScheduled, uniqueIngredients, weeklyBudgetUSD } = useMemo(() => {
    let scheduled = 0;
    let budget = 0;
    const ingSet = new Set<string>();

    DAYS.forEach((day) => {
      const plan = mealPlans.find((p) => p.day === day);
      if (!plan) return;
      [plan.breakfast, plan.lunch, plan.dinner].forEach((id) => {
        if (!id) return;
        scheduled++;
        const recipe = recipes.find((r) => r._id === id);
        if (recipe) {
          budget += recipe.price || 0;
          recipe.ingredients.forEach((ing) => {
            const key = ing.name.trim().toLowerCase();
            if (key) ingSet.add(key);
          });
        }
      });
    });

    return {
      totalScheduled: scheduled,
      uniqueIngredients: ingSet.size,
      weeklyBudgetUSD: Math.round(budget * 100) / 100,
    };
  }, [mealPlans, recipes]);

  return (
    <div className="space-y-7 animate-tab-fade">
      <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-5 sm:p-6 shadow-[4px_4px_0_rgba(28,21,18,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512] flex items-center justify-center text-[#B82925] shrink-0 shadow-[2px_2px_0_rgba(28,21,18,0.15)]">
            <Calendar size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[#1C1512] leading-tight break-words">
              7-Day Kitchen Schedule
            </h3>
            <p className="font-sans text-xs text-[#4B4039] mt-0.5 break-words">
              Slot breakfasts, lunches, and dinners to sync ingredients straight to your pantry list.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:items-end gap-1 shrink-0">
          <div className="font-mono tabular-nums text-xs font-bold text-[#245940]">
            {totalScheduled} / 21 Slots · {uniqueIngredients} Ingredients
          </div>
          <div className="flex flex-wrap items-center gap-3 font-sans text-[11px] text-[#5C4F46]">
            <span className="font-mono tabular-nums font-semibold text-[#1C1512]">
              Est. {formatPrice(weeklyBudgetUSD, currency, exchangeRates)}
            </span>
            {onOpenShopping && (
              <button
                type="button"
                onClick={onOpenShopping}
                className="inline-flex items-center gap-1 font-bold text-[#B82925] hover:text-[#1C1512] transition cursor-pointer"
              >
                Grocery List
                <ArrowRight size={11} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div id="weekly-planner-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {DAYS.map((day, idx) => {
          const plan = getDayPlan(day);
          const count = (plan.breakfast ? 1 : 0) + (plan.lunch ? 1 : 0) + (plan.dinner ? 1 : 0);

          return (
            <motion.div
              key={day}
              id={`planner-day-${day}`}
              initial={{ opacity: 0, y: 20, rotate: idx % 2 === 0 ? -0.6 : 0.6 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, delay: (idx % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-4 sm:p-5 shadow-[4px_4px_0_rgba(28,21,18,0.08)] flex flex-col min-w-0 overflow-hidden"
            >
              <div className="mb-4 pb-2.5 border-b border-[#1C1512]/12 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-editorial font-bold text-lg text-[#1C1512] tracking-tight">
                  {day}
                </span>
                <span className="font-mono tabular-nums text-[11px] font-bold text-[#B82925] whitespace-nowrap">
                  {count} / 3 planned
                </span>
              </div>

              <div className="space-y-3.5 flex-1">
                <MealSlotRow
                  slotName="Breakfast"
                  recipe={getRecipeById(plan.breakfast)}
                  availableRecipes={recipes.filter((r) => r.category === 'Breakfast' || r.category === 'Snack')}
                  currency={currency}
                  exchangeRates={exchangeRates}
                  onSelectRecipe={(recipeId) => onUpdateMeal(day, 'breakfast', recipeId)}
                  onSelectDetails={onSelectRecipeDetails}
                />

                <MealSlotRow
                  slotName="Lunch"
                  recipe={getRecipeById(plan.lunch)}
                  availableRecipes={recipes.filter((r) => r.category === 'Lunch' || r.category === 'Dinner')}
                  currency={currency}
                  exchangeRates={exchangeRates}
                  onSelectRecipe={(recipeId) => onUpdateMeal(day, 'lunch', recipeId)}
                  onSelectDetails={onSelectRecipeDetails}
                />

                <MealSlotRow
                  slotName="Dinner"
                  recipe={getRecipeById(plan.dinner)}
                  availableRecipes={recipes.filter((r) => r.category === 'Dinner' || r.category === 'Lunch')}
                  currency={currency}
                  exchangeRates={exchangeRates}
                  onSelectRecipe={(recipeId) => onUpdateMeal(day, 'dinner', recipeId)}
                  onSelectDetails={onSelectRecipeDetails}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

interface MealSlotRowProps {
  slotName: 'Breakfast' | 'Lunch' | 'Dinner';
  recipe?: Recipe;
  availableRecipes: Recipe[];
  currency: CurrencyType;
  exchangeRates: Record<string, number>;
  onSelectRecipe: (id: string | null) => void;
  onSelectDetails: (recipe: Recipe) => void;
}

function MealSlotRow({
  slotName,
  recipe,
  availableRecipes,
  currency,
  exchangeRates,
  onSelectRecipe,
  onSelectDetails,
}: MealSlotRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#78685B]">
          {slotName}
        </span>
        {recipe && (
          <button
            type="button"
            onClick={() => onSelectRecipe(null)}
            className="text-[11px] font-bold text-[#B82925] hover:text-[#1C1512] transition cursor-pointer"
            title="Clear meal slot"
          >
            Clear
          </button>
        )}
      </div>

      {recipe ? (
        <div
          className="group relative overflow-hidden rounded-xl bg-[#FAF4E8] hover:bg-[#F9EBE8] p-2.5 border-[1.5px] border-[#1C1512]/20 hover:border-[#B82925] transition duration-200 cursor-pointer flex gap-2.5"
          onClick={() => onSelectDetails(recipe)}
        >
          <div
            id={`meal-planner-img-${recipe._id}`}
            className="h-11 w-11 shrink-0 rounded-full overflow-hidden border-[1.5px] border-[#1C1512]/25 bg-[#FFFDF9]"
          >
            <DishPlateMedia
              image={recipe.image}
              svgVariant={recipe.svgVariant}
              alt={recipe.name}
            />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <h4 className="font-editorial text-sm font-bold text-[#1C1512] group-hover:text-[#B82925] transition truncate leading-snug">
              {recipe.name}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#5C4F46] tabular-nums">
              <span>{recipe.prepTime + recipe.cookTime}m</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#1C1512]">
                {formatPrice(recipe.price, currency, exchangeRates)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl border-[1.5px] border-dashed border-[#1C1512]/28 bg-[#FAF4E8]/60 px-3 py-2.5 hover:bg-[#FAF4E8] hover:border-[#B82925] transition-colors duration-150">
          <select
            value=""
            onChange={(e) => {
              const val = e.target.value;
              onSelectRecipe(val === '' ? null : val);
            }}
            className="w-full min-w-0 truncate pr-2 bg-transparent font-sans text-xs font-semibold text-[#4B4039] focus:outline-hidden cursor-pointer"
          >
            <option value="" disabled>
              + Plan {slotName}
            </option>
            {availableRecipes.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} ({formatPrice(r.price, currency, exchangeRates)})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
