import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CURATED_RECIPES, DEFAULT_MEAL_PLANS, REGIONAL_SHOWCASE_DISHES } from './data/recipesCatalog';
import {
  DayOfWeek,
  GroceryItemRecord,
  MealPlan,
  NutriScanRecord,
  NutritionData,
  Recipe,
} from './types';
import { CurrencyType, FALLBACK_RATES } from './utils/currency';
import RecipeCard from './components/RecipeCard';
import RecipeDetailsModal from './components/RecipeDetailsModal';
import MealPlannerView from './components/MealPlannerView';
import ShoppingListView, { PriceState } from './components/ShoppingListView';
import NutriCareView from './components/NutriCareView';
import DishOrbitCarousel, { type Dish } from './components/ui/dish-orbit-carousel';
import CountryDishGallery from './components/ui/country-dish-gallery';
import {
  CatalogScrollHeader,
  CurvedScrollRibbon,
  EditorialCulinaryStory,
  MonumentalFooterBanner,
  MonumentalScrollStatement,
  ScrollProgressRibbon,
} from './components/ui/beevrac-scroll-showcase';
import { COUNTRY_SECTIONS, type CountryDishItem } from './data/regionalCatalog';
import {
  ArrowLeft,
  ArrowUp,
  ArrowRight,
  BookOpen,
  Calendar,
  ShoppingBag,
  Search,
  Utensils,
  Heart,
  Globe,
} from 'lucide-react';

function makeSafeDocId(prefix: string, rawKey: string): string {
  let h = 2166136261;
  const normalized = rawKey.toLowerCase().trim();
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 20) || 'doc';
  const slug = normalized
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  const suffix = (h >>> 0).toString(16);
  const combined = slug ? `${safePrefix}_${slug}_${suffix}` : `${safePrefix}_${suffix}`;
  return combined.slice(0, 128);
}

const WORKSPACE_STORAGE_KEY = 'cookbook_workspace_v1';
const VALID_CURRENCIES: CurrencyType[] = ['USD', 'EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD'];
const VALID_DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

interface PersistedWorkspace {
  currency: CurrencyType;
  mealPlans: MealPlan[];
  groceryRecords: Record<string, GroceryItemRecord>;
  nutriScans: NutriScanRecord[];
}

function loadWorkspaceFromStorage(): PersistedWorkspace {
  const defaults: PersistedWorkspace = {
    currency: 'USD',
    mealPlans: DEFAULT_MEAL_PLANS,
    groceryRecords: {},
    nutriScans: [],
  };

  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const currency = VALID_CURRENCIES.includes(parsed.currency)
      ? (parsed.currency as CurrencyType)
      : 'USD';

    const mealPlans: MealPlan[] = Array.isArray(parsed.mealPlans)
      ? parsed.mealPlans
          .filter((p: any) => p && VALID_DAYS.includes(p.day))
          .map((p: any) => ({
            day: p.day as DayOfWeek,
            breakfast: typeof p.breakfast === 'string' && p.breakfast ? p.breakfast : undefined,
            lunch: typeof p.lunch === 'string' && p.lunch ? p.lunch : undefined,
            dinner: typeof p.dinner === 'string' && p.dinner ? p.dinner : undefined,
          }))
      : DEFAULT_MEAL_PLANS;

    const groceryRecords: Record<string, GroceryItemRecord> = {};
    if (parsed.groceryRecords && typeof parsed.groceryRecords === 'object') {
      Object.entries(parsed.groceryRecords).forEach(([k, v]: [string, any]) => {
        if (v && typeof v.itemKey === 'string' && typeof v.name === 'string') {
          groceryRecords[k] = {
            id: typeof v.id === 'string' ? v.id : makeSafeDocId(v.isCustom ? 'custom' : 'ing', v.itemKey),
            itemKey: v.itemKey.slice(0, 160),
            name: v.name.slice(0, 160),
            amount: typeof v.amount === 'string' ? v.amount.slice(0, 40) : '1',
            unit: typeof v.unit === 'string' ? v.unit.slice(0, 40) : 'unit',
            checked: Boolean(v.checked),
            isCustom: Boolean(v.isCustom),
          };
        }
      });
    }

    const nutriScans: NutriScanRecord[] = Array.isArray(parsed.nutriScans)
      ? parsed.nutriScans
          .filter((s: any) => s && typeof s.mealName === 'string')
          .slice(0, 12)
          .map((s: any) => ({
            id: typeof s.id === 'string' ? s.id : makeSafeDocId('scan', s.mealName.toLowerCase()),
            query: typeof s.query === 'string' ? s.query : s.mealName,
            mealName: s.mealName,
            isFruitOrVegetable: Boolean(s.isFruitOrVegetable),
            calories: typeof s.calories === 'string' ? s.calories : 'N/A',
            carbohydrates: typeof s.carbohydrates === 'string' ? s.carbohydrates : 'N/A',
            proteins: typeof s.proteins === 'string' ? s.proteins : 'N/A',
            fats: typeof s.fats === 'string' ? s.fats : 'N/A',
            vitamins: Array.isArray(s.vitamins) ? s.vitamins.filter((x: unknown): x is string => typeof x === 'string') : [],
            minerals: Array.isArray(s.minerals) ? s.minerals.filter((x: unknown): x is string => typeof x === 'string') : [],
            healthScore: typeof s.healthScore === 'number' ? s.healthScore : 50,
            isUnhealthy: Boolean(s.isUnhealthy),
            unhealthyExplanation: typeof s.unhealthyExplanation === 'string' ? s.unhealthyExplanation : '',
            healthyAlternatives: Array.isArray(s.healthyAlternatives) ? s.healthyAlternatives : [],
            funFact: typeof s.funFact === 'string' ? s.funFact : '',
          }))
      : [];

    return {
      currency,
      mealPlans: mealPlans.length > 0 ? mealPlans : DEFAULT_MEAL_PLANS,
      groceryRecords,
      nutriScans,
    };
  } catch {
    return defaults;
  }
}

