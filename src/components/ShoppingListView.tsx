import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GroceryItemRecord, MealPlan, Recipe } from '../types';
import {
  ShoppingBag,
  CheckSquare,
  Square,
  RefreshCw,
  HelpCircle,
  Tag,
  ChevronDown,
  Check,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CurrencyType, formatPrice, CURRENCY_DETAILS } from '../utils/currency';

export interface PriceState {
  price?: number;
  explanation?: string;
  loading?: boolean;
}

interface ShoppingListViewProps {
  recipes: Recipe[];
  mealPlans: MealPlan[];
  groceryRecords: Record<string, GroceryItemRecord>;
  prices: Record<string, PriceState>;
  setPrices: React.Dispatch<React.SetStateAction<Record<string, PriceState>>>;
  currency: CurrencyType;
  exchangeRates: Record<string, number>;
  setCurrency: (currency: CurrencyType) => void;
  onSaveGroceryItem: (item: {
    itemKey: string;
    name: string;
    amount: string;
    unit: string;
    checked: boolean;
    isCustom: boolean;
  }) => Promise<void>;
  onDeleteCustomItem: (itemKey: string) => Promise<void>;
  onResetChecks: () => Promise<void>;
}

interface GroupedIngredient {
  key: string;
  name: string;
  items: { amount: string; unit: string; recipeName: string }[];
}

