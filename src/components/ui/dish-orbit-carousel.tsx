"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Search,
} from "lucide-react";
import { DishPlateMedia } from "../DishPlateMedia";

gsap.registerPlugin(ScrollTrigger);

export type Dish = {
  /** Optional linked recipe ID in CookBook catalog. */
  recipeId?: string;
  /** Optional anchor ID of the country section below hero. */
  countryId?: string;
  /** Region / country label (e.g. "India", "Italy"). */
  region: string;
  /** Thin italic first title line, e.g. "Saffron". */
  title: string;
  /** Bold upright second title line, e.g. "Butter Chicken". */
  subtitle: string;
  /** Circular food photography URL. */
  image: string;
  /** Optional culinary SVG plate variant fallback key. */
  svgVariant?: string;
  alt?: string;
  /** Small line above the title. Defaults to "#n Most famous dish". */
  eyebrow?: string;
  /** Label under the thumbnail. Defaults to region. */
  label?: string;
  rating: number;
  chef: string;
  kitchen?: string;
  description: string;
  likes: number;
  ingredients?: string[];
  accent: string;
};

export type DishOrbitCarouselProps = {
  introText?: string;
  dishes: Dish[];
  height?: string;
  stickyTop?: string;
  backdrop?: string;
  loop?: boolean;
  fontSrc?: string | null;
  onViewRecipe?: (dish: Dish, index: number) => void;
  onFilterRegion?: (dish: Dish, index: number) => void;
  onSearchClick?: () => void;
  onExploreCatalog?: () => void;
  onChange?: (index: number) => void;
  className?: string;
};

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0;
  return ((Math.round(i) % n) + n) % n;
}

export function stepDirection(from: number, to: number, n: number): 1 | -1 {
  if (n <= 0) return 1;
  const fwd = (((to - from) % n) + n) % n;
  return fwd <= n - fwd ? 1 : -1;
}

export function scrollSteps(n: number, loop: boolean): number {
  return Math.max(0, loop ? n : n - 1);
}

export function segmentFor(i: number, current: number, n: number, loop: boolean): number {
  return loop && i === 0 && current > n / 2 ? n : i;
}

export function stripStart(index: number, n: number, visible: number): number {
  if (n <= visible) return 0;
  return Math.max(0, Math.min(index - 1, n - visible));
}

export function fitSize(chars: number, max: number, width: number, em: number): number {
  return Math.min(max, width / (Math.max(1, chars) * em));
}

export function arcPath(
  a0: number,
  a1: number,
  cx: number,
  cy: number,
  r: number,
  w: number,
  steps = 48
): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
    const c = Math.cos(a);
    const s = Math.sin(a);
    outer.push((cx + c * (r + h)).toFixed(1) + " " + (cy + s * (r + h)).toFixed(1));
    inner.push((cx + c * (r - h)).toFixed(1) + " " + (cy + s * (r - h)).toFixed(1));
  }
  return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z";
}

export const ARC_REST = [
  [50, 98],
  [46, 124],
  [60, 126],
  [40, 100],
];

export function arcRest(index: number): number[] {
  return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length];
}

export const ARC_SWEEP = [38, 146];

const ORBIT_X = 299;
const ORBIT_Y = -450;
const ORBIT_R = 650;
const SCROLL_PER_DISH = 0.42;
const SWING = 46;
const ITEM = 110;
const VISIBLE = 5;