const WORKSPACE_SYNC_CHANNEL = 'cookbook_workspace_sync_v1';

function sanitizePersistedWorkspace(parsed: unknown, defaults: PersistedWorkspace): PersistedWorkspace {
  if (!parsed || typeof parsed !== 'object') return defaults;
  const obj = parsed as Record<string, any>;

  const currency = VALID_CURRENCIES.includes(obj.currency)
    ? (obj.currency as CurrencyType)
    : 'USD';

  const mealPlans: MealPlan[] = Array.isArray(obj.mealPlans)
    ? obj.mealPlans
        .filter((p: any) => p && VALID_DAYS.includes(p.day))
        .map((p: any) => ({
          day: p.day as DayOfWeek,
          breakfast: typeof p.breakfast === 'string' && p.breakfast ? p.breakfast : undefined,
          lunch: typeof p.lunch === 'string' && p.lunch ? p.lunch : undefined,
          dinner: typeof p.dinner === 'string' && p.dinner ? p.dinner : undefined,
        }))
    : DEFAULT_MEAL_PLANS;

  const groceryRecords: Record<string, GroceryItemRecord> = {};
  if (obj.groceryRecords && typeof obj.groceryRecords === 'object') {
    Object.entries(obj.groceryRecords).forEach(([k, v]: [string, any]) => {
      if (v && typeof v.itemKey === 'string' && typeof v.name === 'string') {
        groceryRecords[k] = {
          id: typeof v.id === 'string' ? v.id : makeSafeDocId(v.isCustom ? 'custom' : 'ing', v.itemKey),
          itemKey: v.itemKey.slice(0, 160),
          name: v.name.slice(0, 160),
          amount: typeof v.amount === 'string' ? v.amount.slice(0, 40) : '1',
          unit: typeof v.unit === 'string' ? v.unit.slice(0, 40) : 'unit',
          checked: Boolean(v.checked),
          isCustom: Boolean(v.isCustom),
        };
      }
    });
  }

  const nutriScans: NutriScanRecord[] = Array.isArray(obj.nutriScans)
    ? obj.nutriScans
        .filter((s: any) => s && typeof s.mealName === 'string')
        .slice(0, 12)
        .map((s: any) => ({
          id: typeof s.id === 'string' ? s.id : makeSafeDocId('scan', s.mealName.toLowerCase()),
          query: typeof s.query === 'string' ? s.query : s.mealName,
          mealName: s.mealName,
          isFruitOrVegetable: Boolean(s.isFruitOrVegetable),
          calories: typeof s.calories === 'string' ? s.calories : 'N/A',
          carbohydrates: typeof s.carbohydrates === 'string' ? s.carbohydrates : 'N/A',
          proteins: typeof s.proteins === 'string' ? s.proteins : 'N/A',
          fats: typeof s.fats === 'string' ? s.fats : 'N/A',
          vitamins: Array.isArray(s.vitamins) ? s.vitamins.filter((x: unknown): x is string => typeof x === 'string') : [],
          minerals: Array.isArray(s.minerals) ? s.minerals.filter((x: unknown): x is string => typeof x === 'string') : [],
          healthScore: typeof s.healthScore === 'number' ? s.healthScore : 50,
          isUnhealthy: Boolean(s.isUnhealthy),
          unhealthyExplanation: typeof s.unhealthyExplanation === 'string' ? s.unhealthyExplanation : '',
          healthyAlternatives: Array.isArray(s.healthyAlternatives) ? s.healthyAlternatives : [],
          funFact: typeof s.funFact === 'string' ? s.funFact : '',
        }))
    : [];

  return {
    currency,
    mealPlans: mealPlans.length > 0 ? mealPlans : DEFAULT_MEAL_PLANS,
    groceryRecords,
    nutriScans,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'recipes' | 'countries' | 'planner' | 'nutricare' | 'shopping'>('recipes');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('all');
  const [pendingCountryScroll, setPendingCountryScroll] = useState<string | null>(null);
  const [pendingCatalogScroll, setPendingCatalogScroll] = useState(false);

  const initialWorkspace = useMemo(() => loadWorkspaceFromStorage(), []);

  // Workspace state (real-time across tabs via BroadcastChannel & localStorage events)
  const [currency, setCurrencyState] = useState<CurrencyType>(initialWorkspace.currency);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>(initialWorkspace.mealPlans);
  const [groceryRecords, setGroceryRecords] = useState<Record<string, GroceryItemRecord>>(
    initialWorkspace.groceryRecords
  );
  const [nutriScans, setNutriScans] = useState<NutriScanRecord[]>(initialWorkspace.nutriScans);

  const [groceryPrices, setGroceryPrices] = useState<Record<string, PriceState>>({});
  const [activeNutrition, setActiveNutrition] = useState<NutritionData | null>(null);
  const [pendingNutriQuery, setPendingNutriQuery] = useState<string | null>(null);

  // Currency exchange rates
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(FALLBACK_RATES);

  // Recipe Book Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const isApplyingRemoteTabRef = useRef(false);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;

    const titlesByTab: Record<typeof activeTab, string> = {
      recipes: 'CookBook – Global Recipes, Meal Planner & NutriCare',
      countries: 'Country Galleries – CookBook Global Culinary Atlas',
      planner: 'Weekly Meal Planner – CookBook',
      shopping: 'Smart Grocery Estimator – CookBook',
      nutricare: 'NutriCare Nutrition Analyzer – CookBook',
    };
    document.title = titlesByTab[activeTab];
  }, [activeTab]);

  // Fetch live exchange rates once
  useEffect(() => {
    async function fetchLiveRates() {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (res.ok) {
          const data = await res.json();
          if (data && data.rates) {
            setExchangeRates(data.rates);
          }
        }
      } catch {
        // Fallback rates remain active
      }
    }
    fetchLiveRates();
  }, []);

  // Real-time cross-tab synchronization via BroadcastChannel & storage events
  useEffect(() => {
    const applyWorkspaceSnapshot = (raw: unknown) => {
      const defaults: PersistedWorkspace = {
        currency: 'USD',
        mealPlans: DEFAULT_MEAL_PLANS,
        groceryRecords: {},
        nutriScans: [],
      };
      const sanitized = sanitizePersistedWorkspace(raw, defaults);
      isApplyingRemoteTabRef.current = true;
      setCurrencyState(sanitized.currency);
      setMealPlans(sanitized.mealPlans);
      setGroceryRecords(sanitized.groceryRecords);
      setNutriScans(sanitized.nutriScans);
    };

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(WORKSPACE_SYNC_CHANNEL);
        broadcastChannelRef.current = channel;
        channel.onmessage = (event) => {
          applyWorkspaceSnapshot(event.data);
        };
      }
    } catch {
      // BroadcastChannel unavailable in restricted contexts
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === WORKSPACE_STORAGE_KEY && event.newValue) {
        try {
          applyWorkspaceSnapshot(JSON.parse(event.newValue));
        } catch {
          // ignore malformed storage payload
        }
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      broadcastChannelRef.current?.close();
      broadcastChannelRef.current = null;
    };
  }, []);

  // Persist non-sensitive workspace preferences locally & broadcast across tabs
  useEffect(() => {
    try {
      const payload: PersistedWorkspace = {
        currency,
        mealPlans,
        groceryRecords,
        nutriScans,
      };
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
      if (isApplyingRemoteTabRef.current) {
        isApplyingRemoteTabRef.current = false;
      } else {
        broadcastChannelRef.current?.postMessage(payload);
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [currency, mealPlans, groceryRecords, nutriScans]);

  useEffect(() => {
    setVisibleCount(24);
  }, [selectedCategory, searchTerm, selectedTag]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(id);
  }, [activeTab, selectedCountryId, visibleCount, selectedCategory, selectedTag, searchTerm]);

  const filteredRecipes = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return CURATED_RECIPES.filter((recipe) => {
      const matchesSearch =
        !q ||
        recipe.name.toLowerCase().includes(q) ||
        recipe.description.toLowerCase().includes(q) ||
        recipe.tags.some((t) => t.toLowerCase().includes(q)) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
      const matchesCategory = selectedCategory === 'All' || recipe.category === selectedCategory;
      const matchesTag =
        !selectedTag || recipe.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
      return matchesSearch && matchesCategory && matchesTag;
    });
  }, [searchTerm, selectedCategory, selectedTag]);

  const uniqueTags = useMemo(
    () => Array.from(new Set(CURATED_RECIPES.flatMap((r) => r.tags || []).map((t) => t.trim()))).sort(),
    []
  );

  // Handlers (instant reactive state synced across tabs)
  const handleSetCurrency = (nextCurrency: CurrencyType) => {
    setCurrencyState(nextCurrency);
  };

  const handleUpdateMeal = async (
    day: DayOfWeek,
    slot: 'breakfast' | 'lunch' | 'dinner',
    recipeId: string | null
  ) => {
    setMealPlans((prev) => {
      const current = prev.find((p) => p.day === day);
      const updatedPlan: MealPlan = {
        ...(current || { day }),
        [slot]: recipeId || undefined,
      };
      const idx = prev.findIndex((p) => p.day === day);
      if (idx === -1) return [...prev, updatedPlan];
      const next = [...prev];
      next[idx] = updatedPlan;
      return next;
    });
  };

  const handleSaveGroceryItem = async (params: {
    itemKey: string;
    name: string;
    amount: string;
    unit: string;
    checked: boolean;
    isCustom: boolean;
  }) => {
    const localExisting = groceryRecords[params.itemKey];
    const docId =
      localExisting?.id ||
      makeSafeDocId(params.isCustom ? 'custom' : 'ing', params.itemKey);

    setGroceryRecords((prev) => ({
      ...prev,
      [params.itemKey]: {
        id: docId,
        ...params,
      },
    }));
  };

  const handleDeleteCustomGroceryItem = async (itemKey: string) => {
    setGroceryRecords((prev) => {
      const next = { ...prev };
      delete next[itemKey];
      return next;
    });
    setGroceryPrices((prev) => {
      const next = { ...prev };
      delete next[itemKey];
      return next;
    });
  };

  const handleResetGroceryChecks = async () => {
    setGroceryRecords((prev) => {
      const next: Record<string, GroceryItemRecord> = {};
      (Object.entries(prev) as [string, GroceryItemRecord][]).forEach(([k, v]) => {
        next[k] = { ...v, checked: false };
      });
      return next;
    });
  };

  const handleSaveNutriScan = async (queryText: string, data: NutritionData) => {
    const docId = makeSafeDocId('scan', queryText.toLowerCase());
    setNutriScans((prev) => {
      const filtered = prev.filter((s) => s.id !== docId);
      return [{ id: docId, query: queryText, ...data }, ...filtered].slice(0, 12);
    });
  };

  const handleClearNutriHistory = async () => {
    setNutriScans([]);
  };

  const handleScanFromRecipe = (mealName: string) => {
    setPendingNutriQuery(mealName);
    setActiveTab('nutricare');
  };

  useEffect(() => {
    if (activeTab === 'countries' && pendingCountryScroll) {
      const targetId = pendingCountryScroll;
      const timer = window.setTimeout(() => {
        document.getElementById(`country-${targetId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setPendingCountryScroll(null);
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [activeTab, pendingCountryScroll]);

  useEffect(() => {
    if (activeTab === 'recipes' && pendingCatalogScroll) {
      const timer = window.setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setPendingCatalogScroll(false);
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [activeTab, pendingCatalogScroll]);

  const scrollToCatalog = (focusSearch = false) => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusSearch) {
      window.setTimeout(() => {
        searchInputRef.current?.focus({ preventScroll: true });
      }, 450);
    }
  };

  const navigateToCountries = (countryId?: string) => {
    setSelectedCountryId('all');
    setActiveTab('countries');
    if (countryId) {
      setPendingCountryScroll(countryId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleHeroViewRecipe = (dish: Dish) => {
    const matched =
      (dish.recipeId && CURATED_RECIPES.find((r) => r._id === dish.recipeId)) ||
      CURATED_RECIPES.find((r) => r.tags.some((t) => t.toLowerCase() === dish.region.toLowerCase()));
    if (matched) {
      setSelectedRecipe(matched);
    }
  };

  const handleViewCountryDish = (dish: CountryDishItem) => {
    const matched = CURATED_RECIPES.find((r) => r._id === dish.id);
    if (matched) {
      setSelectedRecipe(matched);
    }
  };

  const handleFilterCountryInCatalog = (tag: string) => {
    setSelectedCategory('All');
    setSearchTerm('');
    setSelectedTag(tag);
    if (activeTab !== 'recipes') {
      setActiveTab('recipes');
      setPendingCatalogScroll(true);
    } else {
      scrollToCatalog(false);
    }
  };

  const handleHeroFilterRegion = (dish: Dish) => {
    if (dish.countryId) {
      navigateToCountries(dish.countryId);
      return;
    }
    handleFilterCountryInCatalog(dish.region);
  };

  const visibleCountrySections = useMemo(
    () =>
      selectedCountryId === 'all'
        ? COUNTRY_SECTIONS
        : COUNTRY_SECTIONS.filter((sec) => sec.id === selectedCountryId),
    [selectedCountryId]
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#FAF4E8] paper-grain text-[#1C1512] flex flex-col antialiased selection:bg-[#B82925]/15 selection:text-[#1C1512] pb-16 md:pb-0">
      {/* Header */}
      <header className="border-b border-[#1C1512]/18 bg-[#FAF4E8]/95 backdrop-blur-md sticky top-0 w-full z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-[#B82925] rounded-xl flex items-center justify-center border-[1.5px] border-[#1C1512] shadow-[2.5px_2.5px_0_#1C1512] transition-transform duration-200 hover:-rotate-3 hover:scale-105">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                className="w-6 h-6"
                aria-hidden="true"
              >
                <path
                  d="M7.5 11.5C10.5 6.8 18 5.8 24.5 9.2C19.5 8.2 13 9.4 8.8 12.6Z"
                  fill="#D6E5C8"
                />
                <path
                  d="M7 13.5C10.2 13.5 13.8 14.1 16 15.8C18.2 14.1 21.8 13.5 25 13.5V24.2C21.8 24.2 18.2 24.8 16 26C13.8 24.8 10.2 24.2 7 24.2Z"
                  fill="#FFFDF9"
                  stroke="#1C1512"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <line x1="16" y1="15.8" x2="16" y2="26" stroke="#1C1512" strokeOpacity="0.28" strokeWidth="1.1" />
                <path
                  d="M18.6 13H21.4V23.2L20 22L18.6 23.2Z"
                  fill="#F3C15A"
                  stroke="#1C1512"
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1 className="font-editorial text-xl font-extrabold tracking-tight text-[#1C1512] leading-none whitespace-nowrap">
              CookBook
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => setActiveTab('recipes')}
              className={`py-2 border-b-2 font-sans text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'recipes'
                  ? 'border-[#B82925] text-[#1C1512]'
                  : 'border-transparent text-[#5C4F46] hover:text-[#1C1512]'
              }`}
            >
              <BookOpen size={14} className={activeTab === 'recipes' ? 'text-[#B82925]' : ''} />
              Recipe Book
            </button>
            <button
              type="button"
              onClick={() => navigateToCountries()}
              className={`py-2 border-b-2 font-sans text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'countries'
                  ? 'border-[#B82925] text-[#1C1512]'
                  : 'border-transparent text-[#5C4F46] hover:text-[#1C1512]'
              }`}
            >
              <Globe size={14} className={activeTab === 'countries' ? 'text-[#B82925]' : ''} />
              Countries
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('nutricare')}
              className={`py-2 border-b-2 font-sans text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'nutricare'
                  ? 'border-[#B82925] text-[#1C1512]'
                  : 'border-transparent text-[#5C4F46] hover:text-[#1C1512]'
              }`}
            >
              <Heart
                size={14}
                className={activeTab === 'nutricare' ? 'text-[#B82925] fill-[#B82925]' : 'text-[#B82925]'}
              />
              NutriCare
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shopping')}
              className={`py-2 border-b-2 font-sans text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'shopping'
                  ? 'border-[#B82925] text-[#1C1512]'
                  : 'border-transparent text-[#5C4F46] hover:text-[#1C1512]'
              }`}
            >
              <ShoppingBag size={14} className={activeTab === 'shopping' ? 'text-[#B82925]' : ''} />
              Grocery List
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('planner')}
              className={`py-2 border-b-2 font-sans text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'planner'
                  ? 'border-[#B82925] text-[#1C1512]'
                  : 'border-transparent text-[#5C4F46] hover:text-[#1C1512]'
              }`}
            >
              <Calendar size={14} className={activeTab === 'planner' ? 'text-[#B82925]' : ''} />
              Weekly Planner
            </button>
          </nav>
        </div>
        <ScrollProgressRibbon />
      </header>

      {activeTab === 'recipes' && (
        <>
          <section aria-label="Regional World Cuisines Hero">
            <DishOrbitCarousel
              introText="Explore iconic recipes, street food favorites, and signature flavors from every corner of the globe"
              dishes={REGIONAL_SHOWCASE_DISHES}
              height="calc(100svh - 64px)"
              stickyTop="64px"
              loop={false}
              onViewRecipe={handleHeroViewRecipe}
              onFilterRegion={handleHeroFilterRegion}
              onSearchClick={() => scrollToCatalog(true)}
              onExploreCatalog={() => navigateToCountries()}
            />
          </section>
          <CurvedScrollRibbon />
          <MonumentalScrollStatement />
        </>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {activeTab === 'countries' && (
          <div id="country-galleries" className="space-y-8 animate-tab-fade scroll-mt-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5 border-b border-[#1C1512]/18 pb-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('recipes');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] hover:bg-[#1C1512] hover:text-[#FFFDF9] px-3.5 py-1.5 font-sans text-xs font-bold text-[#1C1512] transition cursor-pointer shadow-[2.5px_2.5px_0_rgba(28,21,18,0.14)]"
                >
                  <ArrowLeft size={13} />
                  Back to Recipe Book
                </button>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#B82925]">
                  <Globe size={13} />
                  Global Culinary Atlas · {COUNTRY_SECTIONS.length} Countries
                </span>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2.5">
                  <h2 className="font-editorial text-[clamp(2.85rem,6.6vw,5.25rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[0.96]">
                    Country{' '}
                    <span className="italic font-semibold text-[#B82925]">Galleries</span>
                  </h2>
                  <p className="font-sans text-sm sm:text-base text-[#4B4039] max-w-2xl leading-relaxed">
                    Explore regional signature plates, scroll synchronized galleries, or focus on a single country below.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCountryId('all')}
                    className={`px-3.5 py-1.5 rounded-xl border-[1.5px] font-sans text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCountryId === 'all'
                        ? 'border-[#1C1512] bg-[#B82925] text-[#FFFDF9] shadow-[2.5px_2.5px_0_#1C1512]'
                        : 'border-[#1C1512]/25 bg-[#FFFDF9] hover:border-[#1C1512] hover:bg-[#F6E3DF] text-[#4B4039] hover:text-[#1C1512]'
                    }`}
                  >
                    All Countries
                  </button>
                  {COUNTRY_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSelectedCountryId(sec.id)}
                      className={`px-3.5 py-1.5 rounded-xl border-[1.5px] font-sans text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedCountryId === sec.id
                          ? 'border-[#1C1512] bg-[#B82925] text-[#FFFDF9] shadow-[2.5px_2.5px_0_#1C1512]'
                          : 'border-[#1C1512]/25 bg-[#FFFDF9] hover:border-[#1C1512] hover:bg-[#F6E3DF] text-[#4B4039] hover:text-[#1C1512]'
                      }`}
                    >
                      {sec.country}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            <div className="space-y-8">
              {visibleCountrySections.map((section, idx) => (
                <div key={section.id}>
                  <CountryDishGallery
                    section={section}
                    reversed={idx % 2 === 1}
                    onViewRecipe={handleViewCountryDish}
                    onFilterInCatalog={handleFilterCountryInCatalog}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'recipes' && (
          <div className="space-y-12">
            <EditorialCulinaryStory
              countryCount={COUNTRY_SECTIONS.length}
              recipeCount={CURATED_RECIPES.length}
              onExploreCountries={() => navigateToCountries()}
              onOpenPlanner={() => {
                setActiveTab('planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenShopping={() => {
                setActiveTab('shopping');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <div ref={catalogRef} id="cookbook-catalog" className="space-y-7 animate-tab-fade scroll-mt-20">
            <CatalogScrollHeader
              recipeCount={CURATED_RECIPES.length}
              countryCount={COUNTRY_SECTIONS.length}
            />
            {/* Asymmetric Search & Category Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-5 shadow-[4px_4px_0_rgba(28,21,18,0.1)] space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78685B]"
                    />
                    <input
                      ref={searchInputRef}
                      id="recipe-search"
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search recipes, ingredients (e.g. avocado, pasta), or tags..."
                      className="w-full bg-[#FAF4E8] border-[1.5px] border-[#1C1512]/20 rounded-xl py-2.5 pl-10 pr-4 font-sans text-xs text-[#1C1512] placeholder-[#78685B] focus:bg-[#FFFDF9] focus:border-[#B82925] focus:ring-2 focus:ring-[#B82925]/15 focus:outline-hidden transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-4 overflow-x-auto pb-1 md:pb-0 font-sans text-xs border-b border-[#EFE7D8] md:border-b-0">
                    {['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`py-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                          selectedCategory === cat
                            ? 'border-[#B82925] text-[#1C1512] font-bold'
                            : 'border-transparent text-[#5C4F46] hover:text-[#1C1512] font-medium'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {uniqueTags.length > 0 && (
                  <div className="pt-3 border-t border-[#1C1512]/12 flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#78685B]">
                      Tags
                    </span>
                    {selectedTag && (
                      <button
                        type="button"
                        onClick={() => setSelectedTag('')}
                        className="font-sans text-[11px] font-bold text-[#B82925] hover:text-[#1C1512] transition cursor-pointer"
                      >
                        × Clear ({selectedTag})
                      </button>
                    )}
                    {uniqueTags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTag(t === selectedTag ? '' : t)}
                        className={`border-b py-0.5 font-sans text-[11px] transition cursor-pointer ${
                          selectedTag === t
                            ? 'border-[#B82925] text-[#B82925] font-bold'
                            : 'border-transparent text-[#4B4039] hover:text-[#B82925] font-medium'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Crimson Swiss Bistro Quick Summary Card */}
              <div className="lg:col-span-4 rounded-2xl border-[1.5px] border-[#1C1512] bg-[#B82925] topas-motif-bg text-[#FFFDF9] p-5 shadow-[4px_4px_0_#1C1512] flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFFDF9]/80 block">
                      Curated Collection
                    </span>
                    <p className="font-editorial text-2xl font-bold text-[#FFFDF9] mt-0.5">
                      {filteredRecipes.length} Recipes Available
                    </p>
                  </div>
                </div>
                <p className="font-sans text-xs text-[#FFFDF9]/88 leading-relaxed">
                  Tap any recipe to view ingredients, step-by-step instructions, or explore all {COUNTRY_SECTIONS.length} country galleries.
                </p>
                <button
                  type="button"
                  onClick={() => navigateToCountries()}
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#1C1512] hover:text-[#FFFDF9] border-[1.5px] border-[#1C1512] px-4 py-2 font-sans text-xs font-bold text-[#1C1512] transition cursor-pointer shadow-[2.5px_2.5px_0_#1C1512]"
                >
                  <Globe size={13} />
                  Explore Country Galleries
                </button>
              </div>
            </div>

            {filteredRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-16 rounded-2xl border-[1.5px] border-dashed border-[#1C1512]/30 bg-[#FFFDF9] text-center">
                <Utensils size={32} className="text-[#B82925]/60 mb-2" />
                <p className="font-editorial text-base font-bold text-[#1C1512]">
                  No Matching Recipes Found
                </p>
                <p className="font-sans text-xs text-[#5C4F46] mt-0.5">
                  Try adjusting your search keywords, category, or tag filters.
                </p>
              </div>
            ) : (
              <>
                <div
                  id="recipe-cards-grid"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filteredRecipes.slice(0, visibleCount).map((recipe, idx) => (
                    <motion.div
                      key={recipe._id}
                      initial={{ opacity: 0, y: 24, rotate: idx % 2 === 0 ? -0.9 : 0.9 }}
                      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.52,
                        delay: (idx % 3) * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="h-full"
                    >
                      <RecipeCard
                        recipe={recipe}
                        currency={currency}
                        exchangeRates={exchangeRates}
                        onSelect={setSelectedRecipe}
                      />
                    </motion.div>
                  ))}
                </div>
                {filteredRecipes.length > visibleCount && (
                  <div className="mt-10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 24)}
                      className="px-6 py-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#B82925] hover:text-[#FFFDF9] text-[#1C1512] font-bold font-sans text-xs flex items-center gap-2 transition cursor-pointer border-[1.5px] border-[#1C1512] shadow-[3px_3px_0_#1C1512]"
                    >
                      Show More Recipes ({filteredRecipes.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        )}

        {activeTab === 'planner' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="border-b border-[#1C1512]/18 pb-6 space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B82925]">
                7-Day Rhythm
              </p>
              <h2 className="font-editorial text-[clamp(2.5rem,5.5vw,4.35rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[0.98]">
                Weekly Meal{' '}
                <span className="italic font-semibold text-[#B82925]">Planner.</span>
              </h2>
            </div>
            <MealPlannerView
              recipes={CURATED_RECIPES}
              mealPlans={mealPlans}
              currency={currency}
              exchangeRates={exchangeRates}
              onUpdateMeal={handleUpdateMeal}
              onSelectRecipeDetails={setSelectedRecipe}
              onOpenShopping={() => {
                setActiveTab('shopping');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </motion.div>
        )}

        {activeTab === 'shopping' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="border-b border-[#1C1512]/18 pb-6 space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B82925]">
                Multi-Currency Basket
              </p>
              <h2 className="font-editorial text-[clamp(2.5rem,5.5vw,4.35rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[0.98]">
                Smart Pantry &amp;{' '}
                <span className="italic font-semibold text-[#B82925]">Groceries.</span>
              </h2>
            </div>
            <ShoppingListView
              recipes={CURATED_RECIPES}
              mealPlans={mealPlans}
              groceryRecords={groceryRecords}
              prices={groceryPrices}
              setPrices={setGroceryPrices}
              currency={currency}
              exchangeRates={exchangeRates}
              setCurrency={handleSetCurrency}
              onSaveGroceryItem={handleSaveGroceryItem}
              onDeleteCustomItem={handleDeleteCustomGroceryItem}
              onResetChecks={handleResetGroceryChecks}
            />
          </motion.div>
        )}

        {activeTab === 'nutricare' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="border-b border-[#1C1512]/18 pb-6 space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B82925]">
                Ingredient Intelligence
              </p>
              <h2 className="font-editorial text-[clamp(2.5rem,5.5vw,4.35rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[0.98]">
                NutriCare{' '}
                <span className="italic font-semibold text-[#B82925]">Insights.</span>
              </h2>
            </div>
            <NutriCareView
              savedScans={nutriScans}
              activeNutrition={activeNutrition}
              onSelectNutrition={setActiveNutrition}
              onSaveScan={handleSaveNutriScan}
              onClearHistory={handleClearNutriHistory}
              externalQuery={pendingNutriQuery}
              onClearExternalQuery={() => setPendingNutriQuery(null)}
            />
          </motion.div>
        )}
      </main>

      <footer className="border-t border-[#1C1512] bg-[#F1E6D2] mt-14 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pb-12">
          <MonumentalFooterBanner />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Brand Column */}
            <div className="md:col-span-12 lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/favicon.jpg"
                  alt="CookBook emblem"
                  width={52}
                  height={52}
                  className="h-13 w-13 rounded-xl object-cover bg-[#FFFDF9] p-0.5 shadow-[3px_3px_0_#1C1512] border-[1.5px] border-[#1C1512] transition-transform duration-300 hover:rotate-3 hover:scale-105"
                />
                <div>
                  <p className="font-editorial text-2xl font-extrabold tracking-tight text-[#1C1512] leading-none">
                    CookBook
                  </p>
                  <p className="font-mono text-[11px] font-bold text-[#B82925] mt-1">
                    Global Culinary Atlas &amp; Kitchen Studio
                  </p>
                </div>
              </div>

              <p className="font-sans text-xs sm:text-sm text-[#4B4039] leading-relaxed max-w-md">
                Explore authentic dishes across {COUNTRY_SECTIONS.length} culinary regions, organize weekly meal plans, estimate grocery budgets, and review nutrition profiles in one place.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigateToCountries()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] shadow-[3px_3px_0_#1C1512] px-4 py-2 font-sans text-xs font-bold text-[#FFFDF9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Globe size={13} />
                  Explore Country Galleries
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] hover:bg-[#1C1512] hover:text-[#FFFDF9] px-4 py-2 font-sans text-xs font-bold text-[#1C1512] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowUp size={13} />
                  Back to top
                </button>
              </div>
            </div>

            {/* Workspace Navigation */}
            <div className="md:col-span-5 lg:col-span-3 space-y-3.5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#78685B]">
                Workspace
              </h2>
              <ul className="space-y-2.5 font-sans text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('recipes');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer"
                  >
                    Recipe Book
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToCountries()}
                    className="text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer"
                  >
                    Country Galleries
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('nutricare');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer"
                  >
                    NutriCare Analyzer
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('shopping');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer"
                  >
                    Smart Grocery List
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('planner');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer"
                  >
                    Weekly Meal Planner
                  </button>
                </li>
              </ul>
            </div>

            {/* World Cuisines Quick Jump */}
            <div className="md:col-span-7 lg:col-span-4 space-y-3.5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#78685B]">
                World Cuisines
              </h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 font-sans text-xs">
                {COUNTRY_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => navigateToCountries(sec.id)}
                    className="flex items-center justify-between text-left text-[#1C1512] hover:text-[#B82925] font-semibold transition-colors cursor-pointer py-0.5"
                  >
                    <span className="truncate">{sec.country}</span>
                    <span className="font-mono tabular-nums text-[11px] text-[#78685B] ml-2">
                      {sec.dishes.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#1C1512]/16 flex flex-col sm:flex-row items-center justify-between gap-2 font-sans text-[11px] text-[#5C4F46]">
            <p>© 2026 CookBook. Curated for home kitchens.</p>
            <p className="font-mono tabular-nums text-[#78685B]">
              {COUNTRY_SECTIONS.length} Culinary Regions · {CURATED_RECIPES.length} Curated Dishes · Meal &amp; Grocery Studio
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-[#FAF4E8]/95 backdrop-blur-md border-t border-[#1C1512]/20 z-40 px-2 py-2.5 flex items-center justify-around shadow-lg">
        <button
          type="button"
          onClick={() => setActiveTab('recipes')}
          className={`flex flex-col items-center gap-1 p-1 ${
            activeTab === 'recipes' ? 'text-[#B82925] font-bold' : 'text-[#5C4F46]'
          }`}
        >
          <BookOpen size={18} />
          <span className="font-sans text-[9px] font-bold">Recipes</span>
        </button>
        <button
          type="button"
          onClick={() => navigateToCountries()}
          className={`flex flex-col items-center gap-1 p-1 ${
            activeTab === 'countries' ? 'text-[#B82925] font-bold' : 'text-[#5C4F46]'
          }`}
        >
          <Globe size={18} />
          <span className="font-sans text-[9px] font-bold">Countries</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('nutricare')}
          className={`flex flex-col items-center gap-1 p-1 ${
            activeTab === 'nutricare' ? 'text-[#B82925] font-bold' : 'text-[#5C4F46]'
          }`}
        >
          <Heart
            size={18}
            className={activeTab === 'nutricare' ? 'text-[#B82925] fill-[#B82925]' : 'text-[#5C4F46]'}
          />
          <span className="font-sans text-[9px] font-bold">NutriCare</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('shopping')}
          className={`flex flex-col items-center gap-1 p-1 ${
            activeTab === 'shopping' ? 'text-[#B82925] font-bold' : 'text-[#5C4F46]'
          }`}
        >
          <ShoppingBag size={18} />
          <span className="font-sans text-[9px] font-bold">Groceries</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('planner')}
          className={`flex flex-col items-center gap-1 p-1 ${
            activeTab === 'planner' ? 'text-[#B82925] font-bold' : 'text-[#5C4F46]'
          }`}
        >
          <Calendar size={18} />
          <span className="font-sans text-[9px] font-bold">Planner</span>
        </button>
      </div>

      {selectedRecipe && (
        <RecipeDetailsModal
          recipe={selectedRecipe}
          currency={currency}
          exchangeRates={exchangeRates}
          onClose={() => setSelectedRecipe(null)}
          onScanInNutriCare={handleScanFromRecipe}
        />
      )}
    </div>
    </MotionConfig>
  );
}