export default function ShoppingListView({
  recipes,
  mealPlans,
  groceryRecords,
  prices,
  setPrices,
  currency,
  exchangeRates,
  setCurrency,
  onSaveGroceryItem,
  onDeleteCustomItem,
  onResetChecks,
}: ShoppingListViewProps) {
  const [draftQuantities, setDraftQuantities] = useState<Record<string, { amount: string; unit: string }>>({});
  const [isPricingAll, setIsPricingAll] = useState(false);
  const [pricingError, setPricingError] = useState('');
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const requestedKeysRef = useRef<Record<string, boolean>>({});

  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('1');
  const [newItemUnit, setNewItemUnit] = useState('pieces');
  const [formNotice, setFormNotice] = useState('');

  const customItems = useMemo(
    () =>
      Object.values(groceryRecords)
        .filter((r) => r.isCustom)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [groceryRecords]
  );

  const consolidatedIngredients = useMemo(() => {
    const list: GroupedIngredient[] = [];
    const hash: Record<string, GroupedIngredient> = {};

    const plannedRecipeIds: string[] = [];
    mealPlans.forEach((plan) => {
      if (plan.breakfast) plannedRecipeIds.push(plan.breakfast);
      if (plan.lunch) plannedRecipeIds.push(plan.lunch);
      if (plan.dinner) plannedRecipeIds.push(plan.dinner);
    });

    if (plannedRecipeIds.length === 0) return [];

    plannedRecipeIds.forEach((recipeId) => {
      const recipe = recipes.find((r) => r._id === recipeId);
      if (!recipe) return;

      recipe.ingredients.forEach((ing) => {
        const normalizedName = ing.name.trim().toLowerCase();
        if (!hash[normalizedName]) {
          hash[normalizedName] = {
            key: normalizedName,
            name: ing.name.trim(),
            items: [],
          };
          list.push(hash[normalizedName]);
        }
        hash[normalizedName].items.push({
          amount: ing.amount,
          unit: ing.unit,
          recipeName: recipe.name,
        });
      });
    });

    list.forEach((grouped) => {
      const recipeMap: Record<string, { amount: string; unit: string }[]> = {};
      grouped.items.forEach((item) => {
        if (!recipeMap[item.recipeName]) recipeMap[item.recipeName] = [];
        recipeMap[item.recipeName].push({ amount: item.amount, unit: item.unit });
      });

      const consolidatedItems: { amount: string; unit: string; recipeName: string }[] = [];
      Object.entries(recipeMap).forEach(([rName, occurrences]) => {
        const unitGroups: Record<string, number[]> = {};
        const nonNumeric: string[] = [];

        occurrences.forEach((occ) => {
          const num = parseFloat(occ.amount);
          if (!isNaN(num)) {
            const uKey = occ.unit.trim().toLowerCase();
            if (!unitGroups[uKey]) unitGroups[uKey] = [];
            unitGroups[uKey].push(num);
          } else {
            const a = occ.amount.trim();
            const u = occ.unit.trim();
            if (a && u) nonNumeric.push(`${a} ${u}`);
            else if (a || u) nonNumeric.push(a || u);
          }
        });

        if (Object.keys(unitGroups).length === 1 && nonNumeric.length === 0) {
          const uKey = Object.keys(unitGroups)[0];
          const sum = unitGroups[uKey].reduce((s, v) => s + v, 0);
          const rounded = Math.round(sum * 100) / 100;
          const origUnit = occurrences.find((o) => o.unit.trim().toLowerCase() === uKey)?.unit || uKey;
          consolidatedItems.push({ amount: rounded.toString(), unit: origUnit, recipeName: rName });
        } else {
          const parts: string[] = [];
          Object.entries(unitGroups).forEach(([uKey, values]) => {
            const sum = values.reduce((s, v) => s + v, 0);
            const origUnit = occurrences.find((o) => o.unit.trim().toLowerCase() === uKey)?.unit || uKey;
            const rounded = Math.round(sum * 100) / 100;
            parts.push(`${rounded}${origUnit ? ' ' + origUnit : ''}`);
          });
          nonNumeric.forEach((str) => parts.push(str));
          consolidatedItems.push({ amount: parts.join(' + '), unit: '', recipeName: rName });
        }
      });

      grouped.items = consolidatedItems;
    });

    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [recipes, mealPlans]);

  const computeSuggestedQuantity = (grouped: GroupedIngredient): { amount: string; unit: string } => {
    const totalUnitGroups: Record<string, number[]> = {};
    grouped.items.forEach((item) => {
      const num = parseFloat(item.amount);
      if (!isNaN(num)) {
        const uKey = item.unit.trim().toLowerCase();
        if (!totalUnitGroups[uKey]) totalUnitGroups[uKey] = [];
        totalUnitGroups[uKey].push(num);
      }
    });

    const uKeys = Object.keys(totalUnitGroups);
    if (uKeys.length > 0) {
      const uKey = uKeys[0];
      const sum = totalUnitGroups[uKey].reduce((s, v) => s + v, 0);
      const origUnit = grouped.items.find((i) => i.unit.trim().toLowerCase() === uKey)?.unit || uKey;
      return { amount: String(Math.round(sum * 100) / 100), unit: origUnit || 'unit' };
    }
    if (grouped.items.length > 0) {
      return { amount: grouped.items[0].amount || '1', unit: grouped.items[0].unit || 'unit' };
    }
    return { amount: '1', unit: 'unit' };
  };

  const getBuyQuantity = (key: string, fallback: { amount: string; unit: string }) => {
    if (draftQuantities[key]) return draftQuantities[key];
    const saved = groceryRecords[key];
    if (saved) return { amount: saved.amount, unit: saved.unit };
    return fallback;
  };

  const fetchPrice = async (key: string, name: string, quantity: string, unit: string) => {
    if (!quantity || isNaN(parseFloat(quantity))) return;
    setPricingError('');
    setPrices((prev) => ({ ...prev, [key]: { ...prev[key], loading: true } }));

    try {
      const res = await fetch('/api/gemini/price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, quantity, unit }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : {};
      if (!res.ok) {
        throw new Error(data?.error || `Failed to estimate ingredient price (HTTP ${res.status}).`);
      }
      if (!contentType.includes('application/json')) {
        throw new Error('Pricing API returned an unexpected response.');
      }

      setPrices((prev) => ({
        ...prev,
        [key]: {
          price: data.estimatedPriceUSD,
          explanation: data.explanation,
          loading: false,
        },
      }));
    } catch (err: any) {
      setPricingError(err?.message || 'Unable to estimate price right now.');
      setPrices((prev) => ({
        ...prev,
        [key]: { ...prev[key], loading: false },
      }));
    }
  };

  const fetchPricesBatch = async (
    itemsToRequest: { key: string; name: string; quantity: string; unit: string }[]
  ) => {
    if (itemsToRequest.length === 0) return;
    setPricingError('');

    setPrices((prev) => {
      const next = { ...prev };
      itemsToRequest.forEach((item) => {
        next[item.key] = { ...next[item.key], loading: true };
      });
      return next;
    });

    try {
      const res = await fetch('/api/gemini/price/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToRequest }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : {};
      if (!res.ok) {
        throw new Error(data?.error || `Failed to estimate batch market prices (HTTP ${res.status}).`);
      }
      if (!contentType.includes('application/json')) {
        throw new Error('Batch pricing API returned an unexpected response.');
      }

      setPrices((prev) => {
        const next = { ...prev };
        itemsToRequest.forEach((item) => {
          next[item.key] = { ...next[item.key], loading: false };
        });
        if (Array.isArray(data.items)) {
          data.items.forEach((item: any) => {
            next[item.key] = {
              price: item.estimatedPriceUSD,
              explanation: item.explanation,
              loading: false,
            };
          });
        }
        return next;
      });
    } catch (err: any) {
      setPricingError(err?.message || 'Unable to fetch market prices right now.');
      itemsToRequest.forEach((item) => {
        if (typeof prices[item.key]?.price !== 'number') {
          delete requestedKeysRef.current[item.key];
        }
      });
      setPrices((prev) => {
        const next = { ...prev };
        itemsToRequest.forEach((item) => {
          next[item.key] = { ...next[item.key], loading: false };
        });
        return next;
      });
    }
  };

  const autoPriceAll = async () => {
    if (isPricingAll || (consolidatedIngredients.length === 0 && customItems.length === 0)) return;
    setIsPricingAll(true);

    const itemsToRequest = [
      ...consolidatedIngredients.map((grouped) => {
        const q = getBuyQuantity(grouped.key, computeSuggestedQuantity(grouped));
        return { key: grouped.key, name: grouped.name, quantity: q.amount, unit: q.unit };
      }),
      ...customItems.map((item) => {
        const q = getBuyQuantity(item.itemKey, { amount: item.amount, unit: item.unit });
        return { key: item.itemKey, name: item.name, quantity: q.amount, unit: q.unit };
      }),
    ];

    await fetchPricesBatch(itemsToRequest);
    setIsPricingAll(false);
  };

  useEffect(() => {
    const missingItems: { key: string; name: string; quantity: string; unit: string }[] = [];

    consolidatedIngredients.forEach((grouped) => {
      if (!prices[grouped.key] && !requestedKeysRef.current[grouped.key]) {
        requestedKeysRef.current[grouped.key] = true;
        const q = getBuyQuantity(grouped.key, computeSuggestedQuantity(grouped));
        missingItems.push({ key: grouped.key, name: grouped.name, quantity: q.amount, unit: q.unit });
      }
    });

    customItems.forEach((item) => {
      if (!prices[item.itemKey] && !requestedKeysRef.current[item.itemKey]) {
        requestedKeysRef.current[item.itemKey] = true;
        const q = getBuyQuantity(item.itemKey, { amount: item.amount, unit: item.unit });
        missingItems.push({ key: item.itemKey, name: item.name, quantity: q.amount, unit: q.unit });
      }
    });

    if (missingItems.length > 0) {
      fetchPricesBatch(missingItems);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consolidatedIngredients, customItems]);

  const handleToggleCheck = async (
    key: string,
    name: string,
    defaultQty: { amount: string; unit: string },
    isCustom: boolean
  ) => {
    const current = groceryRecords[key];
    const q = getBuyQuantity(key, defaultQty);
    await onSaveGroceryItem({
      itemKey: key,
      name,
      amount: q.amount,
      unit: q.unit,
      checked: !(current?.checked ?? false),
      isCustom,
    });
  };

  const handleInputChange = (key: string, amount: string, unit: string) => {
    setDraftQuantities((prev) => ({
      ...prev,
      [key]: { amount: amount.slice(0, 40), unit: unit.slice(0, 40) },
    }));
  };

  const handleInputBlur = async (
    key: string,
    name: string,
    amount: string,
    unit: string,
    isCustom: boolean
  ) => {
    const checked = groceryRecords[key]?.checked ?? false;
    await onSaveGroceryItem({
      itemKey: key,
      name,
      amount: amount || '1',
      unit: unit || 'unit',
      checked,
      isCustom,
    });
    fetchPrice(key, name, amount || '1', unit || 'unit');
  };

  const handleAddCustomItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormNotice('');
    const trimmed = newItemName.trim().slice(0, 160);
    if (!trimmed) return;
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 80);
    const sanitizedKey = `custom_${slug || 'item'}`;

    if (groceryRecords[sanitizedKey]) {
      setFormNotice(`"${trimmed}" is already on your grocery list.`);
      return;
    }

    const amt = newItemAmount.trim().slice(0, 40) || '1';
    const unt = newItemUnit.trim().slice(0, 40) || 'pieces';

    await onSaveGroceryItem({
      itemKey: sanitizedKey,
      name: trimmed,
      amount: amt,
      unit: unt,
      checked: false,
      isCustom: true,
    });

    setNewItemName('');
    setNewItemAmount('1');
    setNewItemUnit('pieces');
    requestedKeysRef.current[sanitizedKey] = true;
    fetchPrice(sanitizedKey, trimmed, amt, unt);
  };

  const totalBasketCost = useMemo(() => {
    let sum = 0;
    Object.keys(prices).forEach((key) => {
      if (groceryRecords[key]?.checked) {
        const val = prices[key];
        if (val && typeof val.price === 'number') {
          sum += val.price;
        }
      }
    });
    return Math.round(sum * 100) / 100;
  }, [prices, groceryRecords]);

  const hasLoadedAnyPrice = useMemo(
    () => (Object.values(prices) as PriceState[]).some((p) => typeof p?.price === 'number'),
    [prices]
  );

  const totalListItems = consolidatedIngredients.length + customItems.length;
  const checkedItemCount = useMemo(() => {
    let count = 0;
    consolidatedIngredients.forEach((g) => {
      if (groceryRecords[g.key]?.checked) count++;
    });
    customItems.forEach((c) => {
      if (c.checked) count++;
    });
    return count;
  }, [consolidatedIngredients, customItems, groceryRecords]);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Swiss Bistro Pantry Header */}
      <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-5 sm:p-6 shadow-[4px_4px_0_rgba(28,21,18,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512] flex items-center justify-center text-[#B82925] shrink-0 shadow-[2px_2px_0_rgba(28,21,18,0.15)]">
            <ShoppingBag size={18} />
          </div>
          <div className="min-w-0 flex-1 basis-[180px]">
            <h3 className="font-editorial text-lg font-bold text-[#1C1512] leading-tight break-words">
              Consolidated Grocery List
            </h3>
            <p className="font-sans text-xs text-[#4B4039] mt-0.5 break-words">
              Quantities roll up automatically from your 7-day meal schedule.
            </p>
          </div>

          <div className="relative">
            <button
              id="currency-converter-btn"
              type="button"
              onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
              className="flex items-center gap-2 bg-[#FAF4E8] border-[1.5px] border-[#1C1512] hover:bg-[#F9EBE8] hover:border-[#B82925] px-3.5 py-2 rounded-xl font-sans text-xs font-bold text-[#1C1512] transition cursor-pointer shadow-[2px_2px_0_rgba(28,21,18,0.14)]"
            >
              <span className="text-xs shrink-0">{CURRENCY_DETAILS[currency]?.flag}</span>
              <span>{CURRENCY_DETAILS[currency]?.label || currency}</span>
              <ChevronDown
                size={12}
                className={`text-[#5C4F46] transition-transform duration-200 shrink-0 ${
                  isCurrencyDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isCurrencyDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsCurrencyDropdownOpen(false)} />
                <div className="absolute left-0 mt-2 w-56 max-w-[calc(100vw-2.5rem)] rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] p-1.5 shadow-[4px_4px_0_rgba(28,21,18,0.16)] z-50 animate-fade-in">
                  <div className="px-3 py-1.5 border-b border-[#1C1512]/12 font-mono text-[10px] uppercase font-bold text-[#78685B] tracking-wider">
                    Select Currency
                  </div>
                  <div className="space-y-0.5 max-h-60 overflow-y-auto mt-1">
                    {(Object.keys(CURRENCY_DETAILS) as CurrencyType[]).map((key) => {
                      const config = CURRENCY_DETAILS[key];
                      const isSelected = key === currency;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setCurrency(key);
                            setIsCurrencyDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left font-sans text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#F9EBE8] text-[#B82925] font-bold'
                              : 'text-[#4B4039] hover:bg-[#FAF4E8]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs">{config.flag}</span>
                            <div>
                              <div className="font-bold leading-none">{config.label}</div>
                              <div className="text-[10px] text-[#78685B] mt-0.5 font-normal">
                                {config.name}
                              </div>
                            </div>
                          </div>
                          {isSelected && <Check size={12} className="text-[#B82925] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-[11px] font-semibold text-[#4B4039]">
            <span>
              {checkedItemCount} / {totalListItems} checked
            </span>
            {totalBasketCost > 0 && (
              <span className="text-[#245940] font-bold">
                · {formatPrice(totalBasketCost, currency, exchangeRates)}
              </span>
            )}
          </div>

          {(consolidatedIngredients.length > 0 || customItems.length > 0) && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={autoPriceAll}
                disabled={isPricingAll}
                className="flex items-center gap-1.5 bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] text-[#FFFDF9] px-4 py-2 rounded-xl font-sans text-xs font-bold shadow-[2.5px_2.5px_0_#1C1512] transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <RefreshCw size={12} className={isPricingAll ? 'animate-spin' : ''} />
                {isPricingAll ? 'Updating Market...' : 'Update Market Prices'}
              </button>
              <button
                type="button"
                onClick={onResetChecks}
                className="flex items-center gap-1.5 bg-[#FFFDF9] hover:bg-[#FAF4E8] border-[1.5px] border-[#1C1512] px-4 py-2 rounded-xl font-sans text-xs font-bold text-[#1C1512] transition cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0_rgba(28,21,18,0.14)]"
              >
                Reset Checks
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-5">
        {/* Quick-Add Extra Grocery Staple */}
        <form
          onSubmit={handleAddCustomItem}
          className="bg-[#FFFDF9] border-[1.5px] border-[#1C1512]/80 p-5 rounded-2xl shadow-[4px_4px_0_rgba(28,21,18,0.1)] flex flex-col sm:flex-row items-end gap-3"
        >
          <div className="flex-1 w-full space-y-1.5">
            <label
              htmlFor="custom-grocery-name"
              className="block font-mono text-[10px] font-bold text-[#78685B] uppercase tracking-wider"
            >
              Add Custom Staple
            </label>
            <input
              id="custom-grocery-name"
              type="text"
              maxLength={160}
              value={newItemName}
              onChange={(e) => {
                setNewItemName(e.target.value);
                if (formNotice) setFormNotice('');
              }}
              placeholder="e.g. Fresh Milk, Olive Oil, Brown Eggs..."
              className="w-full bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/20 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1512] placeholder-[#78685B] focus:outline-none focus:border-[#B82925] focus:bg-[#FFFDF9] transition"
            />
          </div>

          <div className="grid grid-cols-2 sm:contents gap-3 w-full">
          <div className="w-full sm:w-20 space-y-1.5">
            <label
              htmlFor="custom-grocery-amt"
              className="block font-mono text-[10px] font-bold text-[#78685B] uppercase tracking-wider"
            >
              Qty
            </label>
            <input
              id="custom-grocery-amt"
              type="text"
              maxLength={40}
              value={newItemAmount}
              onChange={(e) => setNewItemAmount(e.target.value)}
              className="w-full bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/20 rounded-xl px-2 py-2.5 text-xs text-center text-[#1C1512] font-mono tabular-nums focus:outline-none focus:border-[#B82925] focus:bg-[#FFFDF9] transition"
            />
          </div>

          <div className="w-full sm:w-24 space-y-1.5">
            <label
              htmlFor="custom-grocery-unit"
              className="block font-mono text-[10px] font-bold text-[#78685B] uppercase tracking-wider"
            >
              Unit
            </label>
            <input
              id="custom-grocery-unit"
              type="text"
              maxLength={40}
              value={newItemUnit}
              onChange={(e) => setNewItemUnit(e.target.value)}
              className="w-full bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/20 rounded-xl px-2 py-2.5 text-xs text-center text-[#1C1512] focus:outline-none focus:border-[#B82925] focus:bg-[#FFFDF9] transition"
            />
          </div>
          </div>

          <button
            type="submit"
            disabled={!newItemName.trim()}
            className="w-full sm:w-auto bg-[#1C1512] hover:bg-[#B82925] border-[1.5px] border-[#1C1512] disabled:opacity-50 text-[#FFFDF9] font-sans text-xs font-bold py-2.5 px-5 rounded-xl flex items-center justify-center gap-1.5 transition shadow-[2.5px_2.5px_0_#1C1512] cursor-pointer shrink-0"
          >
            <Plus size={14} />
            Add
          </button>
        </form>

        {formNotice && (
          <div className="text-xs text-[#7F1917] bg-[#F9EBE8] border-[1.5px] border-[#B82925]/45 rounded-xl px-4 py-2.5 font-sans font-medium">
            {formNotice}
          </div>
        )}

        {pricingError && (
          <div className="rounded-xl border-[1.5px] border-[#B82925]/55 bg-[#F9EBE8] px-4 py-3 flex flex-wrap items-start sm:items-center justify-between gap-3 text-xs text-[#7F1917]">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <AlertCircle size={14} className="shrink-0 mt-0.5 text-[#B82925]" />
              <span className="break-words">{pricingError}</span>
            </div>
            <button
              type="button"
              onClick={autoPriceAll}
              className="font-bold underline text-[#7F1917] shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {consolidatedIngredients.length === 0 && customItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-[#1C1512]/30 bg-[#FFFDF9] py-14 px-6 text-center">
            <ShoppingBag size={34} className="text-[#B82925]/60 mb-3" />
            <p className="font-editorial text-lg font-bold text-[#1C1512]">No Ingredients to Buy Yet</p>
            <p className="font-sans text-xs text-[#5C4F46] mt-1 max-w-sm leading-relaxed">
              Assign meals inside the Weekly Planner or add custom staples above to generate your grocery list.
            </p>
          </div>
        ) : (
          <div className="space-y-5 animate-fade-in">
            {hasLoadedAnyPrice && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#F9EBE8] via-[#FFFDF9] to-[#FAF4E8] p-5 rounded-2xl border-[1.5px] border-[#1C1512]/80 shadow-[4px_4px_0_rgba(28,21,18,0.1)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="bg-[#FFFDF9] border-[1.5px] border-[#1C1512] p-2.5 rounded-xl text-[#B82925] shrink-0 shadow-[2px_2px_0_rgba(28,21,18,0.12)]">
                    <Tag size={16} />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#B82925] tracking-wider block">
                      Estimated Basket Cost
                    </span>
                    <span className="text-xs text-[#4B4039] break-words block">
                      {totalBasketCost > 0
                        ? 'Estimated total for checked ingredients'
                        : 'Check items below to include them in your basket total'}
                    </span>
                  </div>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="font-mono text-[10px] uppercase font-bold text-[#78685B] tracking-wider block">
                    Total Est.
                  </span>
                  <span className="font-mono tabular-nums text-xl font-bold text-[#1C1512]">
                    {formatPrice(totalBasketCost, currency, exchangeRates)}
                  </span>
                </div>
              </motion.div>
            )}

            <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-4 sm:p-6 shadow-[4px_4px_0_rgba(28,21,18,0.1)] space-y-7">
              {consolidatedIngredients.length > 0 && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#1C1512]/12 mb-4">
                    <span className="font-editorial text-lg font-bold text-[#1C1512]">
                      Planned Recipe Ingredients
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#B82925] whitespace-nowrap">
                      {consolidatedIngredients.filter((g) => groceryRecords[g.key]?.checked).length} /{' '}
                      {consolidatedIngredients.length} Checked
                    </span>
                  </div>

                  <div className="space-y-3">
                    {consolidatedIngredients.map((grouped) => {
                      const suggested = computeSuggestedQuantity(grouped);
                      const isChecked = Boolean(groceryRecords[grouped.key]?.checked);
                      const buyQty = getBuyQuantity(grouped.key, suggested);
                      const pState = prices[grouped.key];

                      const totalUnitGroups: Record<string, number[]> = {};
                      const totalNonNumeric: string[] = [];
                      grouped.items.forEach((item) => {
                        const num = parseFloat(item.amount);
                        if (!isNaN(num)) {
                          const uKey = item.unit.trim().toLowerCase();
                          if (!totalUnitGroups[uKey]) totalUnitGroups[uKey] = [];
                          totalUnitGroups[uKey].push(num);
                        } else {
                          totalNonNumeric.push(`${item.amount} ${item.unit}`);
                        }
                      });

                      const totalParts: string[] = [];
                      Object.entries(totalUnitGroups).forEach(([uKey, values]) => {
                        const sum = values.reduce((s, v) => s + v, 0);
                        const origUnit =
                          grouped.items.find((i) => i.unit.trim().toLowerCase() === uKey)?.unit || uKey;
                        const rounded = Math.round(sum * 100) / 100;
                        totalParts.push(`${rounded}${origUnit ? ' ' + origUnit : ''}`);
                      });
                      totalNonNumeric.forEach((str) => totalParts.push(str));
                      const requirementStr = totalParts.join(' + ');

                      return (
                        <div
                          key={grouped.key}
                          className={`flex items-start gap-3 p-4 rounded-xl border-[1.5px] transition select-none ${
                            isChecked
                              ? 'bg-[#FAF4E8]/75 border-[#1C1512]/12 text-[#78685B]'
                              : 'bg-[#FFFDF9] border-[#1C1512]/22 hover:border-[#B82925] text-[#1C1512]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleCheck(grouped.key, grouped.name, suggested, false)}
                            className="shrink-0 mt-1 cursor-pointer focus:outline-none"
                          >
                            {isChecked ? (
                              <CheckSquare size={17} className="text-[#B82925]" />
                            ) : (
                              <Square size={17} className="text-[#78685B] hover:text-[#B82925] transition" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0 font-sans text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                onClick={() => handleToggleCheck(grouped.key, grouped.name, suggested, false)}
                                className={`font-editorial text-base font-bold tracking-tight cursor-pointer ${
                                  isChecked ? 'line-through text-[#78685B]' : 'text-[#1C1512]'
                                }`}
                              >
                                {grouped.name}
                              </span>
                              {requirementStr &&
                                (isChecked ? (
                                  <span className="font-mono tabular-nums text-[11px] font-medium text-[#78685B]">
                                    Needed: {requirementStr}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleInputChange(grouped.key, suggested.amount, suggested.unit);
                                      handleInputBlur(
                                        grouped.key,
                                        grouped.name,
                                        suggested.amount,
                                        suggested.unit,
                                        false
                                      );
                                    }}
                                    className="text-[11px] font-sans font-semibold text-[#245940] hover:text-[#B82925] underline underline-offset-2 transition cursor-pointer"
                                  >
                                    Match Needed ({requirementStr})
                                  </button>
                                ))}
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-[#1C1512]/12">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] uppercase font-bold text-[#78685B] tracking-wider">
                                  Buy amount:
                                </span>
                                <div className="flex items-center">
                                  <input
                                    type="text"
                                    value={buyQty.amount}
                                    disabled={isChecked}
                                    onChange={(e) =>
                                      handleInputChange(grouped.key, e.target.value, buyQty.unit)
                                    }
                                    onBlur={() =>
                                      handleInputBlur(
                                        grouped.key,
                                        grouped.name,
                                        buyQty.amount,
                                        buyQty.unit,
                                        false
                                      )
                                    }
                                    placeholder="1"
                                    className="w-14 px-2 py-1 rounded-l-lg border border-[#1C1512]/25 text-xs text-[#1C1512] font-mono tabular-nums text-center focus:outline-none focus:border-[#B82925] bg-[#FAF4E8] disabled:opacity-50"
                                  />
                                  <input
                                    type="text"
                                    value={buyQty.unit}
                                    disabled={isChecked}
                                    onChange={(e) =>
                                      handleInputChange(grouped.key, buyQty.amount, e.target.value)
                                    }
                                    onBlur={() =>
                                      handleInputBlur(
                                        grouped.key,
                                        grouped.name,
                                        buyQty.amount,
                                        buyQty.unit,
                                        false
                                      )
                                    }
                                    placeholder="unit"
                                    className="w-20 px-2 py-1 rounded-r-lg border-y border-r border-[#1C1512]/25 text-xs text-[#1C1512] text-center focus:outline-none focus:border-[#B82925] bg-[#FAF4E8] disabled:opacity-50"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {pState?.loading ? (
                                  <div className="flex items-center gap-1.5 text-[#78685B] font-medium">
                                    <RefreshCw size={11} className="animate-spin text-[#B82925]" />
                                    <span className="text-[11px]">Pricing...</span>
                                  </div>
                                ) : pState?.price !== undefined ? (
                                  <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs font-bold text-[#245940]">
                                    <span>{formatPrice(pState.price, currency, exchangeRates)}</span>
                                    {pState.explanation && (
                                      <div className="group relative cursor-help" title={pState.explanation}>
                                        <HelpCircle
                                          size={12}
                                          className="text-[#78685B] hover:text-[#1C1512] transition"
                                        />
                                        <div className="absolute bottom-full left-0 sm:left-auto sm:right-0 mb-2 w-48 max-w-[calc(100vw-4rem)] bg-[#1C1512] text-[#FAF4E8] text-[10px] p-2.5 rounded-xl border border-[#FFFDF9]/15 shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition z-50 font-sans font-normal leading-normal break-words">
                                          {pState.explanation}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      fetchPrice(grouped.key, grouped.name, buyQty.amount, buyQty.unit)
                                    }
                                    className="text-[11px] font-bold text-[#B82925] hover:text-[#1C1512] underline underline-offset-2 transition cursor-pointer"
                                  >
                                    Check Price
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="mt-2.5 text-[11px] text-[#5C4F46] leading-relaxed">
                              {grouped.items
                                .map((item) => `${item.amount}${item.unit ? ' ' + item.unit : ''} for ${item.recipeName}`)
                                .join('  ·  ')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {customItems.length > 0 && (
                <div className="pt-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#1C1512]/12 mb-4 font-sans">
                    <span className="font-editorial text-lg font-bold text-[#1C1512]">
                      Extra Staples ({customItems.length})
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#B82925] whitespace-nowrap">
                      {customItems.filter((item) => item.checked).length} / {customItems.length} Checked
                    </span>
                  </div>

                  <div className="space-y-3">
                    {customItems.map((item) => {
                      const isChecked = Boolean(item.checked);
                      const buyQty = getBuyQuantity(item.itemKey, {
                        amount: item.amount,
                        unit: item.unit,
                      });
                      const pState = prices[item.itemKey];

                      return (
                        <div
                          key={item.itemKey}
                          className={`flex items-start gap-3 p-4 rounded-xl border-[1.5px] transition select-none ${
                            isChecked
                              ? 'bg-[#FAF4E8]/75 border-[#1C1512]/12 text-[#78685B]'
                              : 'bg-[#FFFDF9] border-[#1C1512]/22 hover:border-[#B82925] text-[#1C1512]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleCheck(
                                item.itemKey,
                                item.name,
                                { amount: item.amount, unit: item.unit },
                                true
                              )
                            }
                            className="shrink-0 mt-1 cursor-pointer focus:outline-none"
                          >
                            {isChecked ? (
                              <CheckSquare size={17} className="text-[#B82925]" />
                            ) : (
                              <Square size={17} className="text-[#78685B] hover:text-[#B82925] transition" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0 font-sans text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                onClick={() =>
                                  handleToggleCheck(
                                    item.itemKey,
                                    item.name,
                                    { amount: item.amount, unit: item.unit },
                                    true
                                  )
                                }
                                className={`font-editorial text-base font-bold tracking-tight cursor-pointer ${
                                  isChecked ? 'line-through text-[#78685B]' : 'text-[#1C1512]'
                                }`}
                              >
                                {item.name}
                              </span>

                              <button
                                type="button"
                                onClick={() => onDeleteCustomItem(item.itemKey)}
                                className="text-[#78685B] hover:text-[#B82925] hover:bg-[#FAF4E8] p-1.5 rounded-lg transition cursor-pointer"
                                title="Remove item"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-[#1C1512]/12">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] uppercase font-bold text-[#78685B] tracking-wider">
                                  Buy amount:
                                </span>
                                <div className="flex items-center">
                                  <input
                                    type="text"
                                    value={buyQty.amount}
                                    disabled={isChecked}
                                    onChange={(e) =>
                                      handleInputChange(item.itemKey, e.target.value, buyQty.unit)
                                    }
                                    onBlur={() =>
                                      handleInputBlur(
                                        item.itemKey,
                                        item.name,
                                        buyQty.amount,
                                        buyQty.unit,
                                        true
                                      )
                                    }
                                    placeholder="1"
                                    className="w-14 px-2 py-1 rounded-l-lg border border-[#1C1512]/25 text-xs text-[#1C1512] font-mono tabular-nums text-center focus:outline-none focus:border-[#B82925] bg-[#FAF4E8] disabled:opacity-50"
                                  />
                                  <input
                                    type="text"
                                    value={buyQty.unit}
                                    disabled={isChecked}
                                    onChange={(e) =>
                                      handleInputChange(item.itemKey, buyQty.amount, e.target.value)
                                    }
                                    onBlur={() =>
                                      handleInputBlur(
                                        item.itemKey,
                                        item.name,
                                        buyQty.amount,
                                        buyQty.unit,
                                        true
                                      )
                                    }
                                    placeholder="unit"
                                    className="w-20 px-2 py-1 rounded-r-lg border-y border-r border-[#1C1512]/25 text-xs text-[#1C1512] text-center focus:outline-none focus:border-[#B82925] bg-[#FAF4E8] disabled:opacity-50"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {pState?.loading ? (
                                  <div className="flex items-center gap-1.5 text-[#78685B] font-medium">
                                    <RefreshCw size={11} className="animate-spin text-[#B82925]" />
                                    <span className="text-[11px]">Pricing...</span>
                                  </div>
                                ) : pState?.price !== undefined ? (
                                  <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs font-bold text-[#245940]">
                                    <span>{formatPrice(pState.price, currency, exchangeRates)}</span>
                                    {pState.explanation && (
                                      <div className="group relative cursor-help" title={pState.explanation}>
                                        <HelpCircle
                                          size={12}
                                          className="text-[#78685B] hover:text-[#1C1512] transition"
                                        />
                                        <div className="absolute bottom-full left-0 sm:left-auto sm:right-0 mb-2 w-48 max-w-[calc(100vw-4rem)] bg-[#1C1512] text-[#FAF4E8] text-[10px] p-2.5 rounded-xl border border-[#FFFDF9]/15 shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition z-50 font-sans font-normal leading-normal break-words">
                                          {pState.explanation}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      fetchPrice(item.itemKey, item.name, buyQty.amount, buyQty.unit)
                                    }
                                    className="text-[11px] font-bold text-[#B82925] hover:text-[#1C1512] underline underline-offset-2 transition cursor-pointer"
                                  >
                                    Check Price
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