const CSS =
  ".dsh-trk{position:relative;width:100%}" +
  ".dsh-root{position:sticky;overflow:hidden;width:100%;background:#FAF4E8;color:#1C1512;" +
  "font-family:'Bricolage Grotesque',ui-sans-serif,system-ui,sans-serif;container-type:inline-size;-webkit-tap-highlight-color:transparent;border-bottom:1px solid #1C1512}" +
  ".dsh-root *{box-sizing:border-box}" +
  ".dsh-aura{position:absolute;inset:-10%;pointer-events:none;will-change:opacity}" +
  ".dsh-crimson-panel{position:absolute;left:0;top:0;bottom:0;width:35%;background:linear-gradient(170deg,#C52D28 0%,#B82925 58%,#9B1F1C 100%);border-right:1px solid rgba(28,21,18,0.22);pointer-events:none;z-index:1;overflow:hidden}" +
  ".dsh-crimson-stamp{position:absolute;left:36px;bottom:22px;z-index:2;font-family:'JetBrains Mono',monospace;font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,253,249,0.78);display:flex;align-items:center;gap:10px}" +
  ".dsh-crimson-stamp::before{content:'';width:24px;height:1px;background:rgba(255,253,249,0.55)}" +
  ".dsh-bd{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none}" +
  ".dsh-wash{position:absolute;inset:0;background:color-mix(in oklab,var(--color-background) 38%,transparent);pointer-events:none}" +
  ".dsh-dim{position:absolute;inset:0;background:var(--color-background);mix-blend-mode:multiply;opacity:.72;pointer-events:none}" +
  ".dsh-float-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}" +
  ".dsh-botanical{position:absolute;opacity:.34;will-change:transform}" +
  ".dsh-root:focus-visible{outline:2px solid #B82925;outline-offset:-4px}" +
  ".dsh-intro{position:absolute;top:24px;left:36px;max-width:min(310px,calc(35% - 54px));margin:0;z-index:4;" +
  "font-family:'Fraunces',Georgia,serif;font-variation-settings:'SOFT' 55,'WONK' 1;font-style:italic;font-weight:500;font-size:clamp(1.02rem,1.45vw,1.28rem);" +
  "line-height:1.34;letter-spacing:-.01em;color:#FFFDF9;text-wrap:balance;animation:dsh-rise .85s cubic-bezier(.22,1,.36,1) both}" +
  ".dsh-intro-kicker{display:block;font-family:'JetBrains Mono',monospace;font-style:normal;font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,253,249,0.78);margin-bottom:6px}" +
  ".dsh-canvas{position:absolute;left:50%;top:calc(50% + 22px);width:960px;height:520px;transform:translate(-50%,-50%) scale(var(--dsh-s,1));transform-origin:50% 50%;z-index:3}" +
  ".dsh-arc{position:absolute;left:0;top:0;width:960px;height:520px;overflow:visible;pointer-events:none}" +
  ".dsh-btn{appearance:none;border:0;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer}" +
  ".dsh-btn:focus-visible{outline:2px solid #B82925;outline-offset:3px;border-radius:8px}" +
  ".dsh-ico{width:20px;height:20px;stroke-width:1.8}" +
  ".dsh-top{position:absolute;right:32px;top:22px;display:flex;justify-content:flex-end;gap:10px;z-index:4}" +
  ".dsh-top .dsh-btn{height:36px;padding:0 14px;display:inline-flex;align-items:center;gap:7px;border-radius:10px;font-size:11.5px;font-weight:700;letter-spacing:.02em;" +
  "background:#FFFDF9;border:1.5px solid #1C1512;color:#1C1512;box-shadow:3px 3px 0 #1C1512;transition:background .2s ease,color .2s ease,transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease}" +
  ".dsh-top .dsh-btn:hover{background:#B82925;color:#FFFDF9;border-color:#1C1512;transform:translate(-1px,-1px);box-shadow:4px 4px 0 #1C1512}" +
  ".dsh-top .dsh-btn-icon{width:36px;padding:0;justify-content:center}" +
  ".dsh-pager{position:absolute;left:18px;top:146px;display:flex;flex-direction:column;align-items:center;gap:6px;z-index:3}" +
  ".dsh-dot{width:14px;height:9px;display:grid;place-items:center;transition:height .5s cubic-bezier(.22,1,.36,1)}" +
  ".dsh-dot i{display:block;width:4px;height:4px;border-radius:4px;background:#FFFDF9;opacity:.45;transition:height .5s cubic-bezier(.22,1,.36,1),opacity .35s,background .35s}" +
  ".dsh-dot[aria-current] i{height:22px;opacity:1;background:#FFFDF9;box-shadow:0 0 0 2px rgba(28,21,18,0.25)}" +
  ".dsh-dot[aria-current]{height:24px}" +
  ".dsh-plates{position:absolute;left:110px;top:72px;width:270px;height:270px;touch-action:pan-y;z-index:2;perspective:900px}" +
  ".dsh-orbit{position:absolute;inset:0;transform-origin:69% -217%;visibility:hidden;will-change:transform,opacity}" +
  ".dsh-plate-frame{width:100%;height:100%;border-radius:9999px;overflow:hidden;padding:8px;background:#FFFDF9;box-shadow:0 26px 52px -18px rgba(28,21,18,.42),0 0 0 2px #1C1512;transform:rotateX(calc(var(--dsh-py,0) * -8deg)) rotateY(calc(var(--dsh-px,0) * 8deg)) translate3d(calc(var(--dsh-px,0) * 10px),calc(var(--dsh-py,0) * 8px),0);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .45s cubic-bezier(.22,1,.36,1)}" +
  ".dsh-plates:hover .dsh-plate-frame{box-shadow:0 34px 64px -18px rgba(28,21,18,.5),0 0 0 2.5px #B82925}" +
  ".dsh-cursor-glow{position:absolute;inset:0;pointer-events:none;z-index:1;opacity:var(--dsh-glow,0);transition:opacity .4s ease;background:radial-gradient(420px circle at var(--dsh-gx,55%) var(--dsh-gy,50%),color-mix(in oklab,var(--dsh-accent) 24%,transparent) 0%,transparent 72%)}" +
  ".dsh-plate-img{width:100%;height:100%;border-radius:9999px;object-fit:cover;display:block;user-select:none}" +
  ".dsh-layers{position:absolute;left:54px;top:36px;width:360px;height:330px;pointer-events:none;z-index:4}" +
  ".dsh-layer{position:absolute;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;background:#FFFDF9;border:1.5px solid #1C1512;box-shadow:2.5px 2.5px 0 #1C1512;font-size:11px;font-weight:700;color:#1C1512;max-width:158px;white-space:nowrap;opacity:0;transition:transform .24s ease-out}" +
  ".dsh-layer b{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;color:#B82925;flex:none}" +
  ".dsh-layer span{overflow:hidden;text-overflow:ellipsis}" +
  ".dsh-layer-0{left:-8px;top:6px;transform:translate3d(calc(var(--dsh-px,0) * -14px),calc(var(--dsh-py,0) * -10px),0)}" +
  ".dsh-layer-1{left:-16px;bottom:14px;transform:translate3d(calc(var(--dsh-px,0) * 16px),calc(var(--dsh-py,0) * -8px),0)}" +
  ".dsh-layer-2{right:20px;top:-8px;transform:translate3d(calc(var(--dsh-px,0) * 12px),calc(var(--dsh-py,0) * 12px),0)}" +
  "@keyframes dsh-bob{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}50%{transform:translate3d(0,-10px,0) rotate(3.5deg)}}" +
  "@keyframes dsh-rise{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:translate3d(0,0,0)}}" +
  ".dsh-botanical>svg{animation:dsh-bob 8s ease-in-out infinite}" +
  ".dsh-head,.dsh-acts,.dsh-strip{animation:dsh-rise .78s cubic-bezier(.22,1,.36,1) both}" +
  ".dsh-acts{animation-delay:.1s}.dsh-strip{animation-delay:.18s}" +
  ".dsh-head{position:absolute;left:420px;top:58px;width:498px;height:232px;z-index:2}" +
  ".dsh-hd{position:absolute;inset:0;visibility:hidden;will-change:transform,opacity}" +
  ".dsh-eye{display:inline-flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#B82925;margin:0 0 10px 2px}" +
  ".dsh-t1,.dsh-t2{display:block;white-space:nowrap;font-family:'Fraunces',Georgia,serif;font-variation-settings:'SOFT' 55,'WONK' 1;margin:0;overflow-wrap:anywhere}" +
  ".dsh-t1{font-style:italic;font-weight:400;line-height:1.02;letter-spacing:-.015em;color:#5C4F46}" +
  ".dsh-t2{font-style:normal;font-weight:800;line-height:.98;letter-spacing:-.03em;margin-top:3px;color:#1C1512}" +
  ".dsh-desc{font-size:14.5px;line-height:1.55;color:#4B4039;margin:14px 0 0;max-width:460px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}" +
  ".dsh-acts{position:absolute;left:420px;top:300px;display:flex;gap:14px;font-size:13px;font-weight:700;z-index:2}" +
  ".dsh-acts .dsh-btn-prim{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 20px;border-radius:10px;background:#B82925;color:#FFFDF9;border:1.5px solid #1C1512;box-shadow:3.5px 3.5px 0 #1C1512;transition:transform .22s cubic-bezier(.22,1,.36,1),background .2s,box-shadow .22s}" +
  ".dsh-acts .dsh-btn-prim:hover{background:#1C1512;color:#FFFDF9;transform:translate(-1px,-1px);box-shadow:5px 5px 0 #B82925}" +
  ".dsh-acts .dsh-btn-sec{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 18px;border-radius:10px;background:#FFFDF9;border:1.5px solid #1C1512;color:#1C1512;box-shadow:3.5px 3.5px 0 rgba(28,21,18,0.16);transition:background .2s,color .2s,transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s}" +
  ".dsh-acts .dsh-btn-sec:hover{background:#1C1512;color:#FFFDF9;transform:translate(-1px,-1px);box-shadow:4.5px 4.5px 0 #B82925}" +
  ".dsh-strip{position:absolute;left:165px;top:378px;width:630px;height:122px;display:flex;align-items:center;z-index:2}" +
  ".dsh-arrow{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:none;background:#FFFDF9;border:1.5px solid #1C1512;color:#1C1512;box-shadow:2.5px 2.5px 0 #1C1512;transition:background .2s,color .2s,transform .2s cubic-bezier(.22,1,.36,1)}" +
  ".dsh-arrow:hover{background:#B82925;color:#FFFDF9;transform:translate(-1px,-1px)}" +
  ".dsh-win{position:relative;width:" + ITEM * VISIBLE + "px;height:122px;overflow:hidden;flex:none;margin:0 6px;" +
  "-webkit-mask-image:linear-gradient(90deg,#000 90%,transparent);mask-image:linear-gradient(90deg,#000 90%,transparent)}" +
  ".dsh-track{position:absolute;left:0;top:0;display:flex;transition:transform .78s cubic-bezier(.22,1,.36,1)}" +
  ".dsh-th{width:" + ITEM + "px;height:122px;display:flex;justify-content:center;padding-top:4px}" +
  ".dsh-th .dsh-btn{width:92px;height:112px;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:7px 4px 0;border:1.5px solid transparent;transition:background .35s ease,border-color .35s ease,box-shadow .35s ease,transform .3s cubic-bezier(.22,1,.36,1)}" +
  ".dsh-th .dsh-btn:hover{transform:translateY(-2px)}" +
  ".dsh-th .dsh-btn[aria-current]{background:#FFFDF9;border-color:#1C1512;box-shadow:3px 3px 0 #B82925}" +
  ".dsh-th-frame{width:64px;height:64px;border-radius:9999px;overflow:hidden;padding:3px;background:#FFFDF9;box-shadow:0 8px 18px -8px rgba(28,21,18,.28),0 0 0 1.5px rgba(28,21,18,.15);transition:transform .55s cubic-bezier(.22,1,.36,1),box-shadow .45s ease}" +
  ".dsh-th-img{width:100%;height:100%;border-radius:9999px;object-fit:cover;display:block}" +
  ".dsh-th .dsh-btn[aria-current] .dsh-th-frame{transform:scale(1.06);box-shadow:0 10px 20px -10px rgba(184,41,37,.4),0 0 0 2px #B82925}" +
  ".dsh-th span{font-size:10.5px;line-height:1.2;text-align:center;font-weight:700;color:#1C1512;max-width:84px;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
  ".dsh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@container (max-width:639px){" +
  ".dsh-root{height:auto !important;min-height:calc(100svh - 64px)}" +
  ".dsh-crimson-panel{width:100%;height:260px;bottom:auto;border-right:0;border-bottom:1.5px solid #1C1512}" +
  ".dsh-crimson-stamp{display:none}" +
  ".dsh-intro{position:relative;left:auto;top:auto;max-width:100%;padding:16px 20px 4px;text-align:center;font-size:clamp(0.95rem,3.8vw,1.08rem)}" +
  ".dsh-top{position:relative;left:auto;right:auto;top:auto;width:100%;padding:8px 16px 0;justify-content:center;flex-wrap:wrap}" +
  ".dsh-canvas{position:relative;left:auto;top:auto;width:100%;height:auto;transform:none;display:flex;flex-direction:column;align-items:center;padding:8px 16px 24px}" +
  ".dsh-arc,.dsh-layers{display:none}" +
  ".dsh-pager{left:12px;top:92px}" +
  ".dsh-plates{position:relative;left:auto;top:auto;width:min(58vw,28svh);height:min(58vw,28svh);margin-top:8px}" +
  ".dsh-head{position:relative;left:auto;top:auto;width:100%;height:auto;min-height:154px;margin-top:14px;display:grid}" +
  ".dsh-hd{position:relative;grid-area:1/1;inset:auto;text-align:center;display:flex;flex-direction:column;align-items:center;padding:0 6px}" +
  ".dsh-t1,.dsh-t2{white-space:normal;text-wrap:balance;max-width:100%}" +
  ".dsh-t1{font-size:clamp(1.65rem,7.2vw,2.6rem) !important}" +
  ".dsh-t2{font-size:clamp(2.1rem,9.2vw,3.3rem) !important}" +
  ".dsh-desc{margin-left:auto;margin-right:auto;text-align:center;font-size:clamp(0.8rem,3.2vw,0.9rem);max-width:34ch}" +
  ".dsh-acts{position:relative;left:auto;top:auto;margin-top:14px;flex-wrap:wrap;justify-content:center;padding:0 6px}" +
  ".dsh-strip{display:none}" +
  "}" +
  "@media (prefers-reduced-motion:reduce){.dsh-track,.dsh-dot,.dsh-dot i,.dsh-th .dsh-btn,.dsh-th-frame,.dsh-plate-frame,.dsh-top .dsh-btn,.dsh-acts .dsh-btn-prim,.dsh-acts .dsh-btn-sec{transition:none}.dsh-botanical>svg,.dsh-head,.dsh-acts,.dsh-strip,.dsh-intro{animation:none}}";

