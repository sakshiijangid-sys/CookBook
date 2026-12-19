import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Apple,
  ShieldAlert,
  History,
  Flame,
  Zap,
  RefreshCw,
  TrendingUp,
  Check,
  UtensilsCrossed,
  RotateCw,
  ArrowRight,
} from 'lucide-react';
import { NutriScanRecord, NutritionData } from '../types';

interface NutriCareViewProps {
  savedScans: NutriScanRecord[];
  activeNutrition: NutritionData | null;
  onSelectNutrition: (data: NutritionData | null) => void;
  onSaveScan: (query: string, data: NutritionData) => Promise<void>;
  onClearHistory: () => Promise<void>;
  externalQuery?: string | null;
  onClearExternalQuery?: () => void;
}

const SUGGESTIONS = [
  'Fresh Garden Salad',
  'Double Bacon Cheeseburger',
  'Steamed Broccoli',
  'Greek Yogurt Bowl',
  'Sweet Red Tomato',
  'Pepperoni Pizza Slice',
];

function parseMacroGrams(raw: string): number {
  const match = raw.match(/[\d.]+/);
  if (!match) return 0;
  const val = Number(match[0]);
  return Number.isFinite(val) && val > 0 ? val : 0;
}

export default function NutriCareView({
  savedScans,
  activeNutrition,
  onSelectNutrition,
  onSaveScan,
  onClearHistory,
  externalQuery,
  onClearExternalQuery,
}: NutriCareViewProps) {
  const [mealQuery, setMealQuery] = useState('');
  const [lastScannedQuery, setLastScannedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (externalQuery && externalQuery.trim()) {
      const q = externalQuery.trim();
      onClearExternalQuery?.();
      handleAnalyze(q, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalQuery]);

  const handleAnalyze = async (queryText: string, forceRefresh = false) => {
    const trimmed = queryText.trim().slice(0, 200);
    if (!trimmed || loading) return;

    setErrorMsg('');

    if (!forceRefresh) {
      const cached = savedScans.find(
        (s) =>
          s.query.toLowerCase() === trimmed.toLowerCase() ||
          s.mealName.toLowerCase() === trimmed.toLowerCase()
      );
      if (cached) {
        onSelectNutrition(cached);
        setLastScannedQuery(cached.query || trimmed);
        setMealQuery('');
        return;
      }
    }

    setLoading(true);
    setLastScannedQuery(trimmed);

    try {
      const res = await fetch('/api/gemini/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealName: trimmed }),
      });

      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : {};
      if (!res.ok) {
        const fallback =
          res.status === 404
            ? 'Nutrition API endpoint not found on this deployment (HTTP 404). Make sure the /api serverless functions are deployed.'
            : `Failed to retrieve nutritional analysis (HTTP ${res.status}).`;
        throw new Error(payload?.error || fallback);
      }
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Received an unexpected response from the nutrition API. Verify /api/gemini/nutrition is deployed and not rewritten to index.html.'
        );
      }

      const normalized: NutritionData = {
        mealName: String(payload.mealName || trimmed),
        isFruitOrVegetable: Boolean(payload.isFruitOrVegetable),
        calories: String(payload.calories || 'N/A'),
        carbohydrates: String(payload.carbohydrates || 'N/A'),
        proteins: String(payload.proteins || 'N/A'),
        fats: String(payload.fats || 'N/A'),
        vitamins: Array.isArray(payload.vitamins) ? payload.vitamins : [],
        minerals: Array.isArray(payload.minerals) ? payload.minerals : [],
        healthScore: Number.isFinite(Number(payload.healthScore))
          ? Math.max(0, Math.min(100, Math.round(Number(payload.healthScore))))
          : 50,
        isUnhealthy: Boolean(payload.isUnhealthy),
        unhealthyExplanation: String(payload.unhealthyExplanation || ''),
        healthyAlternatives: Array.isArray(payload.healthyAlternatives) ? payload.healthyAlternatives : [],
        funFact: String(payload.funFact || ''),
      };

      onSelectNutrition(normalized);
      await onSaveScan(trimmed, normalized);
      setMealQuery('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to analyze this meal right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (name: string) => {
    handleAnalyze(name, false);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Swiss Bistro Overview Strip */}
      <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-6 sm:p-7 shadow-[4px_4px_0_rgba(28,21,18,0.1)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#B82925]">
            Nutritional Breakdown
          </p>
          <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1512] tracking-tight leading-snug">
            Decode calories, macros, vitamins, and wholesome ingredient swaps.
          </h3>
          <p className="font-sans text-xs sm:text-sm text-[#4B4039] leading-relaxed">
            Search any dish, fresh produce, or prepared meal to inspect balanced nutritional metrics and tailored alternatives.
          </p>
        </div>

        <div className="flex items-center gap-4 self-start md:self-center shrink-0">
          <div className="md:text-right space-y-0.5">
            <p className="font-mono tabular-nums text-xs font-bold text-[#245940]">
              {savedScans.length} Saved {savedScans.length === 1 ? 'Scan' : 'Scans'}
            </p>
            <p className="font-mono tabular-nums text-[11px] text-[#5C4F46]">
              {savedScans.length > 0
                ? `Avg Score ${Math.round(
                    savedScans.reduce((sum, s) => sum + (s.healthScore || 0), 0) / savedScans.length
                  )}/100`
                : 'Ready to analyze'}
            </p>
          </div>
          <div className="w-14 h-14 shrink-0 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512] flex items-center justify-center text-[#B82925] shadow-[2.5px_2.5px_0_rgba(28,21,18,0.14)]">
            <Apple size={24} className="stroke-[1.75]" />
          </div>
        </div>
      </div>

      {/* Asymmetric Split Workspace: 5 cols controls / 7 cols readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-6 shadow-[4px_4px_0_rgba(28,21,18,0.1)] space-y-5">
            <h4 className="font-editorial text-lg font-bold text-[#1C1512]">
              Inspect a Dish or Ingredient
            </h4>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAnalyze(mealQuery, false);
              }}
              className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78685B]" />
                <input
                  id="meal-nutrition-search"
                  type="text"
                  maxLength={200}
                  value={mealQuery}
                  onChange={(e) => setMealQuery(e.target.value)}
                  placeholder="Enter a meal, e.g. Avocado Toast, Ramen..."
                  className="w-full bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/20 rounded-xl py-2.5 pl-10 pr-4 font-sans text-xs text-[#1C1512] placeholder-[#78685B] focus:bg-[#FFFDF9] focus:border-[#B82925] focus:ring-2 focus:ring-[#B82925]/15 focus:outline-hidden transition-all"
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading || !mealQuery.trim()}
                className="bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] text-[#FFFDF9] py-2.5 px-4 rounded-xl cursor-pointer font-sans font-bold text-xs transition duration-200 disabled:opacity-50 flex items-center justify-center gap-1.5 leading-none shrink-0 shadow-[2.5px_2.5px_0_#1C1512]"
              >
                {loading ? (
                  <RefreshCw size={13} className="animate-spin text-[#FFFDF9]" />
                ) : (
                  <>
                    <span>Analyze</span>
                    <ArrowRight size={13} />
                  </>
                )}
              </button>
            </form>

            {errorMsg && (
              <div className="font-sans text-xs text-[#7F1917] bg-[#F9EBE8] border-[1.5px] border-[#B82925]/55 rounded-xl p-3.5 flex flex-wrap items-start justify-between gap-2 leading-relaxed">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <ShieldAlert size={14} className="shrink-0 mt-0.5 text-[#B82925]" />
                  <span className="break-words">{errorMsg}</span>
                </div>
                {lastScannedQuery && (
                  <button
                    type="button"
                    onClick={() => handleAnalyze(lastScannedQuery, true)}
                    className="text-[11px] font-bold text-[#7F1917] underline shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-[#1C1512]/12">
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-[#78685B] block">
                Quick Examples
              </span>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleChipClick(name)}
                    disabled={loading}
                    className="inline-flex items-center bg-[#FAF4E8] hover:bg-[#F9EBE8] border-[1.5px] border-[#1C1512]/22 hover:border-[#B82925] px-3 py-1.5 rounded-xl font-sans text-xs font-semibold text-[#4B4039] hover:text-[#1C1512] transition cursor-pointer disabled:opacity-60"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {savedScans.length > 0 && (
            <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-6 shadow-[4px_4px_0_rgba(28,21,18,0.1)] space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#1C1512]/12">
                <div className="flex items-center gap-2">
                  <History size={14} className="text-[#B82925]" />
                  <span className="font-mono text-[11px] uppercase font-bold tracking-wider text-[#4B4039]">
                    Recent Scans
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="font-sans text-[11px] font-bold text-[#78685B] hover:text-[#B82925] cursor-pointer transition"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {savedScans.map((scan) => (
                  <button
                    key={scan.id}
                    type="button"
                    onClick={() => handleAnalyze(scan.mealName, false)}
                    disabled={loading}
                    className="group w-full flex items-center justify-between px-3 py-2 rounded-xl font-sans text-xs text-[#1C1512] hover:bg-[#FAF4E8] transition cursor-pointer text-left font-medium"
                  >
                    <span className="truncate pr-2 group-hover:text-[#B82925] transition-colors">
                      {scan.mealName}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`font-mono tabular-nums text-[11px] font-bold ${
                          scan.healthScore >= 80
                            ? 'text-[#245940]'
                            : scan.healthScore >= 50
                              ? 'text-[#9A6324]'
                              : 'text-[#B82925]'
                        }`}
                      >
                        {scan.healthScore}/100
                      </span>
                      <TrendingUp size={12} className="text-[#78685B] group-hover:text-[#B82925] transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Analysis Readout */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          {loading ? (
            <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[360px] shadow-[4px_4px_0_rgba(28,21,18,0.1)]">
              <div className="rounded-full h-14 w-14 bg-[#FAF4E8] border-[1.5px] border-[#1C1512] flex items-center justify-center">
                <RefreshCw size={24} className="text-[#B82925] animate-spin" />
              </div>
              <div>
                <p className="font-editorial text-lg font-bold text-[#1C1512]">
                  Analyzing Nutritional Composition...
                </p>
                <p className="font-sans text-xs text-[#5C4F46] mt-1">
                  Evaluating macros, micronutrients, and overall balance
                </p>
              </div>
            </div>
          ) : activeNutrition ? (
            <div className="space-y-6">
              <div className="rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-6 sm:p-7 shadow-[4px_4px_0_rgba(28,21,18,0.1)] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1C1512]/12">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-editorial text-2xl font-bold text-[#1C1512] tracking-tight">
                        {activeNutrition.mealName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleAnalyze(activeNutrition.mealName, true)}
                        className="p-1.5 rounded-xl text-[#78685B] hover:text-[#B82925] hover:bg-[#FAF4E8] transition cursor-pointer"
                        title="Refresh nutritional breakdown"
                        aria-label="Refresh nutritional breakdown"
                      >
                        <RotateCw size={14} />
                      </button>
                    </div>
                    <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#245940]">
                      {activeNutrition.isFruitOrVegetable
                        ? 'Botanical Fruit / Vegetable'
                        : 'Prepared Culinary Dish'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-mono text-[10px] uppercase font-bold text-[#78685B] block tracking-wider leading-none">
                        Health Score
                      </span>
                      <span className="text-[11px] text-[#5C4F46] mt-0.5 font-medium block">
                        Overall density
                      </span>
                    </div>
                    {(() => {
                      const radius = 26;
                      const circumference = 2 * Math.PI * radius;
                      const clampedScore = Math.max(0, Math.min(100, activeNutrition.healthScore));
                      const dashOffset = circumference - (clampedScore / 100) * circumference;
                      const strokeColor =
                        clampedScore >= 80 ? '#245940' : clampedScore >= 50 ? '#9A6324' : '#B82925';
                      const textColor =
                        clampedScore >= 80
                          ? 'text-[#245940]'
                          : clampedScore >= 50
                            ? 'text-[#7D4E1A]'
                            : 'text-[#B82925]';
                      return (
                        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                            <circle
                              cx="32"
                              cy="32"
                              r={radius}
                              fill="none"
                              stroke="#EFE7D8"
                              strokeWidth="5"
                            />
                            <motion.circle
                              key={`${activeNutrition.mealName}-${clampedScore}`}
                              cx="32"
                              cy="32"
                              r={radius}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth="5"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              initial={{ strokeDashoffset: circumference }}
                              animate={{ strokeDashoffset: dashOffset }}
                              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </svg>
                          <div className={`absolute inset-0 flex flex-col items-center justify-center ${textColor}`}>
                            <span className="font-mono tabular-nums text-base font-bold leading-none">
                              {clampedScore}
                            </span>
                            <span className="font-mono text-[8px] font-bold leading-none uppercase mt-0.5">
                              /100
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Unified Swiss Macros Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/18 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#1C1512]/20 flex items-center justify-center text-[#B82925] shrink-0">
                      <Flame size={15} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] uppercase font-bold text-[#78685B] tracking-wider block">
                        Calories
                      </span>
                      <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-[#1C1512] break-words leading-tight block">
                        {activeNutrition.calories}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/18 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#1C1512]/20 flex items-center justify-center text-[#9A6324] font-bold font-mono text-[11px] shrink-0">
                      Cb
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] uppercase font-bold text-[#78685B] tracking-wider block">
                        Carbs
                      </span>
                      <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-[#1C1512] break-words leading-tight block">
                        {activeNutrition.carbohydrates}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/18 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#1C1512]/20 flex items-center justify-center text-[#245940] shrink-0">
                      <Zap size={14} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] uppercase font-bold text-[#78685B] tracking-wider block">
                        Proteins
                      </span>
                      <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-[#1C1512] break-words leading-tight block">
                        {activeNutrition.proteins}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/18 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#1C1512]/20 flex items-center justify-center text-[#4B4039] font-bold font-mono text-[11px] shrink-0">
                      Ft
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] uppercase font-bold text-[#78685B] tracking-wider block">
                        Fats
                      </span>
                      <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-[#1C1512] break-words leading-tight block">
                        {activeNutrition.fats}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Proportional Macro Balance Bar */}
                {(() => {
                  const carbs = parseMacroGrams(activeNutrition.carbohydrates);
                  const protein = parseMacroGrams(activeNutrition.proteins);
                  const fat = parseMacroGrams(activeNutrition.fats);
                  const total = carbs + protein + fat;
                  if (total <= 0) return null;
                  const carbsPct = Math.round((carbs / total) * 100);
                  const proteinPct = Math.round((protein / total) * 100);
                  const fatPct = Math.max(0, 100 - carbsPct - proteinPct);
                  return (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5C4F46]">
                        <span>Macro Balance</span>
                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#9A6324]" aria-hidden="true" />
                            Carbs {carbsPct}%
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#245940]" aria-hidden="true" />
                            Protein {proteinPct}%
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#B82925]" aria-hidden="true" />
                            Fat {fatPct}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#EFE7D8] border border-[#1C1512]/15">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${carbsPct}%` }}
                          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full bg-[#9A6324]"
                          title={`Carbohydrates: ${carbsPct}%`}
                        />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${proteinPct}%` }}
                          transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full bg-[#245940]"
                          title={`Proteins: ${proteinPct}%`}
                        />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${fatPct}%` }}
                          transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full bg-[#B82925]"
                          title={`Fats: ${fatPct}%`}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Micronutrients */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 bg-[#FAF4E8] rounded-xl border-[1.5px] border-[#1C1512]/18">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#B82925] tracking-wider block mb-2.5">
                      Vitamins
                    </span>
                    {activeNutrition.vitamins.length > 0 ? (
                      <ul className="space-y-1.5 font-sans text-xs text-[#1C1512]">
                        {activeNutrition.vitamins.map((v, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#B82925] font-bold" aria-hidden="true">·</span>
                            <span>{v}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="font-sans text-xs text-[#78685B] italic">No significant vitamins logged.</p>
                    )}
                  </div>

                  <div className="p-4 bg-[#FAF4E8] rounded-xl border-[1.5px] border-[#1C1512]/18">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#245940] tracking-wider block mb-2.5">
                      Essential Minerals
                    </span>
                    {activeNutrition.minerals.length > 0 ? (
                      <ul className="space-y-1.5 font-sans text-xs text-[#1C1512]">
                        {activeNutrition.minerals.map((m, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#245940] font-bold" aria-hidden="true">·</span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="font-sans text-xs text-[#78685B] italic">No significant minerals logged.</p>
                    )}
                  </div>
                </div>

                {activeNutrition.funFact && (
                  <div className="p-4 bg-[#F9EBE8]/70 border-[1.5px] border-[#B82925]/30 rounded-xl space-y-1">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#B82925] tracking-wider block">
                      Culinary Note
                    </span>
                    <p className="font-editorial text-sm text-[#1C1512] italic leading-relaxed">
                      &ldquo;{activeNutrition.funFact}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              {activeNutrition.isUnhealthy && (
                <div className="rounded-2xl border-[1.5px] border-[#B82925]/60 bg-[#F9EBE8] p-6 space-y-4 shadow-[4px_4px_0_rgba(184,41,37,0.14)] animate-fade-in">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#B82925] flex items-center justify-center text-[#B82925] shrink-0">
                      <ShieldAlert size={18} />
                    </div>
                    <div>
                      <h4 className="font-editorial text-base font-bold text-[#7F1917]">
                        Health Alert: Dietary Considerations
                      </h4>
                      <p className="font-sans text-xs text-[#7F1917]/90 leading-relaxed mt-0.5">
                        {activeNutrition.unhealthyExplanation ||
                          'This dish contains elevated processed sugars, sodium, or saturated fats.'}
                      </p>
                    </div>
                  </div>

                  {activeNutrition.healthyAlternatives && activeNutrition.healthyAlternatives.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-[#7F1917] block">
                        Wholesome Alternatives
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeNutrition.healthyAlternatives.map((alt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnalyze(alt.name, false)}
                            className="text-left min-w-0 bg-[#FFFDF9] border-[1.5px] border-[#1C1512]/25 rounded-xl p-4 hover:border-[#245940] transition cursor-pointer"
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <Check size={13} strokeWidth={2.5} className="text-[#245940] shrink-0 mt-0.5" />
                              <span className="font-editorial text-sm font-bold text-[#1C1512] break-words">
                                {alt.name}
                              </span>
                            </div>
                            <p className="font-sans text-[11px] text-[#4B4039] leading-relaxed mt-1 break-words">
                              {alt.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border-[1.5px] border-dashed border-[#1C1512]/30 bg-[#FFFDF9] p-12 text-center flex flex-col items-center justify-center space-y-3 min-h-[360px]">
              <UtensilsCrossed size={34} className="text-[#B82925]/60" />
              <div>
                <p className="font-editorial text-lg font-bold text-[#1C1512]">
                  Ready for Nutritional Scanning
                </p>
                <p className="font-sans text-xs text-[#5C4F46] mt-1 max-w-sm mx-auto leading-relaxed">
                  Type a dish on the left or pick a quick example to inspect macros, vitamins, and health balance.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
