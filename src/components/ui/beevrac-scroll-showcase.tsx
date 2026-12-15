import React, { useEffect, useId, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Calendar, Compass, ShoppingBag } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgressRibbon() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[3px] w-full bg-gradient-to-r from-[#B82925] via-[#D1342F] to-[#1C1512]"
    />
  );
}

export function CurvedScrollRibbon() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const leftSprigRef = useRef<HTMLDivElement | null>(null);
  const rightWheelRef = useRef<HTMLDivElement | null>(null);
  const pathId = `curve-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      if (textPathRef.current) {
        gsap.fromTo(
          textPathRef.current,
          { attr: { startOffset: '4%' } },
          {
            attr: { startOffset: '-28%' },
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.0,
            },
          }
        );
      }

      if (leftSprigRef.current) {
        gsap.fromTo(
          leftSprigRef.current,
          { rotation: -16, y: 18 },
          {
            rotation: 20,
            y: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.15,
            },
          }
        );
      }

      if (rightWheelRef.current) {
        gsap.fromTo(
          rightWheelRef.current,
          { rotation: 22, y: -16 },
          {
            rotation: -28,
            y: 20,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.15,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const ribbonPhrase =
    'Hand-picked world flavors  ✦  Zero guesswork  ✦  10 culinary regions  ✦  Smart grocery math  ✦  Real home cooking  ✦  ';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative overflow-hidden py-7 sm:py-10 border-b border-[#1C1512] bg-[#B82925] topas-motif-bg select-none"
    >
      {/* Floating hand-drawn botanical & spice accents */}
      <div
        ref={leftSprigRef}
        className="pointer-events-none hidden sm:block absolute left-6 top-2 w-14 h-14 text-[#FFFDF9]/40"
      >
        <svg viewBox="0 0 64 64" fill="none">
          <path
            d="M12 52C22 36 36 22 54 12"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M24 38C18 30 20 20 30 22C32 30 28 36 24 38Z"
            fill="currentColor"
            fillOpacity="0.38"
          />
          <path
            d="M36 27C36 18 46 14 52 20C48 28 40 29 36 27Z"
            fill="currentColor"
            fillOpacity="0.38"
          />
        </svg>
      </div>

      <div
        ref={rightWheelRef}
        className="pointer-events-none hidden sm:block absolute right-8 bottom-1 w-16 h-16 text-[#FFFDF9]/35"
      >
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="2.2" strokeDasharray="5 5" />
          <circle cx="32" cy="32" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M32 6V58M6 32H58" stroke="currentColor" strokeWidth="1.5" opacity="0.65" />
        </svg>
      </div>

      {/* Larger Curved SVG Text Path */}
      <svg
        viewBox="0 0 1440 164"
        className="w-[165%] sm:w-full max-w-none -ml-[20%] sm:ml-0 h-28 sm:h-40 overflow-visible"
      >
        <defs>
          <path
            id={pathId}
            d="M -140 94 C 210 20, 490 148, 760 82 C 1030 18, 1290 144, 1590 70"
          />
        </defs>
        <use
          href={`#${pathId}`}
          fill="none"
          stroke="rgba(255, 253, 249, 0.35)"
          strokeWidth="1.8"
          strokeDasharray="6 8"
        />
        <text
          fill="#FFFDF9"
          className="font-editorial text-[34px] sm:text-[42px] font-extrabold tracking-[-0.015em]"
          dy="-12"
        >
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0%">
            {ribbonPhrase}
            {ribbonPhrase}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function MonumentalScrollStatement() {
  const wrapRef = useRef<HTMLElement | null>(null);
  const line1Ref = useRef<HTMLSpanElement | null>(null);
  const line2Ref = useRef<HTMLSpanElement | null>(null);
  const line3Ref = useRef<HTMLSpanElement | null>(null);
  const deckRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const ctx = gsap.context(() => {
      const lines = [line1Ref.current, line2Ref.current, line3Ref.current].filter(Boolean);

      gsap.fromTo(
        lines,
        { opacity: 0, y: 56 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      if (line1Ref.current) {
        gsap.fromTo(
          line1Ref.current,
          { xPercent: -3.5 },
          {
            xPercent: 2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }

      if (line2Ref.current) {
        gsap.fromTo(
          line2Ref.current,
          { xPercent: 3.5 },
          {
            xPercent: -2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }

      if (deckRef.current) {
        gsap.fromTo(
          deckRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: deckRef.current,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={wrapRef}
      aria-label="Culinary Manifesto"
      className="relative overflow-hidden py-14 sm:py-20 lg:py-24 border-b border-[#1C1512]/15 topas-cream-grid"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 sm:space-y-4 text-center sm:text-left">
          <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#B82925]">
            01 · Curated World Table
          </p>

          <h2 className="font-editorial font-extrabold tracking-[-0.035em] text-[#1C1512] leading-[0.95] text-[clamp(2.85rem,7.6vw,6.5rem)] text-balance overflow-hidden py-2">
            <span ref={line1Ref} className="block will-change-transform">
              Bold world flavors,
            </span>
            <span
              ref={line2Ref}
              className="block italic font-semibold text-[#B82925] will-change-transform"
            >
              honest ingredients,
            </span>
            <span ref={line3Ref} className="block will-change-transform">
              plated at home.
            </span>
          </h2>

          <p
            ref={deckRef}
            className="pt-3 font-sans text-sm sm:text-lg text-[#4B4039] leading-relaxed max-w-2xl mx-auto sm:mx-0"
          >
            Scroll through authentic regional dishes, build a calm 7-day meal rhythm, and turn every recipe into real grocery math across seven currencies.
          </p>
        </div>
      </div>
    </section>
  );
}

interface EditorialCulinaryStoryProps {
  countryCount: number;
  recipeCount: number;
  onExploreCountries: () => void;
  onOpenPlanner: () => void;
  onOpenShopping: () => void;
}

export function EditorialCulinaryStory({
  countryCount,
  recipeCount,
  onExploreCountries,
  onOpenPlanner,
  onOpenShopping,
}: EditorialCulinaryStoryProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const leadRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = sectionRef.current;
    const cards = cardsRef.current;
    if (!section || !cards) return;

    const ctx = gsap.context(() => {
      if (leadRef.current) {
        gsap.fromTo(
          leadRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      const items = cards.querySelectorAll<HTMLElement>('[data-story-card]');
      items.forEach((card, idx) => {
        const startRotate = idx % 2 === 0 ? -1.8 : 1.8;
        gsap.fromTo(
          card,
          { opacity: 0, y: 48, scale: 0.96, rotation: startRotate },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const chapters = [
    {
      num: '01',
      kicker: 'Authentic Regional Atlas',
      title: `${countryCount} World Kitchens, ${recipeCount} Signature Dishes`,
      body: 'From crisp South Indian masala dosa and Krakow pierogi to Osaka takoyaki and French crème brûlée, every card is verified with exact ingredients and circular photography.',
      cta: 'Open Country Galleries',
      icon: Compass,
      accent: '#B82925',
      onClick: onExploreCountries,
    },
    {
      num: '02',
      kicker: 'Weekly Meal Rhythm',
      title: 'Plan 7 Days Without Decision Fatigue',
      body: 'Slot breakfasts, lunches, and dinners into an interactive weekly grid that automatically flows into your shopping estimator.',
      cta: 'Open Weekly Planner',
      icon: Calendar,
      accent: '#245940',
      onClick: onOpenPlanner,
    },
    {
      num: '03',
      kicker: 'Smart Pantry & NutriCare',
      title: 'Live Grocery Budgets & Nutrition Checks',
      body: 'Convert pantry estimates across 7 global currencies and inspect calorie, macro, and allergen breakdowns before you cook.',
      cta: 'Inspect Grocery List',
      icon: ShoppingBag,
      accent: '#B82925',
      onClick: onOpenShopping,
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="CookBook Culinary Workflow"
      className="pt-8 pb-4"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky Editorial Lead Column */}
        <div ref={leadRef} className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="inline-flex items-center gap-2">
            <span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#B82925] border-b-2 border-[#1C1512] pb-1.5">
              Kitchen Philosophy
            </span>
          </div>

          <h2 className="font-editorial text-[clamp(2.6rem,5.4vw,4.5rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[1.01] text-balance">
            Cook by region,{' '}
            <span className="italic font-semibold text-[#B82925] relative inline-block">
              plan with ease.
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                className="absolute -bottom-2 left-0 w-full h-3.5 text-[#B82925]/75"
                fill="none"
              >
                <path
                  d="M2 10 C 56 3, 148 3, 218 9"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="font-sans text-sm sm:text-base text-[#4B4039] leading-relaxed max-w-md">
            Designed like a dog-eared neighborhood recipe book: tactile cards, honest global dishes, and scroll-smooth planning from pantry prep to plating.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onExploreCountries}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B82925] hover:bg-[#1C1512] border-[1.5px] border-[#1C1512] shadow-[3.5px_3.5px_0_#1C1512] hover:shadow-[4.5px_4.5px_0_#B82925] px-5 py-3 font-sans text-xs sm:text-sm font-bold text-[#FFFDF9] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Browse Country Galleries
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={onOpenPlanner}
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#1C1512] bg-[#FFFDF9] hover:bg-[#1C1512] hover:text-[#FFFDF9] shadow-[3px_3px_0_rgba(28,21,18,0.16)] px-5 py-3 font-sans text-xs sm:text-sm font-bold text-[#1C1512] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Weekly Meal Plan
            </button>
          </div>
        </div>

        {/* Scroll-Animated Tactile Chapter Cards */}
        <div ref={cardsRef} className="lg:col-span-7 space-y-6">
          {chapters.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                data-story-card
                onClick={item.onClick}
                className="group relative rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[radial-gradient(75%_85%_at_100%_0%,#F7DFDA_0%,#FFFDF9_68%)] p-6 sm:p-8 shadow-[4px_4px_0_rgba(28,21,18,0.12)] hover:shadow-[6px_6px_0_#B82925] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex items-center gap-2.5 font-sans text-xs">
                      <span
                        className="font-mono tabular-nums font-bold text-sm sm:text-base"
                        style={{ color: item.accent }}
                      >
                        {item.num}.
                      </span>
                      <span className="font-mono font-bold uppercase tracking-[0.14em] text-[#5C4F46] text-[11px] sm:text-xs">
                        {item.kicker}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl sm:text-[2rem] font-bold tracking-tight text-[#1C1512] leading-[1.12] group-hover:text-[#B82925] transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-[#4B4039] leading-relaxed max-w-xl">
                      {item.body}
                    </p>
                  </div>

                  <div className="size-12 shrink-0 rounded-xl flex items-center justify-center border-[1.5px] border-[#1C1512] bg-[#FAF4E8] text-[#1C1512] group-hover:bg-[#B82925] group-hover:text-[#FFFDF9] transition-colors">
                    <Icon size={20} />
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#1C1512]/12 flex items-center justify-between font-sans text-xs sm:text-sm font-bold text-[#1C1512] group-hover:text-[#B82925] transition-colors">
                  <span>{item.cta}</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CatalogScrollHeader({
  recipeCount,
  countryCount,
}: {
  recipeCount: number;
  countryCount: number;
}) {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = headerRef.current;
    if (!wrap) return;

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, y: 40, skewY: 1.5 },
          {
            opacity: 1,
            y: 0,
            skewY: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (metaRef.current) {
        gsap.fromTo(
          metaRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={headerRef}
      className="pt-6 pb-2 border-t border-[#1C1512]/20 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
    >
      <div className="space-y-2">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#B82925]">
          02 · Full Recipe Index
        </p>
        <h2
          ref={titleRef}
          className="font-editorial text-[clamp(2.5rem,5.8vw,4.65rem)] font-extrabold tracking-[-0.03em] text-[#1C1512] leading-[0.98] text-balance"
        >
          Every recipe,{' '}
          <span className="italic font-semibold text-[#B82925]">ready to cook.</span>
        </h2>
      </div>

      <div
        ref={metaRef}
        className="font-sans text-xs sm:text-sm text-[#4B4039] flex items-center gap-2.5 lg:pb-2"
      >
        <span className="font-mono tabular-nums font-bold text-[#1C1512]">{recipeCount} Recipes</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums font-bold text-[#1C1512]">{countryCount} Regions</span>
        <span aria-hidden="true">·</span>
        <span>Filter by meal, tag, or ingredient</span>
      </div>
    </div>
  );
}

export function MonumentalFooterBanner() {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const banner = bannerRef.current;
    const headline = headlineRef.current;
    if (!banner || !headline) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headline,
        { opacity: 0, y: 44, xPercent: -2 },
        {
          opacity: 1,
          y: 0,
          xPercent: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: banner,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, bannerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={bannerRef} className="pb-10 mb-10 border-b border-[#1C1512]/18 overflow-hidden">
      <p
        ref={headlineRef}
        className="font-editorial font-extrabold tracking-[-0.035em] text-[#1C1512] leading-[0.94] text-[clamp(3rem,8.4vw,7.4rem)] text-balance"
      >
        Taste the{' '}
        <span className="italic font-semibold text-[#B82925]">World.</span>
      </p>
    </div>
  );
}