export function DishOrbitCarousel({
  introText,
  dishes,
  height = "calc(100svh - 64px)",
  stickyTop = "64px",
  backdrop,
  loop = false,
  fontSrc = null,
  onViewRecipe,
  onFilterRegion,
  onSearchClick,
  onExploreCatalog,
  onChange,
  className,
}: DishOrbitCarouselProps) {
  const n = dishes.length;
  const [index, setIndex] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const segRef = useRef(0);
  const indexRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const orbits = useRef<(HTMLDivElement | null)[]>([]);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGPathElement | null>(null);
  const floatLeftRef = useRef<HTMLDivElement | null>(null);
  const floatRightRef = useRef<HTMLDivElement | null>(null);
  const layersRef = useRef<HTMLDivElement | null>(null);
  const arc = useRef({ a0: 0, a1: 0 });
  const shown = useRef(-1);
  const dirRef = useRef<1 | -1>(1);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedRef = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const topReserve = introText ? 76 : 24;
      el.style.setProperty("--dsh-s", String(Math.min(w / 960, Math.max(320, h - topReserve) / 520, 1.3)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [introText]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => (reducedRef.current = mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    const from = shown.current;
    const to = index;
    const parts = (i: number) => {
      const head = heads.current[i];
      return {
        orbit: orbits.current[i],
        head,
        eye: head && head.querySelector(".dsh-eye"),
        t1: head && head.querySelector(".dsh-t1"),
        t2: head && head.querySelector(".dsh-t2"),
        desc: head && head.querySelector(".dsh-desc"),
      };
    };
    const drawArc = () =>
      arcRef.current?.setAttribute(
        "d",
        arcPath(arc.current.a0, arc.current.a1, ORBIT_X, ORBIT_Y, ORBIT_R, 118)
      );
    const rest = arcRest(to);
    const tint = dishes[to] ? dishes[to].accent : "#a7d7b8";

    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }

    const b = parts(to);
    if (from === -1 || from === to || reducedRef.current) {
      for (let i = 0; i < n; i++) {
        if (i !== to) {
          const p = parts(i);
          gsap.set([p.orbit, p.head], { autoAlpha: 0 });
        }
      }
      gsap.set([b.orbit, b.head], { autoAlpha: 1, rotation: 0, scale: 1, y: 0 });
      gsap.set([b.eye, b.t1, b.t2, b.desc].filter(Boolean), { autoAlpha: 1, y: 0 });
      arc.current.a0 = rest[0];
      arc.current.a1 = rest[1];
      drawArc();
      if (arcRef.current) gsap.set(arcRef.current, { fill: tint });
      if (rootRef.current) rootRef.current.style.setProperty("--dsh-accent", tint);
      if (layersRef.current) {
        gsap.set(layersRef.current.querySelectorAll(".dsh-layer"), { autoAlpha: 1, y: 0, scale: 1 });
      }
      shown.current = to;
      return;
    }

    // Ensure any other non-active slides that were mid-flight settle invisibly
    for (let i = 0; i < n; i++) {
      if (i !== from && i !== to) {
        const p = parts(i);
        gsap.set([p.orbit, p.head], { autoAlpha: 0, rotation: 0, scale: 1, y: 0 });
      }
    }

    const a = parts(from);
    const d = dirRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null;
      },
    });
    tlRef.current = tl;

    if (rootRef.current) {
      tl.to(rootRef.current, { "--dsh-accent": tint, duration: 1.0, ease: "power2.out" }, 0);
    }

    if (a.orbit) {
      tl.to(
        a.orbit,
        { rotation: SWING * 0.85 * d, scale: 0.92, autoAlpha: 0, duration: 0.64, ease: "power3.inOut" },
        0
      );
    }
    if (b.orbit) {
      tl.fromTo(
        b.orbit,
        { autoAlpha: 0, rotation: -SWING * 0.72 * d, scale: 0.9 },
        { autoAlpha: 1, rotation: 0, scale: 1, duration: 0.96, ease: "expo.out" },
        0.14
      );
    }

    if (a.head) {
      tl.to(a.head, { autoAlpha: 0, y: -10, duration: 0.34, ease: "power2.inOut" }, 0);
    }
    if (b.head) {
      tl.set(b.head, { autoAlpha: 1, y: 0 }, 0.24);
    }
    if (b.eye) {
      tl.fromTo(b.eye, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.56, ease: "power3.out" }, 0.28);
    }
    if (b.t1) {
      tl.fromTo(b.t1, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.68, ease: "power3.out" }, 0.33);
    }
    if (b.t2) {
      tl.fromTo(b.t2, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.72, ease: "power3.out" }, 0.38);
    }
    if (b.desc) {
      tl.fromTo(b.desc, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.64, ease: "power3.out" }, 0.44);
    }

    tl.to(arc.current, { a0: ARC_SWEEP[0], a1: ARC_SWEEP[1], duration: 0.52, ease: "power2.inOut", onUpdate: drawArc }, 0)
      .to(arc.current, { a0: rest[0], a1: rest[1], duration: 0.88, ease: "power3.out", onUpdate: drawArc }, 0.48);
    if (arcRef.current) {
      tl.to(arcRef.current, { fill: tint, duration: 1.0, ease: "power2.out" }, 0.08);
    }
    if (layersRef.current) {
      const layerEls = layersRef.current.querySelectorAll(".dsh-layer");
      tl.fromTo(
        layerEls,
        { autoAlpha: 0, y: 14, scale: 0.92 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.48, stagger: 0.09, ease: "back.out(1.4)" },
        0.26
      );
    }
    shown.current = to;
  }, [index, n, dishes]);

  useEffect(() => () => {
    tlRef.current?.kill();
  }, []);

  const select = (next: number, dir: 1 | -1) => {
    if (next === indexRef.current) return;
    dirRef.current = dir;
    indexRef.current = next;
    setIndex(next);
    onChangeRef.current?.(next);
  };

  const steps = scrollSteps(n, loop);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || steps < 1) return;

    const leftY = floatLeftRef.current
      ? gsap.quickTo(floatLeftRef.current, "y", { duration: 0.75, ease: "power3.out" })
      : null;
    const leftRot = floatLeftRef.current
      ? gsap.quickTo(floatLeftRef.current, "rotation", { duration: 0.85, ease: "power3.out" })
      : null;
    const rightY = floatRightRef.current
      ? gsap.quickTo(floatRightRef.current, "y", { duration: 0.75, ease: "power3.out" })
      : null;
    const rightRot = floatRightRef.current
      ? gsap.quickTo(floatRightRef.current, "rotation", { duration: 0.85, ease: "power3.out" })
      : null;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      snap: {
        snapTo: 1 / steps,
        duration: { min: 0.35, max: 0.8 },
        delay: 0.16,
        ease: "power3.out",
      },
      onUpdate: (self) => {
        if (!reducedRef.current) {
          const shift = (self.progress - 0.5) * 64;
          leftY?.(-shift);
          leftRot?.(self.progress * 18);
          rightY?.(shift * 0.85);
          rightRot?.(-self.progress * 16);
        }
        if (loop && self.progress >= 1 && self.direction > 0) {
          segRef.current = 0;
          self.scroll(self.start + 1);
          select(0, 1);
          return;
        }
        const seg = Math.round(self.progress * steps);
        if (seg === segRef.current) return;
        const dir = seg > segRef.current ? 1 : -1;
        segRef.current = seg;
        select(wrapIndex(seg, n), dir);
      },
    });

    let raf = 0;
    const onWheel = (e: WheelEvent) => {
      const y = trigger.scroll();
      if (!loop || e.deltaY >= 0 || y < trigger.start - 1 || y > trigger.start + 1) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        segRef.current = n - 1;
        trigger.scroll(trigger.start + ((trigger.end - trigger.start) * (n - 1)) / steps);
        select(n - 1, -1);
      });
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    stRef.current = trigger;
    ScrollTrigger.refresh();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      trigger.kill();
      stRef.current = null;
    };
  }, [steps, loop, n]);

  const go = (to: number, dir?: 1 | -1) => {
    if (n < 2) return;
    const next = wrapIndex(to, n);
    if (next === index) return;
    const st = stRef.current;
    const y = st ? st.scroll() : 0;
    if (st && y >= st.start - 1 && y <= st.end + 1) {
      const seg = segmentFor(next, segRef.current, n, loop);
      segRef.current = seg;
      st.scroll(st.start + ((st.end - st.start) * seg) / steps);
    }
    select(next, dir ?? stepDirection(index, next, n));
  };
  const step = (d: 1 | -1) => go(index + d, d);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };
  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const start = stripStart(index, n, VISIBLE);
  const dish = dishes[index];
  const initialAccent = dishes[0]?.accent ?? "#a7d7b8";

  return (
    <div
      ref={trackRef}
      className={"dsh-trk" + (className ? " " + className : "")}
      style={{ height: `calc(${height} * ${1 + steps * SCROLL_PER_DISH})` }}
    >
      <div
        ref={rootRef}
        className="dsh-root"
        style={{ height, top: stickyTop, "--dsh-accent": initialAccent } as React.CSSProperties}
        role="region"
        aria-roledescription="carousel"
        aria-label="World Cuisines Parallax Showcase"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseMove={(e) => {
          if (reducedRef.current) return;
          const el = rootRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          el.style.setProperty("--dsh-px", nx.toFixed(3));
          el.style.setProperty("--dsh-py", ny.toFixed(3));
          el.style.setProperty("--dsh-gx", `${(((nx + 1) / 2) * 100).toFixed(1)}%`);
          el.style.setProperty("--dsh-gy", `${(((ny + 1) / 2) * 100).toFixed(1)}%`);
          el.style.setProperty("--dsh-glow", "1");
        }}
        onMouseLeave={() => {
          const el = rootRef.current;
          if (!el) return;
          el.style.setProperty("--dsh-px", "0");
          el.style.setProperty("--dsh-py", "0");
          el.style.setProperty("--dsh-glow", "0");
        }}
      >
        <style>
          {(fontSrc
            ? `@font-face{font-family:'Fraunces';src:url(${fontSrc}) format('woff2');font-weight:400 800;font-display:swap}`
            : "") + CSS}
        </style>

        <div
          className="dsh-aura paper-grain topas-cream-grid"
          style={{
            backgroundColor: "#FAF4E8",
            backgroundImage:
              "radial-gradient(58% 62% at 88% 78%, color-mix(in oklab, var(--dsh-accent) 26%, #F4DFCC) 0%, transparent 72%), linear-gradient(to right, rgba(28, 21, 18, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(28, 21, 18, 0.045) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
          }}
        />

        <div className="dsh-cursor-glow" aria-hidden="true" />

        {/* Bar-Topas Inspired Vermilion-Crimson Swiss Poster Band */}
        <div className="dsh-crimson-panel topas-motif-bg" aria-hidden="true">
          <div className="dsh-crimson-stamp">
            No. {String(index + 1).padStart(2, "0")} — {String(n).padStart(2, "0")} · Global Table
          </div>
        </div>

        {backdrop ? <img className="dsh-bd" src={backdrop} alt="" width={1200} height={900} /> : null}
        {backdrop ? <div className="dsh-dim" /> : null}
        {backdrop ? <div className="dsh-wash" /> : null}

        <div className="dsh-float-layer" aria-hidden="true">
          <div ref={floatLeftRef} className="dsh-botanical" style={{ left: "3%", top: "12%", width: 92, height: 92 }}>
            <svg viewBox="0 0 120 120" fill="none">
              <path
                d="M16 96C16 42 54 14 106 16C104 68 74 104 16 96Z"
                fill="rgba(255, 253, 249, 0.28)"
              />
              <path d="M20 92C44 68 72 44 102 20" stroke="rgba(255, 253, 249, 0.65)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div ref={floatRightRef} className="dsh-botanical" style={{ right: "4%", bottom: "10%", width: 108, height: 108 }}>
            <svg viewBox="0 0 120 120" fill="none">
              <circle cx="58" cy="60" r="38" fill="rgba(184, 41, 37, 0.14)" />
              <circle cx="58" cy="60" r="30" fill="none" stroke="#B82925" strokeWidth="2" strokeDasharray="6 8" />
              <path d="M58 26V94M24 60H92" stroke="#B82925" strokeWidth="1.8" opacity="0.5" />
            </svg>
          </div>
        </div>

        {introText && (
          <p className="dsh-intro">
            <span className="dsh-intro-kicker">CookBook · Atelier Culinaire</span>
            {introText}
          </p>
        )}

        <div className="dsh-top">
          {onSearchClick && (
            <button
              type="button"
              className="dsh-btn dsh-btn-icon"
              aria-label="Search recipes"
              title="Jump to recipe search"
              onClick={onSearchClick}
            >
              <Search className="dsh-ico" size={16} />
            </button>
          )}
          {onExploreCatalog && (
            <button
              type="button"
              className="dsh-btn"
              onClick={onExploreCatalog}
            >
              Country Galleries
              <ArrowDown size={14} />
            </button>
          )}
        </div>

        <div className="dsh-canvas">
          <svg className="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
            <path ref={arcRef} style={{ opacity: 0.36 }} />
          </svg>

          <div className="dsh-pager" role="tablist" aria-label="Choose a country dish">
            {dishes.map((d, i) => (
              <button
                key={d.region + i}
                type="button"
                role="tab"
                className="dsh-btn dsh-dot"
                aria-selected={i === index}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${d.region}: ${d.title} ${d.subtitle}`}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
          </div>

          <div
            className="dsh-plates"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            {dishes.map((d, i) => (
              <div
                key={d.region + i}
                ref={(el) => {
                  orbits.current[i] = el;
                }}
                className="dsh-orbit"
                aria-hidden={i !== index}
              >
                <div className="dsh-plate-frame">
                  <DishPlateMedia
                    image={d.image}
                    svgVariant={d.svgVariant}
                    alt={d.alt ?? `${d.title} ${d.subtitle}`}
                    className="dsh-plate-img"
                    loading="eager"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Step-by-step Ingredient Anatomy Tags inspired by bar-topas.ch */}
          {dish?.ingredients && dish.ingredients.length > 0 && (
            <div ref={layersRef} className="dsh-layers" aria-hidden="true">
              {dish.ingredients.slice(0, 3).map((ing, idx) => (
                <div key={`${dish.region}-${idx}-${ing}`} className={`dsh-layer dsh-layer-${idx}`}>
                  <b>0{idx + 1}</b>
                  <span>{ing}</span>
                </div>
              ))}
            </div>
          )}

          <div className="dsh-head" aria-live="polite">
            {dishes.map((d, i) => (
              <div
                key={d.region + i}
                ref={(el) => {
                  heads.current[i] = el;
                }}
                className="dsh-hd"
                aria-hidden={i !== index}
              >
                <p className="dsh-eye">
                  {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {d.eyebrow ?? `${d.region} · Most Famous Dish`}
                </p>
                <h2 style={{ margin: 0, font: "inherit" }}>
                  <span className="dsh-t1" style={{ fontSize: fitSize(d.title.length, 56, 488, 0.49) + "px" }}>
                    {d.title}
                  </span>
                  <span className="dsh-t2" style={{ fontSize: fitSize(d.subtitle.length, 72, 488, 0.52) + "px" }}>
                    {d.subtitle}
                  </span>
                </h2>
                <p className="dsh-desc">{d.description}</p>
              </div>
            ))}
          </div>

          <div className="dsh-acts">
            <button
              type="button"
              className="dsh-btn dsh-btn-prim"
              onClick={() => dish && onViewRecipe?.(dish, index)}
            >
              <BookOpen size={15} />
              View Recipe
            </button>
            <button
              type="button"
              className="dsh-btn dsh-btn-sec"
              onClick={() => dish && onFilterRegion?.(dish, index)}
            >
              <Compass size={15} />
              Explore {dish?.region}
            </button>
          </div>

          <div className="dsh-strip">
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Previous dish"
              onClick={() => step(-1)}
            >
              <ChevronLeft size={16} />
            </button>
            <div className="dsh-win">
              <div className="dsh-track" style={{ transform: `translateX(${-start * ITEM}px)` }}>
                {dishes.map((d, i) => (
                  <div key={d.region + i} className="dsh-th">
                    <button
                      type="button"
                      className="dsh-btn"
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => go(i)}
                    >
                      <div className="dsh-th-frame">
                        <DishPlateMedia
                          image={d.image}
                          svgVariant={d.svgVariant}
                          alt={d.label ?? d.region}
                          className="dsh-th-img"
                          loading="lazy"
                        />
                      </div>
                      <span>{d.label ?? d.region}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Next dish"
              onClick={() => step(1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <p className="dsh-sr" aria-live="polite">
          {dish ? `Dish ${index + 1} of ${n}: ${dish.region} — ${dish.title} ${dish.subtitle}` : ""}
        </p>
      </div>
    </div>
  );
}

export default DishOrbitCarousel;
