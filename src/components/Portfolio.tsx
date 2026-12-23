import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import {
  Menu,
  X,
  Github,
  Linkedin,
  Mail,
  Youtube,
  ArrowUpRight,
  ArrowDown,
  ExternalLink,
  Download,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Check,
  Minimize2,
  Maximize2,
  Sparkles,
  LockKeyhole,
  GraduationCap,
  Rocket,
  Award,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { GithubActivity } from "@/components/GithubActivity";
import {
  SITE,
  ABOUT,
  SERVICES,
  STATS,
  WORK,
  PROJECTS,
  ACHIEVEMENTS,
  ACHIEVEMENT_BENTO,
  CERTIFICATIONS,
  EDUCATION,
  FOOTER,
  RESUME_PATH,
  BROWN_AI_PROVIDERS,
  techLogo,
  type AchievementBentoImage,
  type Project,
} from "@/data/portfolio";
import {
  SparkleStar,
  BurstDoodle,
} from "./Stickers";

const ORANGE = "#FF5A1F";
const DARK_ORANGE = "#C2410C";
const DARK_ORANGE_GRADIENT = "linear-gradient(150deg, #C2410C 0%, #9A3412 100%)";
const BG = "#0D0D0D";
const BG_ELEV = "#111111";
const MUTED = "#A0A0A0";

const SHELL = "w-full px-5 sm:px-8 lg:px-12 xl:px-16";
const SECTION_Y = "py-24 sm:py-28 md:py-[7.5rem]";
const easeOut = [0.22, 1, 0.36, 1] as const;

const NAV = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Expertise" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "work", label: "Projects" },
  { id: "achievements", label: "Achievements" },
] as const;

function NameSpotlight({ name }: { name: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [hover, setHover] = useState(false);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--spotlight-x", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--spotlight-y", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const typeClass =
    "font-name-banner w-full text-center font-black leading-none tracking-tight text-[7.5vw] sm:text-[8.5vw] md:text-[9.5vw] whitespace-nowrap";

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="hidden md:block relative w-full overflow-hidden select-none py-6 sm:py-8 md:py-10"
      onMouseMove={reduceMotion ? undefined : onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className="pointer-events-none absolute h-[65%] w-[36%] max-w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-300"
        style={{
          left: "var(--spotlight-x, 50%)",
          top: "var(--spotlight-y, 50%)",
          opacity: hover && !reduceMotion ? 0.38 : 0.1,
          background: "radial-gradient(circle, #C45A28 0%, rgba(139,58,24,0.2) 42%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto flex w-full items-center justify-center px-1">
        <div className="relative isolate w-full">
          <p
            className={`${typeClass} relative z-10 text-transparent`}
            style={{
              WebkitTextStroke: "1.25px rgba(255, 255, 255, 0.28)",
              paintOrder: "stroke fill",
            }}
          >
            {name}
          </p>

          <p
            className={`${typeClass} pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-transparent transition-opacity duration-200`}
            style={{
              WebkitTextStroke: "0px transparent",
              backgroundImage:
                hover || reduceMotion
                  ? `radial-gradient(circle clamp(6rem, 16vw, 13rem) at var(--spotlight-x, 50%) var(--spotlight-y, 50%), #D4652E 0%, #A84820 34%, transparent 68%)`
                  : "radial-gradient(circle 4.5rem at 50% 50%, rgba(168,72,32,0.28) 0%, transparent 70%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              opacity: hover || reduceMotion ? 1 : 0.4,
            }}
          >
            {name}
          </p>
        </div>
      </div>
    </div>
  );
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function HighlightCopy({
  text,
  className,
  style,
}: {
  text: string;
  className?: string;
  style?: CSSProperties;
}) {
  const parts = text.split(/(\[\[.+?\]\])/g);
  return (
    <p className={className} style={style}>
      {parts.map((part, i) => {
        const m = part.match(/^\[\[(.+?)\]\]$/);
        if (m) {
          return (
            <span key={i} className="font-semibold text-white" style={{ color: ORANGE }}>
              {m[1]}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

function TypeTitle({
  text,
  className,
  as: Tag = "h2",
  nowrap = false,
}: {
  text: string;
  className?: string;
  as?: "h2" | "h3" | "p";
  nowrap?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: false, amount: 0.4 });
  const [count, setCount] = useState(reduceMotion ? text.length : 0);
  const wrapClass = nowrap ? "whitespace-nowrap" : "whitespace-pre-wrap";

  useEffect(() => {
    if (reduceMotion) {
      setCount(text.length);
      return;
    }
    if (!inView) {
      setCount(0);
      return;
    }
    if (count >= text.length) return;
    const t = window.setTimeout(() => setCount((c) => c + 1), 18);
    return () => window.clearTimeout(t);
  }, [inView, count, text, reduceMotion]);

  return (
    <Tag
      ref={ref as never}
      className={`${className ?? ""} cursor-default select-none ${nowrap ? "whitespace-nowrap" : ""}`}
      aria-label={text}
    >
      <span className="relative inline-block max-w-full align-top">
        <span className={`invisible block ${wrapClass}`} aria-hidden>
          {text}
        </span>
        <span className={`absolute left-0 top-0 ${wrapClass}`} aria-hidden>
          {text.slice(0, count)}
        </span>
      </span>
    </Tag>
  );
}

function CountStat({
  value,
  className,
  style,
}: {
  value: string;
  className?: string;
  style?: CSSProperties;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement | null>(null);
  const currentRef = useRef(0);
  const inView = useInView(ref, { once: false, amount: 0.45 });
  const match = value.match(/^([\d.]+)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const suffix = match?.[2] ?? "";
  const decimals = match?.[1].includes(".") ? (match[1].split(".")[1]?.length ?? 0) : 0;
  const format = (n: number) => {
    const num = decimals > 0 ? n.toFixed(decimals) : String(Math.round(n));
    return `${num}${suffix}`;
  };
  const [display, setDisplay] = useState(() => (reduceMotion ? value : format(0)));

  useEffect(() => {
    if (reduceMotion) {
      currentRef.current = target;
      setDisplay(value);
      return;
    }

    const from = currentRef.current;
    const to = inView ? target : 0;
    const start = performance.now();
    const duration = 900;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const current = from + (to - from) * eased;
      currentRef.current = current;
      setDisplay(format(current));
      if (t < 1) raf = requestAnimationFrame(tick);
      else currentRef.current = to;
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion, target, decimals, suffix, value]);

  return (
    <p ref={ref} className={className} style={style}>
      {display}
    </p>
  );
}

function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
  x = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y: x !== 0 ? 0 : y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: false, amount: 0.25, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.75, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

function PillButton({
  children,
  onClick,
  href,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "ghost" | "dark" | "glass";
  className?: string;
}) {
  const styles =
    variant === "primary"
      ? "bg-[#FF5A1F] hover:bg-[#FF6B2C] text-white"
      : variant === "dark"
        ? "bg-[#0D0D0D] hover:bg-[#1a1a1a] text-white"
        : variant === "glass"
          ? "liquid-glass-pill text-white hover:brightness-110 active:scale-95"
          : "border border-white/15 hover:border-white/35 text-white bg-transparent";

  const cls = `inline-flex items-center gap-2 rounded-full px-5 sm:px-6 py-2.5 sm:py-3 text-base font-semibold transition-colors ${styles} ${className}`;

  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

function ProjectHighlights({ project }: { project: Project }) {
  if (!project.highlights?.length) return null;

  return (
    <ul className="mt-4 space-y-2.5 text-sm sm:text-base leading-relaxed text-white">
      {project.highlights.map((highlight) => (
        <li key={highlight} className="flex items-start gap-2.5">
          <Check size={16} className="mt-1 shrink-0 text-[#FF5A1F]" aria-hidden="true" />
          <span>{highlight}</span>
        </li>
      ))}
    </ul>
  );
}

function CertificationShowcase({ onSelect }: { onSelect: (image: AchievementBentoImage) => void }) {
  const baseItems = [
    {
      ...CERTIFICATIONS.items[0],
      pending: false,
      cardTitle: "JavaScript Certification",
      platformLabel: "HackerRank",
      dateLabel: "July 2026",
      themeGrad: "from-[#126B46] via-[#0D3D29] to-[#091811]",
      accentColor: "#126B46",
    },
    {
      ...CERTIFICATIONS.activeCourse,
      desc: CERTIFICATIONS.activeCourse.description,
      id: "sheryians-cohort",
      pending: true,
      cardTitle: "Full Stack Certification",
      platformLabel: "Sheryians",
      dateLabel: "2024 – Present",
      themeGrad: "from-[#D94A18] via-[#8F2E10] to-[#1A0F0B]",
      accentColor: "#D94A18",
    },
    {
      ...CERTIFICATIONS.items[2],
      pending: false,
      cardTitle: "Frontend Developer (React)",
      platformLabel: "HackerRank",
      dateLabel: "Dec 2026",
      themeGrad: "from-[#0E7490] via-[#155E75] to-[#081A24]",
      accentColor: "#0E7490",
    },
    {
      ...CERTIFICATIONS.items[1],
      pending: false,
      cardTitle: "Python Certification",
      platformLabel: "Udemy",
      dateLabel: "April 2025",
      themeGrad: "from-[#7C3AED] via-[#5B21B6] to-[#141024]",
      accentColor: "#7C3AED",
    },
  ];

  const count = baseItems.length;
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(1); // Start with Full Stack centered in front
  const normalizedIndex = ((activeIndex % count) + count) % count;
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const step = (delta: number) => {
    setActiveIndex((prev) => prev + delta);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };

  const jumpTo = (targetMod: number) => {
    const currentMod = ((activeIndex % count) + count) % count;
    let delta = targetMod - currentMod;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    setActiveIndex((prev) => prev + delta);
  };

  // Virtual window of 7 cards (-3 .. +3) keyed by absolute virtual index
  // so every card smoothly glides along the 3D arc with zero wrap snap-backs.
  const virtualSlots = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const virtualIndex = activeIndex + offset;
    const itemIndex = ((virtualIndex % count) + count) % count;
    return { virtualIndex, offset, item: baseItems[itemIndex] };
  });

  const getArcStyle = (offset: number) => {
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);

    if (abs === 0) {
      return {
        x: "0%",
        y: 0,
        scale: 1,
        rotateZ: 0,
        rotateY: 0,
        opacity: 1,
        zIndex: 30,
        brightness: 1,
      };
    }
    if (abs === 1) {
      return {
        x: `${sign * 78}%`,
        y: 30,
        scale: 0.85,
        rotateZ: sign * 9.5,
        rotateY: sign * -12,
        opacity: 0.94,
        zIndex: 20,
        brightness: 0.86,
      };
    }
    if (abs === 2) {
      return {
        x: `${sign * 138}%`,
        y: 78,
        scale: 0.67,
        rotateZ: sign * 18.5,
        rotateY: sign * -20,
        opacity: 0.44,
        zIndex: 10,
        brightness: 0.56,
      };
    }
    return {
      x: `${sign * 185}%`,
      y: 126,
      scale: 0.52,
      rotateZ: sign * 26,
      rotateY: sign * -26,
      opacity: 0,
      zIndex: 0,
      brightness: 0.4,
    };
  };

  return (
    <div className="relative w-full">
      {/* 3D Fanned Arc Deck */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mx-auto flex items-center justify-center overflow-hidden py-8 sm:py-10 min-h-[340px] sm:min-h-[410px] md:min-h-[440px] lg:min-h-[475px] touch-pan-y select-none"
        style={{ perspective: "1400px" }}
      >
        {/* Subtle edge fade vignettes */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-[35] w-12 sm:w-20 lg:w-28 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/55 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[35] w-12 sm:w-20 lg:w-28 bg-gradient-to-l from-[#0D0D0D] via-[#0D0D0D]/55 to-transparent"
          aria-hidden="true"
        />

        {/* Left Arrow (desktop/tablet only) */}
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous certification"
          className="hidden md:inline-flex absolute left-5 lg:left-8 top-1/2 -translate-y-1/2 z-40 h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#141414]/85 text-white backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.55)] transition-all duration-200 hover:border-[#FF5A1F]/70 hover:bg-[#FF5A1F] hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
        >
          <ChevronLeft size={22} strokeWidth={2.2} />
        </button>

        {/* Right Arrow (desktop/tablet only) */}
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next certification"
          className="hidden md:inline-flex absolute right-5 lg:right-8 top-1/2 -translate-y-1/2 z-40 h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#141414]/85 text-white backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.55)] transition-all duration-200 hover:border-[#FF5A1F]/70 hover:bg-[#FF5A1F] hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
        >
          <ChevronRight size={22} strokeWidth={2.2} />
        </button>

        {/* Cards Stage */}
        <div
          className="relative flex w-full items-start justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Invisible sizer keeps the stage height tightly matched to the center card */}
          <div className="invisible pointer-events-none w-[270px] sm:w-[330px] md:w-[355px] lg:w-[390px] p-2.5 sm:p-3">
            <div className="h-[54px] pb-2.5" />
            <div className="aspect-[842/595] w-full" />
          </div>

          {virtualSlots.map(({ virtualIndex, offset, item }) => {
            const modalData = buildCertModal(item.id, item.src, true);
            const arc = getArcStyle(offset);
            const isCenter = offset === 0;
            const isHidden = Math.abs(offset) >= 3;

            return (
              <motion.div
                key={virtualIndex}
                initial={false}
                animate={{
                  x: arc.x,
                  y: arc.y,
                  scale: arc.scale,
                  rotateZ: arc.rotateZ,
                  rotateY: arc.rotateY,
                  opacity: arc.opacity,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  zIndex: arc.zIndex,
                  filter: `brightness(${arc.brightness})`,
                  transformStyle: "preserve-3d",
                  pointerEvents: isHidden ? "none" : "auto",
                }}
                className="absolute top-0 w-[270px] sm:w-[330px] md:w-[355px] lg:w-[390px] origin-center will-change-transform"
              >
                <div
                  role="button"
                  tabIndex={Math.abs(offset) <= 1 ? 0 : -1}
                  onClick={() => {
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    if (isCenter) {
                      onSelect(modalData);
                    } else {
                      step(offset);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (isCenter) onSelect(modalData);
                      else step(offset);
                    }
                  }}
                  className={`group relative flex flex-col w-full overflow-hidden rounded-[1.35rem] border ${
                    isCenter ? "border-white/30 shadow-[0_26px_70px_rgba(0,0,0,0.72)]" : "border-white/15 shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
                  } bg-gradient-to-b ${item.themeGrad} p-2.5 sm:p-3 text-left transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]/70 cursor-pointer`}
                >
                  {/* Top header */}
                  <div className="px-1 pt-0.5 pb-2.5">
                    <h3 className="text-base sm:text-lg font-bold tracking-tight text-white leading-snug truncate">
                      {item.cardTitle}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm">
                          <PlatformLogo provider={item.issuer} />
                        </span>
                        <span className="text-base font-semibold text-white/95 truncate">
                          {item.platformLabel}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-white/85 tabular-nums">
                        {item.dateLabel}
                      </span>
                    </div>
                  </div>

                  {/* Inner rounded image with Verify pill at bottom-right */}
                  <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-white">
                    <img
                      src={item.src}
                      alt={`${item.issuer} — ${item.cardTitle}`}
                      className="block w-full aspect-[842/595] object-contain bg-white rounded-2xl"
                      loading="lazy"
                    />
                    {item.pending && (
                      <span role="img" aria-label="Certificate pending — course in progress" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center text-[#9A3412]">
                        <LockKeyhole size={32} strokeWidth={2} aria-hidden="true" />
                      </span>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-end p-2.5 sm:p-3">
                      {modalData.verifyUrl && (
                        <a
                          href={modalData.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex h-9 sm:h-10 items-center gap-2 rounded-full bg-white text-[#141414] pl-4 pr-1.5 text-sm font-semibold shadow-md hover:scale-105 transition-transform"
                        >
                          <span>{item.pending ? "In Progress" : "Verify"}</span>
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full text-white shrink-0"
                            style={{ background: item.accentColor }}
                          >
                            <ArrowUpRight size={14} strokeWidth={2.5} />
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pagination dots (+ mobile-only prev/next buttons flanking the dots) */}
      <div className="mt-4 flex items-center justify-center gap-4 md:gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous certification"
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#141414]/90 text-white shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-200 hover:border-[#FF5A1F]/70 hover:bg-[#FF5A1F] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
        >
          <ChevronLeft size={18} strokeWidth={2.2} />
        </button>

        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Certification slides">
          {baseItems.map((item, i) => {
            const active = i === normalizedIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${item.cardTitle}`}
                onClick={() => jumpTo(i)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? "w-7 bg-[#FF5A1F]"
                    : "w-2 bg-white/25 hover:bg-white/45"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next certification"
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#141414]/90 text-white shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-200 hover:border-[#FF5A1F]/70 hover:bg-[#FF5A1F] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] cursor-pointer"
        >
          <ChevronRight size={18} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}

function ProjectEntrance({ children, className, direction = "bottom", delay = 0 }: {
  children: ReactNode;
  className?: string;
  direction?: "left" | "right" | "bottom" | "depth";
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: false, amount: 0.08, margin: "-64px 0px -4% 0px" });
  const reduceMotion = useReducedMotion();
  const shown = visible || reduceMotion;
  return (
    <div ref={ref} className={className} style={direction === "depth" ? { perspective: 1000 } : undefined}>
      <motion.div
        initial={false}
        animate={{ opacity: shown ? 1 : 0, x: shown || direction === "bottom" || direction === "depth" ? 0 : direction === "left" ? "-100vw" : "100vw", y: shown || direction !== "bottom" ? 0 : 48, z: shown || direction !== "depth" ? 0 : -100, scale: shown || direction !== "depth" ? 1 : 0.94 }}
        transition={{ duration: reduceMotion ? 0 : 0.72, delay: shown ? delay : 0, ease: [0.25, 1, 0.5, 1] }}
      >{children}</motion.div>
    </div>
  );
}

function ProjectVisual({ project }: { project: Project; revealed?: boolean }) {
  return <img src={project.thumbnail} alt={project.title} className="w-full h-full" style={{ objectFit: (project.objectFit as "contain" | "cover") || "cover" }} loading="lazy" />;
}

function BrownProviderShowcase({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: false, amount: 0.08, margin: "-64px 0px -4% 0px" });
  const shown = visible || reduceMotion;
  return (
    <div ref={ref} className="brown-provider-scene mx-auto w-full max-w-6xl">
      {BROWN_AI_PROVIDERS.map((provider, index) => (
        <motion.div
          key={provider.name}
          className={`brown-provider-logo brown-provider-logo-${index}`}
          title={provider.name}
          initial={false}
          animate={{ x: shown ? 0 : index % 2 === 0 ? "-100vw" : "100vw", opacity: shown ? (index === 6 || index === 9 ? 0.7 : 0.42) : 0, y: reduceMotion || !visible ? 0 : [0, -3, 0] }}
          transition={{ x: { duration: reduceMotion ? 0 : 0.85, delay: shown && !reduceMotion ? (index % 5) * 0.055 : 0, ease: easeOut }, opacity: { duration: reduceMotion ? 0 : 0.65 }, y: { duration: 4.5 + index * 0.25, repeat: Infinity, ease: "easeInOut" } }}
        >
          <img src={provider.src} alt={provider.name} loading="lazy" className="h-full w-full object-contain" />
        </motion.div>
      ))}
      <div className="relative z-10 mx-auto w-[76%]"><ProjectVisual project={project} revealed={Boolean(shown)} /></div>
    </div>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  return (
    <div className="min-w-0">
      <article id="project-0" className="relative scroll-mt-28">
        <ProjectEntrance direction="depth" className="flex flex-wrap items-center justify-center gap-3 py-4">
          <p className="project-pill project-pill-orange inline-flex items-center gap-2 px-4 py-2.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white"><Sparkles size={14} aria-hidden="true" /> Featured project</p>
        </ProjectEntrance>
        <BrownProviderShowcase project={project} />
        <ProjectEntrance direction="depth" className="mx-auto max-w-3xl text-center">
          <div className="pt-7 pb-2 sm:pt-10">
            <h3 className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-white">{project.title}<span className="text-[#FF5A1F]">.</span></h3>
            <p className="mx-auto mt-5 max-w-[38rem] text-balance text-base sm:text-lg leading-relaxed text-white/60">{project.desc}</p>
          </div>
        </ProjectEntrance>
        <ProjectEntrance className="py-5 sm:py-6" delay={0.08}>
          <ProjectActions project={project} className="justify-center" />
        </ProjectEntrance>
      </article>
    </div>
  );
}

function ProjectActions({
  project,
  className,
  hideVisit = false,
}: {
  project: Project;
  className?: string;
  hideVisit?: boolean;
}) {
  const siteUnavailable = project.liveUrl === "not_live" || project.liveUrl === "#" || !project.liveUrl;

  const openLive = () => {
    if (siteUnavailable) return;
    window.open(project.liveUrl, "_blank");
  };
  const openGithub = () => {
    if (project.githubUrl === "private") {
      alert("This is a private live project — source code access isn't available.");
      return;
    }
    if (project.githubUrl === "unavailable" || project.githubUrl === "#") return;
    window.open(project.githubUrl, "_blank");
  };

  return (
    <div className={`flex flex-wrap items-center gap-3 mt-5 ${className || ""}`}>
      {!hideVisit &&
        (siteUnavailable ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] text-white/45 text-base font-semibold px-5 py-2.5 cursor-not-allowed">
            Site Unavailable
          </span>
        ) : (
          <button
            type="button"
            onClick={openLive}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF6B2C] text-white text-base font-semibold px-5 py-2.5 transition-colors cursor-pointer"
          >
            {project.featured ? "Explore Brown" : "Visit Site"} <ExternalLink size={16} />
          </button>
        ))}
      {project.featured ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-white/85">
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-white transition-transform hover:brightness-110 active:scale-[0.98]"><Github size={16} aria-hidden="true" />GitHub</a>
        </div>
      ) : (
      <button
        type="button"
        onClick={openGithub}
        className="liquid-glass-pill inline-flex items-center gap-2 rounded-full text-white text-base font-semibold px-5 py-2.5 transition-transform hover:brightness-110 active:scale-[0.98] cursor-pointer"
      >
        GitHub <Github size={16} />
      </button>
      )}
    </div>
  );
}

/** Full-bleed looping arc marquee — 16:9 cards, R→L, no overlap */
function ArcGallery({
  projects,
  onSelect,
  paused,
}: {
  projects: Project[];
  onSelect: (p: Project) => void;
  paused?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(1200);
  const shiftRef = useRef(0);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const galleryVisible = useInView(stageRef, { amount: 0.01 });
  const shift = shiftRef.current;
  const [hoverPause, setHoverPause] = useState(false);

  const cardW = stageW < 480 ? 220 : stageW < 768 ? 280 : stageW < 1100 ? 320 : 360;
  const cardH = cardW * (9 / 16);
  const gap = stageW < 768 ? 28 : 40;
  const step = cardW + gap;
  const setWidth = projects.length * step;
  const loopItems = [...projects, ...projects, ...projects];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStageW(el.getBoundingClientRect().width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduceMotion || paused || hoverPause || !galleryVisible || setWidth <= 0) return;
    let raf = 0;
    let last = performance.now();
    const speed = stageW < 768 ? 36 : 48; // px/sec, right → left

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      shiftRef.current = (shiftRef.current + speed * dt) % setWidth;
      const arcRadius = Math.max(stageW * 0.95, 520);
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const x = index * step - shiftRef.current - setWidth + stageW * 0.08;
        const midpoint = x + cardW / 2;
        const nearViewport = midpoint >= -cardW * 1.5 && midpoint <= stageW + cardW * 1.5;
        if (!nearViewport) { card.style.visibility = "hidden"; return; }
        const dx = Math.max(-arcRadius * 0.92, Math.min(arcRadius * 0.92, midpoint - stageW / 2));
        const y = 12 + arcRadius - Math.sqrt(Math.max(0, arcRadius * arcRadius - dx * dx));
        const angle = Math.asin(dx / arcRadius) * 180 / Math.PI;
        card.style.visibility = "visible";
        card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion, paused, hoverPause, galleryVisible, setWidth, stageW, step, cardW]);

  // Arc geometry: ∩ curve across the viewport
  const radius = Math.max(stageW * 0.95, 520);
  const cx = stageW / 2;
  const stageH = cardH + 8 + radius * (1 - Math.cos(Math.min(0.55, (stageW * 0.48) / radius))) + 8;

  return (
    <div
      ref={stageRef}
      className="relative w-full overflow-hidden"
      style={{ height: stageH }}
      onMouseEnter={() => setHoverPause(true)}
      onMouseLeave={() => setHoverPause(false)}
    >
      {loopItems.map((p, i) => {
        const baseX = i * step - shift;
        // Center the middle of the duplicated strip roughly in view
        const x = baseX - setWidth + stageW * 0.08;
        const midX = x + cardW / 2;
        const dx = midX - cx;
        const clamped = Math.max(-radius * 0.92, Math.min(radius * 0.92, dx));
        const y = 12 + radius - Math.sqrt(Math.max(0, radius * radius - clamped * clamped));
        const angle = (Math.asin(clamped / radius) * 180) / Math.PI;


        const pIdx = projects.findIndex((item) => item.title === p.title);
        const handleGoToProject = () => {
          if (pIdx >= 0) {
            const el = document.getElementById(`project-${pIdx}`);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "start" });
              return;
            }
          }
          const workEl = document.getElementById("work");
          workEl?.scrollIntoView({ behavior: "smooth" });
        };

        return (
          <div
            key={`${p.title}-${i}`}
            ref={(element) => { cardRefs.current[i] = element; }}
            className="absolute top-0 will-change-transform"
            style={{
              width: cardW,
              height: cardH,
              left: 0,
              visibility: midX < -cardW * 1.5 || midX > stageW + cardW * 1.5 ? "hidden" : "visible",
              transform: `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`,
              zIndex: 1,
            }}
          >
            <button
              type="button"
              onClick={handleGoToProject}
              className="group relative block w-full h-full overflow-hidden border border-white/10 bg-[#111] shadow-[0_18px_40px_rgba(0,0,0,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_20px_45px_rgba(0,0,0,0.7)] cursor-pointer"
              style={{ borderRadius: 8 }}
              aria-label={`Scroll to ${p.title}`}
            >
              <img
                src={p.carouselThumbnail ?? p.thumbnail}
                alt={p.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                draggable={false}
                loading="lazy"
              />

              {/* Hover overlay with static bottom arrow button */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <span
                  className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white"
                  style={{ background: ORANGE }}
                >
                  <ChevronDown size={22} strokeWidth={2.5} />
                </span>
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function StatsSection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const [activeIdx, setActiveIdx] = useState<number>(-1);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest <= 0.02 || latest >= 0.99) {
      setActiveIdx(-1);
      return;
    }
    const idx = Math.min(STATS.items.length - 1, Math.floor(latest * STATS.items.length));
    setActiveIdx(idx);
  });

  const StatIcons = [GraduationCap, Rocket, Award, Trophy];
  const chamferClip =
    "polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px))";

  return (
    <section ref={trackRef} className="relative z-10 border-y border-white/5 md:h-[220vh]">
      <div className="md:sticky md:top-0 md:min-h-[100svh] md:flex md:items-center py-16 sm:py-20 md:py-0">
        <div className={`${SHELL} w-full`}>
          <div className="w-full max-w-5xl mx-auto">
            <Reveal className="w-full mb-10 md:mb-14 text-center" y={24}>
              <TypeTitle
                text="Milestones & Impact"
                className="text-[clamp(2.1rem,4vw,3.25rem)] font-bold tracking-tight text-white mx-auto text-center"
              />
              <p className="mt-2.5 text-base sm:text-lg font-light leading-relaxed max-w-2xl mx-auto text-center" style={{ color: MUTED }}>
                Key metrics across academics, shipped builds, and engineering competitions.
              </p>
            </Reveal>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {STATS.items.map((stat, i) => {
                const Icon = StatIcons[i % StatIcons.length];
                const isFeatured = i === 1;
                const isScaled = activeIdx === i;
                return (
                  <Reveal key={stat.label} delay={i * 0.06} y={24} className="min-w-0">
                    <motion.div
                      animate={{
                        scale: isScaled ? 1.07 : 1,
                        y: isScaled ? -10 : 0,
                      }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      className="p-[1px] h-full"
                      style={{
                        clipPath: chamferClip,
                        background: isFeatured
                          ? "linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,90,31,0.5))"
                          : isScaled
                            ? "linear-gradient(135deg, rgba(255,90,31,0.75), rgba(255,255,255,0.28))"
                            : "linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,90,31,0.18))",
                      }}
                    >
                      <div
                        className="h-full min-h-[210px] sm:min-h-[235px] p-5 sm:p-6 flex flex-col justify-between"
                        style={{
                          clipPath: chamferClip,
                          background: isFeatured
                            ? "linear-gradient(145deg, #FF7438 0%, #FF5A1F 48%, #B8380A 100%)"
                            : "linear-gradient(155deg, #171717 0%, #111111 100%)",
                        }}
                      >
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                          style={{
                            background: isFeatured
                              ? "linear-gradient(135deg, #262626 0%, #121212 100%)"
                              : "linear-gradient(135deg, #FF7438 0%, #FF5A1F 55%, #C2410C 100%)",
                          }}
                        >
                          <Icon size={20} strokeWidth={2} />
                        </div>

                        <div className="my-4">
                          <CountStat
                            value={stat.value}
                            className="text-[clamp(2.6rem,4.8vw,3.85rem)] font-bold tracking-tight leading-none tabular-nums"
                            style={{ color: isFeatured ? "#FFFFFF" : ORANGE }}
                          />
                          <p
                            className={`mt-2 text-base sm:text-lg font-semibold leading-snug ${
                              isFeatured ? "text-white" : "text-white/90"
                            }`}
                          >
                            {stat.label}
                          </p>
                        </div>

                        <p
                          className={`text-xs sm:text-sm font-normal text-right leading-snug ${
                            isFeatured ? "text-white/85" : "text-white/55"
                          }`}
                        >
                          {stat.title}
                        </p>
                      </div>
                    </motion.div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const BENTO_GRADIENTS: Array<[string, string]> = [
  ["javascript", "linear-gradient(180deg, #126B46 0%, #0D3D29 52%, #091811 100%)"],
  ["python", "linear-gradient(180deg, #6D28D9 0%, #4C1D95 52%, #141024 100%)"],
  ["cohort", "linear-gradient(180deg, #B93E14 0%, #6D240D 52%, #1A0F0B 100%)"],
  ["hackgenx", "linear-gradient(155deg, #342B16 0%, #1B1D2B 52%, #11131D 100%)"],
  ["codorithm", "linear-gradient(155deg, #162B52 0%, #131E36 52%, #0E1526 100%)"],
  ["maccs", "linear-gradient(155deg, #3F1E1D 0%, #271516 52%, #170E0F 100%)"],
  ["circuitron", "linear-gradient(155deg, #3F1B20 0%, #271316 52%, #170D0F 100%)"],
  ["rackathon", "linear-gradient(155deg, #2A2047 0%, #1B1630 52%, #120F21 100%)"],
];

const BENTO_CARD_THEMES: Array<[string, string]> = [
  ["hackgenx", "from-[#D97706] via-[#92400E] to-[#1A120B]"],
  ["codorithm", "from-[#1F6FEB] via-[#1B4B91] to-[#101827]"],
  ["maccs", "from-[#C2410C] via-[#7C2D12] to-[#190F0B]"],
  ["circuitron", "from-[#BE123C] via-[#881337] to-[#180B10]"],
  ["rackathon", "from-[#8B5CF6] via-[#5B21B6] to-[#141024]"],
];

function bentoCardTheme(title: string): string {
  const lower = title.toLowerCase();
  const match = BENTO_CARD_THEMES.find(([key]) => lower.includes(key));
  return match ? match[1] : "from-[#FF5A1F] via-[#C2410C] to-[#1A120E]";
}

function bentoModalGradient(title: string): string {
  const lower = title.toLowerCase();
  const match = BENTO_GRADIENTS.find(([key]) => lower.includes(key));
  return match ? match[1] : "linear-gradient(155deg, #341E15 0%, #211510 52%, #140E0C 100%)";
}

function buildCertModal(id: string, src: string, imageOnly?: boolean): AchievementBentoImage {
  if (id === "python") {
    return {
      kind: "image",
      imageOnly,
      src,
      year: "April 2025",
      provider: "Udemy",
      providerLogo: "https://cdn.simpleicons.org/udemy/A435F0",
      title: "Python Certification",
      subtitle: "(Beginner to Master)",
      desc: "Comprehensive Python mastery with data structures, OOP, and real-world problem solving.",
      verifyUrl: "https://ude.my/UC-914a488d-bd1d-4118-8806-3a85c3acf6c4",
      credentialId: "UC-914a488d-bd1d-4118-8806-3a85c3acf6c4",
      skills: [
        "OOP",
        "Data Structures",
        "Functions & Lambdas",
        "Exception Handling",
        "Multithreading",
        "NumPy",
      ],
    };
  }
  if (id === "react") {
    return {
      kind: "image",
      imageOnly,
      src,
      year: "December 2026",
      provider: "HackerRank",
      providerLogo: "https://cdn.simpleicons.org/hackerrank/00B750",
      title: "Frontend Developer (React) Certificate",
      desc: "Verified HackerRank role certification demonstrating proficiency in React, JavaScript, and frontend UI engineering.",
      verifyUrl: "https://www.hackerrank.com/certificates/75c64f6c7738",
      credentialId: "75C64F6C7738",
      skills: [
        "React.js",
        "JavaScript",
        "CSS & Responsive UI",
        "Component Architecture",
        "State Management",
        "Frontend Testing",
      ],
    };
  }
  if (id === "js") {
    return {
      kind: "image",
      imageOnly,
      src,
      year: "July 2026",
      provider: "HackerRank",
      providerLogo: "https://cdn.simpleicons.org/hackerrank/00B750",
      title: "JavaScript (Basic) Certificate",
      desc: "Verified foundational competencies in core JavaScript mechanics and problem solving.",
      verifyUrl: "https://www.hackerrank.com/certificates/7a7bbe8f4373",
      credentialId: "7A7BBE8F4373",
      skills: [
        "Functions & Currying",
        "Closures",
        "Hoisting & Scope",
        "Prototypes & Inheritance",
        "DOM & Events",
        "Error Handling",
      ],
    };
  }
  return {
    kind: "image",
    imageOnly,
    src,
    year: "2024 – Present",
    provider: "Sheryians Coding School",
    title: "Cohort 3.0 — Full Stack Web Development",
    desc: "Intensive full-stack engineering, AI workflows, and DSA cohort.",
    verifyUrl: CERTIFICATIONS.activeCourse.url,
    skills: [
      "MERN Stack",
      "React.js",
      "Node.js & Express",
      "GenAI & RAG",
      "DSA",
      "Docker & AWS",
    ],
  };
}

function enrichAchievementModal(tile: { src: string; title: string; year: string }): AchievementBentoImage {
  const lower = tile.title.toLowerCase();
  if (lower.includes("hackgenx")) {
    return {
      kind: "image",
      src: tile.src,
      title: tile.title,
      year: "Feb 26–27, 2026",
      subtitle: "National Level Hackathon · Sipna College of Engineering & Technology, Amravati",
      desc: "Consolation Prize for AI-Powered Leak & Anomaly Detection in Urban Water Infrastructure.",
    };
  }
  if (lower.includes("maccs")) {
    return {
      kind: "image",
      src: tile.src,
      title: tile.title,
      year: "May 2024",
      subtitle: "MACCS-2024 International Conference · G.H. Raisoni University, Amravati",
      desc: "3rd Place in Paper Presentation.",
    };
  }
  if (lower.includes("circuitron")) {
    return {
      kind: "image",
      src: tile.src,
      title: tile.title,
      year: tile.year,
      subtitle: "Circuitron Circuit Making Competition · EXTC Dept., G.H. Raisoni University, Amravati",
    };
  }
  return {
    kind: "image",
    src: tile.src,
    title: tile.title,
    year: tile.year,
  };
}

function PlatformLogo({ provider }: { provider: string }) {
  const lower = provider.toLowerCase();
  if (lower.includes("udemy")) {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
        <path
          d="M12 2.5L5.2 6.4v2.9L12 5.4l6.8 3.9V6.4L12 2.5z"
          fill="#A435F0"
        />
        <path
          d="M6.8 10.2v5.3c0 3.2 2.3 5.5 5.2 5.5s5.2-2.3 5.2-5.5v-5.3h-2.8v5.2c0 1.7-.9 2.9-2.4 2.9s-2.4-1.2-2.4-2.9v-5.2H6.8z"
          fill="#111111"
        />
      </svg>
    );
  }
  if (lower.includes("hackerrank")) {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
        <path
          d="M12 2L3.5 6.9v10.2L12 22l8.5-4.9V6.9L12 2z"
          fill="#00B750"
        />
        <path
          d="M8.5 7.5h2.1v3.4h2.8V7.5h2.1v9h-2.1v-3.6h-2.8v3.6H8.5v-9z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <img
      src="/images/certificates/sheryians-logo.jpg"
      alt="Sheryians Coding School"
      className="h-full w-full object-contain invert mix-blend-multiply scale-[1.35]"
    />
  );
}

function BentoModalDetails({
  item,
  onClose,
  showDesktopClose = false,
}: {
  item: AchievementBentoImage;
  onClose: () => void;
  showDesktopClose?: boolean;
}) {
  const isCert = Boolean(item.provider);
  return (
    <div className="min-w-0 flex-1">
      <div className="relative hidden sm:block">
        {isCert ? (
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm">
                <PlatformLogo provider={item.provider!} />
              </span>
              <div className="flex flex-col justify-center min-w-0 text-left">
                <span className="text-base font-semibold leading-tight text-white truncate">{item.provider}</span>
                <span className="text-[11px] font-bold tracking-[0.1em] uppercase leading-tight text-white/75 tabular-nums mt-0.5">
                  {item.year}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {item.verifyUrl && (
                <a
                  href={item.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0D0D0D] pl-3.5 pr-1 py-1 text-xs sm:text-sm font-semibold leading-none shadow-md hover:scale-105 transition-transform"
                >
                  <span>{item.year.includes("Present") ? "In Progress" : "Verify"}</span>
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-white shrink-0"
                    style={{
                      background: item.provider?.toLowerCase().includes("hackerrank")
                        ? "#126B46"
                        : item.provider?.toLowerCase().includes("udemy")
                          ? "#7C3AED"
                          : "#D94A18",
                    }}
                  >
                    <ArrowUpRight size={14} strokeWidth={2.5} />
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`${showDesktopClose ? "" : "sm:hidden "}shrink-0 rounded-full p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer`}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className={`${showDesktopClose ? "" : "sm:hidden "}absolute right-0 -top-1 rounded-full p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer`}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}

        <div className="text-center">
          <p className={`text-lg sm:text-xl font-bold sm:font-semibold text-white leading-snug ${!isCert ? "px-9" : ""}`}>
            {item.title}
          </p>
          {item.subtitle && <p className="mt-0.5 text-sm font-medium text-white">{item.subtitle}</p>}
          {!isCert && (
            <p className="mt-1 text-xs font-bold tracking-[0.14em] uppercase text-white/80 tabular-nums">
              {item.year}
            </p>
          )}
        </div>
      </div>

      <div className="relative sm:hidden flex flex-col items-center text-center">
        {item.provider && (
          <div className="flex w-full items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm">
                <PlatformLogo provider={item.provider} />
              </span>
              <div className="flex flex-col justify-center min-w-0 text-left">
                <span className="text-base font-semibold leading-tight text-white truncate">{item.provider}</span>
                <span className="text-[11px] font-bold tracking-[0.1em] uppercase leading-tight text-white/75 tabular-nums mt-0.5">
                  {item.year}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-full p-2 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        )}
        <p className="text-lg font-bold leading-snug text-white">{item.title}</p>
        {item.subtitle && <p className="mt-0.5 text-sm font-medium text-white">{item.subtitle}</p>}
        {!isCert && <p className="mt-1 text-xs font-bold tracking-wide text-white/75 tabular-nums">{item.year}</p>}
      </div>

      {item.credentialId && (
        <p className="sm:hidden mt-2 text-center text-[11px] font-sans text-white/90 break-all">
          Credential ID: <span className="text-white">{item.credentialId}</span>
        </p>
      )}

      <div className={`${isCert ? "mt-2" : "mt-2"} text-center`}>
        {item.desc && <p className="mt-1 text-sm font-light leading-relaxed text-white text-balance mx-auto max-w-[44ch]">{item.desc}</p>}
        {item.credentialId && (
          <p className="hidden sm:block mt-1.5 text-xs font-sans text-white/90 break-all">
            Credential ID: <span className="text-white">{item.credentialId}</span>
          </p>
        )}
      </div>

      {item.skills && item.skills.length > 0 && (
        <>
          <div className="mt-3 flex sm:hidden flex-wrap justify-center gap-1.5">
            {item.skills.map((skill) => (
              <span
                key={skill}
                className="liquid-glass-pill inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
              >
                {skill}
              </span>
            ))}
          </div>
          <div className="mt-3 hidden sm:flex flex-col items-center gap-1.5">
            {[
              item.skills.slice(0, Math.ceil(item.skills.length / 2)),
              item.skills.slice(Math.ceil(item.skills.length / 2)),
            ].map(
              (row, rowIdx) =>
                row.length > 0 && (
                  <div key={rowIdx} className="flex flex-wrap justify-center gap-1.5">
                    {row.map((skill) => (
                      <span
                        key={skill}
                        className="liquid-glass-pill inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )
            )}
          </div>
        </>
      )}

      {item.verifyUrl ? (
        <a
          href={item.verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sm:hidden relative mt-4 inline-flex w-full items-center justify-center rounded-full bg-white text-[#0D0D0D] px-12 py-2 h-12 text-lg font-semibold leading-none shadow-md transition-transform active:scale-[0.98]"
        >
          <span className="truncate">{item.year.includes("Present") ? "In Progress" : "Verify Certification"}</span>
          <span
            className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full text-white shrink-0"
            style={{
              background: item.provider?.toLowerCase().includes("hackerrank")
                ? "#126B46"
                : item.provider?.toLowerCase().includes("udemy")
                  ? "#7C3AED"
                  : "#D94A18",
            }}
          >
            <ArrowUpRight size={16} strokeWidth={2.5} />
          </span>
        </a>
      ) : (
        <button
          type="button"
          onClick={onClose}
          className="sm:hidden mt-4 inline-flex w-full items-center justify-center rounded-full bg-white text-[#0D0D0D] px-5 h-12 text-lg font-semibold leading-none shadow-md transition-transform active:scale-[0.98] cursor-pointer"
        >
          Close
        </button>
      )}
    </div>
  );
}

export function Portfolio() {
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeFit, setResumeFit] = useState(false);
  const resumeScrollRef = useRef<HTMLDivElement>(null);
  const mobileResumeScrollRef = useRef<HTMLDivElement>(null);
  const [providersModalOpen, setProvidersModalOpen] = useState(false);

  useEffect(() => {
    if (!resumeOpen) return;
    setResumeFit(false);
    if (resumeScrollRef.current) {
      resumeScrollRef.current.scrollTop = 0;
    }
    if (mobileResumeScrollRef.current) {
      mobileResumeScrollRef.current.scrollTop = 0;
    }
  }, [resumeOpen]);
  const [booting, setBooting] = useState(true);
  const [ready, setReady] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [bentoOpen, setBentoOpen] = useState<AchievementBentoImage | null>(null);
  const [isBentoPortrait, setIsBentoPortrait] = useState(false);

  const anyOverlayOpen =
    resumeOpen ||
    menuOpen ||
    Boolean(selectedProject) ||
    Boolean(bentoOpen) ||
    providersModalOpen;

  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("scrollbar-hide");
    document.documentElement.classList.add("scrollbar-hide");

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (providersModalOpen) setProvidersModalOpen(false);
      else if (bentoOpen) setBentoOpen(null);
      else if (selectedProject) setSelectedProject(null);
      else if (resumeOpen) setResumeOpen(false);
      else if (menuOpen) setMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.classList.remove("scrollbar-hide");
      document.documentElement.classList.remove("scrollbar-hide");
      window.removeEventListener("keydown", handleEscape);
    };
  }, [anyOverlayOpen, providersModalOpen, bentoOpen, selectedProject, resumeOpen, menuOpen]);

  useEffect(() => {
    setIsBentoPortrait(false);
  }, [bentoOpen]);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroInView = useInView(heroRef, { amount: 0.2, once: false });
  const playHero = !booting && ready && heroInView;
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const deckTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const prevProject = () => setActiveWorkIdx((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
  const nextProject = () => setActiveWorkIdx((i) => (i + 1) % PROJECTS.length);

  useEffect(() => {
    let frame = 0;
    const sections = NAV.map((item) => ({ id: item.id, element: document.getElementById(item.id) }));
    const updateNavigation = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const offset = window.scrollY + 140;
      let current = "home";
      for (const section of sections) {
        if (section.element && section.element.offsetTop <= offset) current = section.id;
      }
      setActiveNav(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(updateNavigation); };
    window.addEventListener("scroll", onScroll, { passive: true });
    updateNavigation();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setBooting(false);
      setReady(true);
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      setBooting(false);
      setReady(true);
    }, 1100);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = "";
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (!booting) document.documentElement.style.overflow = "";
  }, [booting]);

  const onNav = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  return (
    <div className="relative w-full min-h-screen min-w-0 overflow-x-clip text-white" style={{ background: BG }}>
      <AnimatePresence>
        {booting && (
          <motion.div
            key="boot"
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
            style={{ background: BG }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.6, ease: easeOut }}
          >
            <div
              className="font-hero-title text-center font-black lowercase tracking-[-0.025em] whitespace-nowrap flex flex-col items-center select-none"
              style={{ fontSize: "clamp(2.5rem, 8vw, 5.25rem)" }}
            >
              <div className="overflow-hidden">
                <motion.span
                  className="block leading-[0.86] bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, #FFFFFF 0%, #FFE6D1 55%, #FFAA6B 100%)",
                  }}
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, ease: easeOut }}
                >
                  software
                </motion.span>
              </div>
              <div className="overflow-hidden -mt-[0.22em]">
                <motion.span
                  className="block leading-[0.96] pb-[0.18em] bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, #FFE4CC 0%, #FFB070 48%, #FF6B2B 100%)",
                  }}
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.14, ease: easeOut }}
                >
                  engineer
                </motion.span>
              </div>
            </div>
            <motion.div
              className="mt-4 h-[2px] w-28 overflow-hidden rounded-full bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            >
              <motion.span
                className="block h-full rounded-full"
                style={{ background: ORANGE }}
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.05, ease: easeOut, delay: 0.2 }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar — glassmorphism black on desktop when scrolled; liquid glass pills on mobile when scrolled */}
      <motion.header
        className={`fixed top-0 inset-x-0 z-50 w-full pointer-events-none sm:pointer-events-auto border-b border-transparent transition-[background,backdrop-filter,border-color,box-shadow] duration-300 ${
          scrolled ? "site-header-scrolled" : ""
        }`}
        initial={{ opacity: 0, y: -20 }}
        animate={ready ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.7, delay: 0.25, ease: easeOut }}
      >
        <div className="w-full px-6 sm:px-8 lg:px-12 xl:px-16 h-16 flex items-center justify-between bg-transparent py-0">
          <button
            type="button"
            onClick={() => onNav("home")}
            className={`pointer-events-auto inline-flex items-center justify-center font-semibold tracking-tight text-white text-base sm:text-xl leading-none rounded-full h-11 px-4 sm:h-auto sm:px-0 border border-transparent transition-[background,backdrop-filter,border-color,box-shadow] duration-300 ${
              scrolled ? "mobile-liquid-pill" : ""
            }`}
          >
            {SITE.fullName}
          </button>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNav(item.id)}
                  className={`text-base sm:text-[17px] font-medium leading-none transition-colors ${
                    activeNav === item.id ? "text-white" : "text-[#A0A0A0] hover:text-white"
                  }`}
                >
                  {item.label}
                  {activeNav === item.id && (
                    <span className="block h-0.5 mt-1 rounded-full" style={{ background: ORANGE }} />
                  )}
                </button>
              ))}
          </nav>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-full liquid-glass-pill text-sm sm:text-base font-semibold pl-1 pr-4 sm:pr-5 py-1 leading-none text-white transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-sm shrink-0">
                <Download size={15} strokeWidth={2.4} />
              </span>
              Resume
            </button>
            <button
              type="button"
              className={`lg:hidden flex items-center justify-center h-11 w-11 sm:h-auto sm:w-auto sm:p-1.5 rounded-full text-white border border-transparent transition-[background,backdrop-filter,border-color,box-shadow] duration-300 ${
                scrolled ? "mobile-liquid-pill" : ""
              }`}
              aria-label="Menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Fullscreen Mobile Navigation Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: easeOut }}
            className="fixed inset-0 z-[150] w-screen h-[100dvh] flex flex-col items-center justify-center bg-black text-white p-6 sm:p-8 select-none overflow-y-auto"
          >
            {/* Top Close Bar */}
            <div className="fixed top-6 right-6 sm:top-8 sm:right-8 z-10">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="liquid-glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                aria-label="Close menu"
              >
                <X size={20} strokeWidth={2} />
              </button>
            </div>

            {/* Centered Navigation Links + Orange Resume Button */}
            <div className="flex flex-col items-center justify-center gap-6 sm:gap-7 my-auto py-16">
              {NAV.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.035 + 0.05, ease: easeOut }}
                  onClick={() => onNav(item.id)}
                  className={`text-2xl sm:text-3xl font-medium tracking-tight transition-colors cursor-pointer text-center ${
                    activeNav === item.id ? "text-[#FF5A1F]" : "text-white/90 hover:text-[#FF5A1F]"
                  }`}
                >
                  {item.label}
                  {activeNav === item.id && (
                    <span className="block h-0.5 mt-1 rounded-full" style={{ background: ORANGE }} />
                  )}
                </motion.button>
              ))}

              {/* Orange Resume Button matching reference image */}
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.92, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.32, delay: NAV.length * 0.035 + 0.08, ease: easeOut }}
                onClick={() => {
                  setMenuOpen(false);
                  setResumeOpen(true);
                }}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-full text-white px-8 py-2.5 text-base font-semibold shadow-[0_4px_24px_rgba(255,90,31,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                style={{ background: ORANGE }}
              >
                <span>Resume</span>
              </motion.button>
            </div>

            {/* Clean bottom socials */}
            <div className="fixed bottom-6 inset-x-0 flex items-center justify-center gap-6 text-white/50 text-sm">
              <a
                href={SITE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
              <span className="text-white/20">•</span>
              <a
                href={SITE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
              <span className="text-white/20">•</span>
              <a
                href={SITE.socials.email}
                className="hover:text-white transition-colors"
              >
                Email
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 w-full">
        {/* ——— HERO ——— */}
        <section
          id="home"
          ref={heroRef}
          className="relative w-full min-h-[100svh] h-[100svh] overflow-hidden flex flex-col"
        >
          {/* Room / atmosphere background */}
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <picture>
              <source media="(max-width: 768px)" srcSet="/images/scroll-opening-room-mobile.webp" />
              <img
                src="/images/scroll-opening-room.webp"
                alt=""
                className="absolute inset-0 w-full h-full object-cover object-center scale-105"
              />
            </picture>
            <div className="absolute inset-0 bg-black/55" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 60% at 50% 40%, transparent 20%, rgba(13,13,13,0.55) 70%, #0D0D0D 100%)",
              }}
            />
            {/* Ambient background expertise logos — positioned at the bottom behind the orange faded area */}
            <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
              {[
                {
                  name: "React",
                  src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
                  className: "bottom-[44%] sm:bottom-[18%] md:bottom-[20%] left-[1%] sm:left-[3%] md:left-[4%]",
                  size: "w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-40 lg:h-40",
                  opacity: 0.42,
                  mobileOpacity: 0.6,
                  rotate: -6,
                  delay: 0.2,
                },
                {
                  name: "TypeScript",
                  src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
                  className: "bottom-[44%] sm:bottom-[6%] md:bottom-[7%] right-[1%] sm:left-[13%] md:left-[14%] sm:right-auto",
                  size: "w-24 h-24 sm:w-24 sm:h-24 md:w-30 md:h-30 lg:w-34 lg:h-34",
                  opacity: 0.45,
                  mobileOpacity: 0.6,
                  rotate: 8,
                  delay: 0.3,
                },
                {
                  name: "Tailwind",
                  src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
                  className: "bottom-[30%] sm:bottom-[10%] md:bottom-[11%] left-[0%] sm:left-[23%] md:left-[25%]",
                  size: "w-20 h-20 sm:w-20 sm:h-20 md:w-26 md:h-26 lg:w-28 lg:h-28",
                  opacity: 0.45,
                  mobileOpacity: 0.55,
                  rotate: 6,
                  delay: 0.4,
                },
                {
                  name: "GitHub",
                  src: "https://cdn.simpleicons.org/github/FFFFFF",
                  className: "bottom-[30%] sm:bottom-[10%] md:bottom-[11%] right-[0%] sm:right-[23%] md:right-[25%]",
                  size: "w-20 h-20 sm:w-22 sm:h-22 md:w-28 md:h-28 lg:w-30 lg:h-30",
                  opacity: 0.38,
                  mobileOpacity: 0.55,
                  rotate: -4,
                  delay: 0.4,
                },
                {
                  name: "Node.js",
                  src: "https://cdn.simpleicons.org/nodedotjs/5FA04E",
                  className: "bottom-[5%] sm:bottom-[15%] md:bottom-[16%] right-[22%] sm:right-[13%] md:right-[14%]",
                  size: "w-12 h-12 sm:w-22 sm:h-22 md:w-28 md:h-28 lg:w-30 lg:h-30",
                  opacity: 0.46,
                  mobileOpacity: 0,
                  rotate: 6,
                  delay: 0.3,
                },
                {
                  name: "Python",
                  src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
                  className: "bottom-[5%] sm:bottom-[17%] md:bottom-[19%] left-[22%] sm:right-[3%] md:right-[4%] sm:left-auto",
                  size: "w-12 h-12 sm:w-26 sm:h-26 md:w-32 md:h-32 lg:w-38 lg:h-38",
                  opacity: 0.48,
                  mobileOpacity: 0,
                  rotate: -6,
                  delay: 0.2,
                },
              ].map((logo) => {
                const isMobileHidden = logo.mobileOpacity === 0;
                return (
                <motion.div
                  key={logo.name}
                  className={`hero-motion-layer absolute ${logo.className} ${logo.size} filter drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)] ${isMobileHidden ? "hidden sm:block" : ""}`}
                  style={{ rotate: `${logo.rotate}deg` }}
                  initial={{ opacity: 0, y: 32, scale: 0.88 }}
                  animate={
                    playHero
                      ? { opacity: logo.opacity, y: 0, scale: 1 }
                      : { opacity: 0, y: 32, scale: 0.88 }
                  }
                  transition={{
                    duration: 0.9,
                    delay: playHero ? logo.delay : 0,
                    ease: easeOut,
                  }}
                >
                  <img
                    src={logo.src}
                    alt=""
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </motion.div>
                );
              })}
            </div>

            {/* Warm center backlight aura behind portrait shoulders — desktop only */}
            <div
              className="hidden sm:block absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 55% 42% at 50% 64%, rgba(255, 90, 31, 0.35) 0%, rgba(194, 65, 12, 0.20) 45%, transparent 72%)",
              }}
            />

          </div>

          {/* Ambient copper-orange gradient glow — in front of background headline, behind portrait */}
          <div
            className="absolute inset-x-0 bottom-0 h-[28%] sm:h-[54%] z-[15] pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, #0D0D0D 0%, rgba(194, 65, 12, 0.65) 16%, rgba(146, 52, 16, 0.42) 38%, rgba(26, 20, 16, 0.20) 65%, transparent 100%), radial-gradient(ellipse 95% 60% at 50% 100%, rgba(255, 90, 31, 0.35) 0%, rgba(194, 65, 12, 0.28) 45%, transparent 80%)",
            }}
          />

          {/* Giant editorial title — behind portrait and bottom gradient */}
          <div
            className="relative sm:absolute sm:inset-x-0 sm:top-[10%] md:top-[9%] z-10 pointer-events-none select-none px-3 sm:px-6 pt-[clamp(4.25rem,9svh,5.5rem)] sm:pt-2 overflow-hidden flex justify-center shrink-0"
            style={{
              maskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 98%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 98%)",
            }}
          >
            <h1
              className="pointer-events-auto text-center uppercase tracking-[0.015em] leading-[0.95] pt-[0.12em] whitespace-nowrap flex flex-col items-center cursor-default"
              style={{
                fontFamily: "'Anton', 'Poppins', sans-serif",
                fontWeight: 400,
                fontSize: "clamp(3.2rem, 17.5vw, 15.5rem)",
              }}
            >
              <motion.span
                initial={{ opacity: 0, x: "-10%", y: 16 }}
                animate={playHero ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: "-10%", y: 16 }}
                transition={{ duration: 0.95, delay: playHero ? 0.08 : 0, ease: easeOut }}
                className="group/line hero-motion-layer relative block"
                style={{ fontFamily: "inherit" }}
                onMouseMove={(e) => {
                  if (reduceMotion) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--hx", `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty("--hy", `${e.clientY - rect.top}px`);
                }}
              >
                <span
                  className="block bg-clip-text text-transparent transition-opacity duration-300"
                  style={{
                    fontFamily: "inherit",
                    backgroundImage:
                      "linear-gradient(180deg, #FFF7EE 0%, #FFD2B3 58%, #FFA266 100%)",
                  }}
                >
                  SOFTWARE
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 block bg-clip-text text-transparent opacity-0 transition-opacity duration-300 group-hover/line:opacity-100"
                  style={{
                    fontFamily: "inherit",
                    backgroundImage:
                      "radial-gradient(280px circle at var(--hx, 50%) var(--hy, 50%), rgba(255,255,255,0.98) 0%, rgba(255,214,179,0.55) 38%, transparent 72%)",
                  }}
                >
                  SOFTWARE
                </span>
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: "10%", y: 16 }}
                animate={playHero ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: "10%", y: 16 }}
                transition={{ duration: 0.95, delay: playHero ? 0.2 : 0, ease: easeOut }}
                className="group/line hero-motion-layer relative block"
                style={{ fontFamily: "inherit" }}
                onMouseMove={(e) => {
                  if (reduceMotion) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--hx", `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty("--hy", `${e.clientY - rect.top}px`);
                }}
              >
                <span
                  className="block bg-clip-text text-transparent transition-opacity duration-300"
                  style={{
                    fontFamily: "inherit",
                    backgroundImage:
                      "linear-gradient(180deg, #FF9857 0%, #FF5A1F 58%, #D1420B 100%)",
                  }}
                >
                  ENGINEER
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 block bg-clip-text text-transparent opacity-0 transition-opacity duration-300 group-hover/line:opacity-100"
                  style={{
                    fontFamily: "inherit",
                    backgroundImage:
                      "radial-gradient(280px circle at var(--hx, 50%) var(--hy, 50%), rgba(255,245,235,0.95) 0%, rgba(255,130,67,0.55) 38%, transparent 72%)",
                  }}
                >
                  ENGINEER
                </span>
              </motion.span>
            </h1>
          </div>

          {/* Mobile only: Explore Work button matching reference design */}
          <div className="sm:hidden relative z-30 flex justify-center pointer-events-none px-4 mt-[clamp(0.75rem,2.5svh,1.5rem)] shrink-0">
            <motion.button
              type="button"
              onClick={() => onNav("work")}
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={playHero ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.94 }}
              transition={{ duration: 0.55, delay: playHero ? 0.35 : 0, ease: easeOut }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full pl-5 pr-1.5 py-1.5 text-sm font-semibold tracking-wide text-white active:scale-95 transition-all hover:opacity-95 cursor-pointer"
              style={{ background: ORANGE }}
            >
              <span className="font-semibold">Explore Work</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white shrink-0">
                <ArrowUpRight size={16} strokeWidth={2.4} />
              </span>
            </motion.button>
          </div>

          {/* Portrait — in front of titles, faded at bottom */}
          <motion.div
            className="hero-motion-layer relative sm:absolute sm:inset-x-0 sm:bottom-0 z-20 flex-1 min-h-0 sm:flex-none flex justify-center items-end pointer-events-none mt-[clamp(0.5rem,1.5svh,1rem)] sm:mt-0 sm:h-[78%] md:h-[82%]"
            initial={{ opacity: 0, y: "28%" }}
            animate={playHero ? { opacity: 1, y: 0 } : { opacity: 0, y: "28%" }}
            transition={{ duration: 1.15, delay: playHero ? 0.18 : 0, ease: easeOut }}
          >
            <div className="relative h-full w-auto sm:max-w-[min(640px,92vw)] flex justify-center items-end">
              <img
                src={SITE.profile}
                alt={SITE.fullName}
                width={1024}
                height={1024}
                className="h-full w-auto max-w-none sm:max-w-full object-contain object-bottom drop-shadow-2xl hero-portrait-mask -rotate-[2.5deg] scale-[1.03] origin-bottom"
                fetchPriority="high"
              />
            </div>
          </motion.div>

          {/* Smooth full-bleed fade to background across bottom */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 z-20"
            style={{
              background:
                "linear-gradient(to top, #0D0D0D 0%, rgba(13, 13, 13, 0.65) 30%, transparent 100%)",
            }}
          />

          {/* Bottom UI row */}
          <motion.div
            className="hero-motion-layer absolute inset-x-0 bottom-0 z-30 px-5 sm:px-8 lg:px-12 pb-6 sm:pb-8 pointer-events-none"
            initial={{ opacity: 0, y: 16 }}
            animate={playHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.8, delay: playHero ? 0.55 : 0, ease: easeOut }}
          >
            <div className="relative flex items-end justify-between gap-4">
              {/* Left spacer for justify-between alignment */}
              <div className="hidden sm:block" />

              {/* Copyright + scroll cue */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 hidden md:flex flex-col items-center gap-1.5 pointer-events-none">
                <p className="text-xs tracking-wide text-white/35">
                  © {new Date().getFullYear()} {SITE.fullName}. All rights reserved.
                </p>
                <ChevronDown size={16} className="text-white/40 animate-bounce" />
              </div>

              {/* Socials — hidden on mobile, visible on desktop */}
              <div className="hidden sm:flex items-center gap-4 sm:gap-5 pointer-events-auto">
                <a
                  href={SITE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-white/65 hover:text-white transition-colors"
                >
                  <Linkedin size={22} />
                </a>
                <a
                  href={SITE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="text-white/65 hover:text-white transition-colors"
                >
                  <Github size={22} />
                </a>
                <a
                  href={SITE.socials.email}
                  aria-label="Email"
                  className="text-white/65 hover:text-white transition-colors"
                >
                  <Mail size={22} />
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ——— ABOUT ——— */}
        <section id="about" className={`${SHELL} ${SECTION_Y}`}>
          <Reveal className="w-full text-center">
            <div className="relative inline-block">
              <TypeTitle
                text={ABOUT.heading}
                className="text-[clamp(2.35rem,5vw,4rem)] font-bold tracking-tight leading-[1.1] text-white"
              />
              <SparkleStar size={28} color={ORANGE} className="absolute -top-3 -right-6 hidden sm:inline-block pointer-events-none" />
            </div>
            <p className="mt-6 w-full mx-auto max-w-4xl text-base sm:text-lg font-light leading-relaxed text-white/85">
              {ABOUT.summary}
            </p>
            <HighlightCopy
              text={ABOUT.body}
              className="mt-4 w-full mx-auto max-w-4xl text-base sm:text-lg font-light leading-relaxed"
              style={{ color: MUTED }}
            />
            <div className="mt-4 w-full mx-auto max-w-4xl space-y-3">
              {ABOUT.extras.map((line) => (
                <p key={line} className="text-base sm:text-lg font-light leading-relaxed" style={{ color: MUTED }}>
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <PillButton variant="glass" onClick={() => onNav("work")} className="cursor-pointer !pl-5 !pr-1.5 !py-1.5">
                <span>{ABOUT.cta}</span>
                <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-sm shrink-0">
                  <ArrowUpRight size={15} strokeWidth={2.5} />
                </span>
              </PillButton>
            </div>
          </Reveal>
        </section>

        {/* ——— EXPERTISE + TOOLS ——— */}
        <section id="services" className={`${SHELL} ${SECTION_Y}`}>
          <Reveal className="w-full mb-8 md:mb-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <TypeTitle
                text={SERVICES.heading}
                className="text-[clamp(2.1rem,4.5vw,3.5rem)] font-bold tracking-tight text-white text-center"
              />
              <BurstDoodle size={28} color={ORANGE} className="hidden sm:inline-block pointer-events-none" />
            </div>
            <p className="mt-2 sm:mt-3 max-w-3xl mx-auto text-center text-base sm:text-lg font-light leading-snug text-balance" style={{ color: MUTED }}>
              {SERVICES.body[0]}
              <br />
              {SERVICES.body[1]}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-5 lg:gap-6">
            {SERVICES.items.map((item, i) => (
              <motion.div
                key={item.title}
                initial={reduceMotion ? false : { opacity: 0, y: 48, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: i * 0.1,
                  ease: easeOut,
                }}
              >
                <div
                  className="rounded-[22px] border border-white/[0.06] p-5 sm:p-6 flex flex-col h-full overflow-visible"
                  style={{
                    background: "linear-gradient(to bottom, #141414 0%, #1A1410 42%, #5C2410 100%)",
                  }}
                >
                  <div className="flex flex-wrap items-center gap-3 mb-4 overflow-visible">
                    {item.stack.map((tech, techIdx) => {
                      const arcOffset = (techIdx - (item.stack.length - 1) / 2) * 22;
                      return (
                        <motion.img
                          key={tech.name}
                          src={tech.src}
                          alt={tech.name}
                          title={tech.name}
                          initial={
                            reduceMotion
                              ? false
                              : {
                                  opacity: 0,
                                  x: arcOffset,
                                  y: -90 - (techIdx % 3) * 18,
                                  scale: 0.2,
                                  rotate: techIdx % 2 === 0 ? -36 : 36,
                                  filter: "brightness(1.9) drop-shadow(0 0 14px rgba(255, 165, 90, 0.95))",
                                }
                          }
                          whileInView={{
                            opacity: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                            rotate: 0,
                            filter: "brightness(1) drop-shadow(0 0 0px rgba(255, 165, 90, 0))",
                          }}
                          viewport={{ once: false, amount: 0.2 }}
                          transition={{
                            duration: 0.72,
                            delay: i * 0.12 + techIdx * 0.085 + 0.12,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`h-7 w-7 object-contain will-change-transform ${
                            tech.name === "GitHub" ? "invert" : ""
                          }`}
                          loading="lazy"
                        />
                      );
                    })}
                  </div>
                  <p className="text-base sm:text-lg font-light leading-snug" style={{ color: MUTED }}>
                    {item.quote}
                  </p>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-lg font-bold text-white">{item.title}</p>
                    <p className="mt-0.5 text-base font-light" style={{ color: MUTED }}>
                      {item.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ——— EDUCATION (pricing-style cards) ——— */}
        <section id="education" className={`${SHELL} ${SECTION_Y}`}>
          <Reveal className="w-full mb-12 md:mb-16 text-center">
            <TypeTitle
              text={EDUCATION.heading}
              className="text-[clamp(2.35rem,5vw,4rem)] font-bold tracking-tight text-white mx-auto text-center"
            />
            <p className="mt-3 text-base sm:text-lg font-light leading-relaxed max-w-3xl mx-auto text-center text-balance" style={{ color: MUTED }}>
              {EDUCATION.body}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-5 lg:gap-6 items-stretch md:items-center max-w-7xl mx-auto">
            {EDUCATION.cards.map((card, i) => {
              const featured = card.featured;
              return (
                <Reveal
                  key={card.id}
                  delay={i * 0.08}
                  y={36}
                  className={`relative flex flex-col rounded-[22px] p-5 sm:p-6 lg:p-7 ${
                    featured ? "md:scale-[1.04] md:z-10 shadow-[0_24px_60px_rgba(255,107,44,0.35)]" : ""
                  }`}
                >
                  <div
                    className="absolute inset-0 rounded-[22px]"
                    style={{ background: featured ? "#FF6B2C" : "#1A1A1A" }}
                  />
                  <div className="relative z-10 flex flex-col h-full min-h-[420px]">
                    <p
                      className="text-sm font-semibold tracking-normal text-white"
                    >
                      {card.label}
                    </p>
                    <p className="mt-4 text-[clamp(2.85rem,5.5vw,4rem)] font-bold tracking-tight text-white leading-none">
                      {card.value}
                      {"valueNote" in card && card.valueNote ? (
                        <span className={`ml-2 text-lg font-semibold ${featured ? "text-white/80" : "text-white/50"}`}>
                          {card.valueNote}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-4 text-xl font-semibold text-white">{card.tagline}</p>

                    <ul className="mt-8 space-y-3.5 flex-1">
                      {card.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-3 text-base font-light text-white/90">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              featured ? "bg-white/20 text-white" : "bg-[#FF5A1F]/15 text-[#FF5A1F]"
                            }`}
                          >
                            <Check size={12} strokeWidth={3} />
                          </span>
                          <span className={featured ? "text-white/95" : "text-white/70"}>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => setResumeOpen(true)}
                      className="liquid-glass-pill mt-8 inline-flex w-full items-center gap-3 rounded-full pl-1.5 pr-5 py-2 text-base font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-full shrink-0 bg-white/18 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-md text-white">
                        <ArrowUpRight size={16} />
                      </span>
                      <span className="flex-1 text-center pr-6">{card.cta}</span>
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ——— CERTIFICATIONS ——— */}
        <section id="certifications" className={`w-full ${SECTION_Y} overflow-x-clip`}>
          <div className={SHELL}>
            <Reveal className="w-full mb-10 md:mb-14 text-center">
              <TypeTitle
                text={CERTIFICATIONS.heading}
                className="text-[clamp(2.1rem,4vw,3.25rem)] font-bold tracking-tight text-white mx-auto text-center"
              />
              <p className="mt-3 text-base sm:text-lg font-light leading-relaxed max-w-3xl mx-auto text-center text-balance" style={{ color: MUTED }}>
                {CERTIFICATIONS.body}
              </p>
            </Reveal>
          </div>

          <CertificationShowcase onSelect={setBentoOpen} />
        </section>

        {/* ——— STATS ——— */}
        <StatsSection />

        {/* ——— WORK ARC (own full-bleed section) ——— */}
        {/* ——— WORK / PROJECTS (Fanned Card Deck Showcase) ——— */}
        <section id="work" className="relative z-0 w-full py-16 sm:py-24 overflow-hidden">
          <div className={`${SHELL} relative`}>
            {/* Top centered editorial header with subtle floating tags */}
            <div className="relative mx-auto max-w-3xl text-center">
              {/* Left floating tag */}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, ease: easeOut }}
                className="hidden md:inline-flex items-center gap-1.5 absolute -left-8 lg:-left-16 top-10 pointer-events-none select-none"
              >
                <span className="rounded-full bg-[#2A82C0] px-3 py-1 text-xs font-semibold text-white shadow-lg">
                  Full-Stack
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#2A82C0" className="-mt-4 -ml-1 rotate-12">
                  <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                </svg>
              </motion.div>

              {/* Right floating tag */}
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
                className="hidden md:inline-flex items-center gap-1.5 absolute -right-6 lg:-right-14 bottom-2 pointer-events-none select-none"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={ORANGE} className="-mt-4 -mr-1 -scale-x-100 rotate-12">
                  <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                </svg>
                <span className="rounded-full px-3 py-1 text-xs font-semibold text-white shadow-lg" style={{ background: ORANGE }}>
                  AI & Systems
                </span>
              </motion.div>

              <Reveal y={28}>
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.08]">
                  Engineering Projects
                  <br />
                  <span className="font-light text-white/85">That Ship &amp; Scale</span>
                </h2>

                <p className="mt-4 mx-auto max-w-xl text-sm sm:text-base font-light leading-relaxed" style={{ color: MUTED }}>
                  Click any card to bring it forward, or open the live build to explore the architecture, stack, and details.
                </p>
              </Reveal>
            </div>

            {/* Fanned 3D Card Deck */}
            <div
              className="touch-pan-y"
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (t) deckTouchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const start = deckTouchStartRef.current;
                deckTouchStartRef.current = null;
                const t = e.changedTouches[0];
                if (!start || !t) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) nextProject();
                  else prevProject();
                }
              }}
            >
            <Reveal y={36} delay={0.08} className="relative mt-10 sm:mt-14 h-[350px] sm:h-[430px] md:h-[470px] flex items-center justify-center select-none">
              {PROJECTS.map((project, index) => {
                const len = PROJECTS.length;
                let offset = (index - activeWorkIdx + len) % len;
                if (offset > Math.floor(len / 2)) offset -= len;
                const isActive = offset === 0;
                const absOffset = Math.abs(offset);

                const cardThemes = [
                  "from-[#FF5A1F] via-[#C2410C] to-[#1A120E]",
                  "from-[#1F6FEB] via-[#1B4B91] to-[#101827]",
                  "from-[#10B981] via-[#047857] to-[#0B1915]",
                  "from-[#8B5CF6] via-[#5B21B6] to-[#141024]",
                ];
                const themeGrad = cardThemes[index % cardThemes.length];
                const hasLive = project.liveUrl && project.liveUrl !== "not_live";

                return (
                  <motion.article
                    key={project.title}
                    id={`project-${index}`}
                    onClick={() => {
                      if (isActive) {
                        setSelectedProject(project);
                      } else {
                        setActiveWorkIdx(index);
                      }
                    }}
                    animate={{
                      x: `${offset * 46}%`,
                      y: absOffset * 20,
                      rotate: offset * 6,
                      scale: isActive ? 1 : Math.max(0.84, 1 - absOffset * 0.08),
                      opacity: absOffset > 1 ? 0 : 1 - absOffset * 0.12,
                      zIndex: 30 - absOffset * 10,
                    }}
                    whileHover={isActive ? { y: -6 } : { y: absOffset * 20 - 10 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    style={{ pointerEvents: absOffset > 1 ? "none" : "auto" }}
                    className={`scroll-mt-28 absolute w-[300px] sm:w-[440px] md:w-[540px] rounded-3xl bg-gradient-to-b ${themeGrad} p-3 sm:p-3.5 md:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] cursor-pointer flex flex-col overflow-hidden`}
                  >
                    {/* Card top row: title + floating CTA pill on active card */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug truncate">
                          {project.title}
                        </h3>
                      </div>

                      {isActive && (
                        hasLive ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0D0D0D] pl-4 pr-1.5 py-1.5 text-xs sm:text-sm font-semibold leading-none shadow-md hover:scale-105 transition-transform"
                          >
                            <span className="leading-none">Live Demo</span>
                            <span className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-white shrink-0" style={{ background: ORANGE }}>
                              <ArrowUpRight size={14} strokeWidth={2.5} />
                            </span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProject(project);
                            }}
                            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0D0D0D] pl-4 pr-1.5 py-1.5 text-xs sm:text-sm font-semibold leading-none shadow-md hover:scale-105 transition-transform cursor-pointer"
                          >
                            <span className="leading-none">Details</span>
                            <span className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-white shrink-0" style={{ background: ORANGE }}>
                              <ArrowUpRight size={14} strokeWidth={2.5} />
                            </span>
                          </button>
                        )
                      )}
                    </div>

                    {/* Card preview visual */}
                    <div className="mt-2.5 aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/35 border border-white/15 relative">
                      <img
                        src={project.carouselThumbnail || project.thumbnail}
                        alt={project.title}
                        className="w-full h-full object-cover"
                        style={{ objectFit: (project.objectFit as "contain" | "cover") || "cover" }}
                        loading="lazy"
                      />
                    </div>

                    {/* Tech stack logos */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                      {project.tags.map((tag) => {
                        const logo = techLogo(tag);
                        if (!logo) return null;
                        return (
                          <img
                            key={tag}
                            src={logo.src}
                            alt={tag}
                            title={tag}
                            className={`h-6 w-6 sm:h-7 sm:w-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform hover:scale-110 ${
                              logo.invert ? "invert brightness-200" : ""
                            }`}
                            loading="lazy"
                          />
                        );
                      })}
                    </div>

                    {/* Card footer description */}
                    <p className="mt-2 text-sm sm:text-base text-white line-clamp-2 leading-relaxed">
                      {project.desc}
                    </p>
                  </motion.article>
                );
              })}
            </Reveal>
            </div>

            {/* Subtle deck pagination dots + left/right arrow controls */}
            <Reveal y={16} delay={0.14} className="mt-4 flex flex-col items-center justify-center gap-3.5">
              <div className="flex items-center justify-center gap-2">
                {PROJECTS.map((project, index) => (
                  <button
                    key={project.title}
                    type="button"
                    onClick={() => setActiveWorkIdx(index)}
                    aria-label={`Show ${project.title}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      activeWorkIdx === index ? "w-7 bg-[#FF5A1F]" : "w-2 bg-white/25 hover:bg-white/45"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={prevProject}
                  aria-label="Previous project"
                  className="liquid-glass-pill h-11 w-11 rounded-full text-white hover:brightness-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={18} strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={nextProject}
                  aria-label="Next project"
                  className="liquid-glass-pill h-11 w-11 rounded-full text-white hover:brightness-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={18} strokeWidth={2.2} />
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— GITHUB ACTIVITY ——— */}
        <section className="relative w-full py-10 sm:py-14 overflow-x-clip">
          <GithubActivity
            username="vedantwankhade123"
            profileUrl={SITE.socials.github}
            shellClassName={SHELL}
          />
        </section>

        {/* ——— ACHIEVEMENTS (bento) ——— */}
        <section id="achievements" className={`${SHELL} ${SECTION_Y}`}>
          <Reveal className="w-full mb-10 md:mb-14 text-center">
            <div className="flex items-center justify-center gap-2.5 sm:gap-3">
              <TypeTitle
                text="Achievements"
                className="sm:hidden text-[clamp(1.95rem,5.5vw,3.25rem)] font-bold tracking-tight text-white whitespace-nowrap"
              />
              <TypeTitle
                text={ACHIEVEMENTS.heading}
                className="hidden sm:inline-block text-[clamp(2.1rem,4vw,3.25rem)] font-bold tracking-tight text-white"
              />
              <SparkleStar size={28} color={ORANGE} className="shrink-0" />
            </div>
            <p className="mt-3 text-base sm:text-lg font-light leading-relaxed max-w-2xl mx-auto text-center" style={{ color: MUTED }}>
              {ACHIEVEMENTS.body}
            </p>
          </Reveal>

          {(() => {
            const hgxCert = {
              src: "/images/achievements/hgx.webp",
              title: "HackGenX — Consolation Prize",
              year: "2026",
            };
            const rppCert = {
              src: "/images/achievements/rpp.webp",
              title: "MACCS Research Poster — 3rd Rank",
              year: "2024",
            };

            const col1 = [
              { kind: "image" as const, data: hgxCert },
              { kind: "js-cert" as const },
            ];

            const col2 = [
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/hack.webp",
                  title: "HackGenX — Consolation Prize",
                  year: "2026",
                },
              },
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/gen.webp",
                  title: "HackGenX — Consolation Prize",
                  year: "2026",
                },
              },
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/coc.webp",
                  title: "Codorithm 2K25",
                  year: "2025",
                },
              },
            ];

            const col3 = [
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/circuitron.webp",
                  title: "Circuitron — 2nd Winner",
                  year: "2024",
                },
              },
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/cec.webp",
                  title: "Circuitron — 2nd Winner",
                  year: "2024",
                },
              },
              {
                kind: "image" as const,
                data: {
                  src: "/images/achievements/rac.webp",
                  title: "Rackathon",
                  year: "2024",
                },
              },
            ];

            const col4 = [
              { kind: "image" as const, data: rppCert },
              { kind: "python-cert" as const },
            ];

            const columns = [col1, col2, col3, col4];

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-start">
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-3 sm:gap-4">
                    {col.map((item, itemIdx) => {
                      if (item.kind === "js-cert") {
                        return (
                          <Reveal key="js-cert" delay={0.05} y={20}>
                            <button
                              type="button"
                              onClick={() => setBentoOpen(buildCertModal("js", CERTIFICATIONS.items[0].src))}
                              className="group relative flex flex-col justify-between w-full rounded-2xl p-5 sm:p-6 text-left transition-all duration-300 hover:scale-[1.02] shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_16px_40px_rgba(237,232,223,0.15)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EDE8DF]"
                              style={{ background: "#EDE8DF", minHeight: 190 }}
                            >
                              <div className="flex items-start justify-between gap-3 w-full">
                                <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#141414] leading-[1.12]">
                                  JavaScript
                                  <span className="block font-medium text-lg sm:text-xl text-[#333]">
                                    Basic
                                  </span>
                                </h4>
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#141414] text-[#EDE8DF] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105"
                                  aria-hidden
                                >
                                  <ArrowUpRight size={17} strokeWidth={2.4} />
                                </span>
                              </div>
                              <div className="mt-8 pt-3 border-t border-[#141414]/10">
                                <p className="text-[11px] font-bold tracking-wider uppercase text-[#141414]/60 mb-1">
                                  HackerRank Verified
                                </p>
                                <p className="text-xs sm:text-[13px] font-medium leading-snug text-[#141414]/80">
                                  Language fundamentals, algorithms, and DOM problem-solving.
                                </p>
                              </div>
                            </button>
                          </Reveal>
                        );
                      }

                      if (item.kind === "python-cert") {
                        return (
                          <Reveal key="python-cert" delay={0.08} y={20}>
                            <button
                              type="button"
                              onClick={() => setBentoOpen(buildCertModal("python", CERTIFICATIONS.items[1].src))}
                              className="group relative flex flex-col justify-between w-full rounded-2xl p-5 sm:p-6 text-left transition-all duration-300 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
                              style={{ background: "#FF6B2C", minHeight: 190 }}
                            >
                              <div className="flex items-start justify-between gap-3 w-full">
                                <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white leading-[1.12]">
                                  Python
                                  <span className="block font-medium text-lg sm:text-xl text-white/90">
                                    Programming
                                  </span>
                                </h4>
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#FF6B2C] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105"
                                  aria-hidden
                                >
                                  <ArrowUpRight size={17} strokeWidth={2.4} />
                                </span>
                              </div>
                              <div className="mt-8 pt-3 border-t border-white/20">
                                <p className="text-[11px] font-bold tracking-wider uppercase text-white/70 mb-1">
                                  Udemy Verified
                                </p>
                                <p className="text-xs sm:text-[13px] font-medium leading-snug text-white/90">
                                  Data structures, object-oriented concepts, and clean coding.
                                </p>
                              </div>
                            </button>
                          </Reveal>
                        );
                      }

                      const tile = item.data;
                      return (
                        <Reveal
                          key={tile.src}
                          delay={Math.min((colIdx * 2 + itemIdx) * 0.03, 0.24)}
                          y={20}
                        >
                          <button
                            type="button"
                            onClick={() => setBentoOpen(enrichAchievementModal(tile))}
                            className={`group relative flex flex-col w-full overflow-hidden rounded-2xl bg-gradient-to-b ${bentoCardTheme(
                              tile.title
                            )} p-2.5 sm:p-3 shadow-[0_18px_45px_rgba(0,0,0,0.45)] text-left transition-transform duration-300 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]/70 cursor-pointer`}
                          >
                            <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
                              <div className="min-w-0">
                                <h4 className="text-base sm:text-lg font-bold text-white leading-snug tracking-tight">
                                  {tile.title}
                                </h4>
                              </div>
                              <span
                                className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-sm transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105"
                                aria-hidden
                              >
                                <ArrowUpRight size={14} strokeWidth={2.4} />
                              </span>
                            </div>
                            <div className="mt-2 w-full overflow-hidden rounded-2xl border border-white/15 bg-black/30">
                              <img
                                src={tile.src}
                                alt={tile.title}
                                className="block w-full h-auto rounded-[inherit]"
                                loading="lazy"
                              />
                            </div>
                          </button>
                        </Reveal>
                      );
                    })}
                  </div>
                ))}
              </div>
            );
          })()}
        </section>

        {/* ——— FOOTER CTA ——— */}
        <section className={`${SHELL} pb-10`}>
          <Reveal y={36}>
            <div className="relative min-h-[240px] sm:min-h-[280px] flex items-center justify-center">
              <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-14 md:py-16 text-center max-w-3xl mx-auto">
                <SparkleStar size={30} color={ORANGE} className="absolute top-4 right-4 sm:top-6 sm:right-8 pointer-events-none" />
                <h2 className="text-[clamp(1.45rem,5.5vw,3.25rem)] font-bold tracking-tight text-white leading-[1.08]">
                  <span className="whitespace-nowrap">Let’s build something</span>
                  <br />
                  <span className="font-light text-white/85 whitespace-nowrap">impactful together.</span>
                </h2>
                <div className="relative mt-7 flex flex-wrap gap-3 justify-center items-center">
                  <PillButton href={SITE.email}>Contact me</PillButton>
                  <PillButton variant="ghost" onClick={() => setResumeOpen(true)}>
                    Resume
                  </PillButton>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ——— SITE FOOTER ——— */}
        <footer className="relative overflow-hidden">
          {/* Ambient tech stack logos — large, bottom-aligned, behind the orange gradient */}
          <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
            {[
              {
                name: "React",
                src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
                className: "bottom-[10%] sm:bottom-[14%] left-[2%] sm:left-[3%] w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32",
                rotate: -12,
                opacity: 0.45,
              },
              {
                name: "TypeScript",
                src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
                className: "-bottom-[4%] sm:-bottom-[6%] left-[14%] sm:left-[12%] w-14 h-14 sm:w-24 sm:h-24 md:w-28 md:h-28 hidden sm:block",
                rotate: 10,
                opacity: 0.42,
              },
              {
                name: "Tailwind CSS",
                src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
                className: "bottom-[6%] sm:bottom-[8%] left-[23%] w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 hidden md:block",
                rotate: -6,
                opacity: 0.36,
              },
              {
                name: "GitHub",
                src: "https://cdn.simpleicons.org/github/FFFFFF",
                className: "bottom-[6%] sm:bottom-[8%] right-[23%] w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 hidden md:block",
                rotate: 8,
                opacity: 0.32,
              },
              {
                name: "Node.js",
                src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
                className: "-bottom-[4%] sm:-bottom-[6%] right-[14%] sm:right-[12%] w-14 h-14 sm:w-24 sm:h-24 md:w-28 md:h-28 hidden sm:block",
                rotate: 6,
                opacity: 0.44,
              },
              {
                name: "Python",
                src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
                className: "bottom-[10%] sm:bottom-[14%] right-[2%] sm:right-[3%] w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32",
                rotate: -6,
                opacity: 0.46,
              },
            ].map((logo, idx) => (
              <motion.img
                key={logo.name}
                src={logo.src}
                alt=""
                loading="lazy"
                className={`absolute object-contain ${logo.className}`}
                style={{ opacity: logo.opacity, rotate: logo.rotate }}
                animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                transition={{ duration: 4.5 + idx * 0.4, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </div>
          <div
            className="absolute inset-0 z-[1] pointer-events-none"
            style={{
              background: `linear-gradient(to top, ${ORANGE}88 0%, ${ORANGE}44 32%, transparent 68%), radial-gradient(ellipse 80% 55% at 50% 100%, ${ORANGE}55, transparent 72%)`,
            }}
          />

          <div className="relative z-10">
            <NameSpotlight name={SITE.fullName} />

            <div className={`${SHELL} pb-14 md:pb-20 pt-8 sm:pt-10 md:pt-4`}>
              <div className="text-center">
                <p
                  className="mx-auto max-w-[22rem] sm:max-w-xl text-base sm:text-lg font-light leading-relaxed text-balance"
                  style={{ color: MUTED }}
                >
                  {FOOTER.blurb[0]}{" "}
                  <br className="hidden sm:inline" />
                  {FOOTER.blurb[1]}
                </p>
              </div>

              <div className="mt-10 sm:mt-12 flex flex-col items-center gap-6 text-center">
                <div className="order-2 sm:order-1 flex items-center justify-center gap-6">
                  <a href={SITE.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-white/70 hover:text-white transition-colors">
                    <Linkedin size={22} />
                  </a>
                  <a href={SITE.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-white/70 hover:text-white transition-colors">
                    <Github size={22} />
                  </a>
                  <a href={SITE.socials.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="text-white/70 hover:text-white transition-colors">
                    <Youtube size={22} />
                  </a>
                  <a href={SITE.socials.email} aria-label="Email" className="text-white/70 hover:text-white transition-colors">
                    <Mail size={22} />
                  </a>
                </div>
                <div className="order-3 sm:order-2 translate-y-4 sm:translate-y-0">
                  <PillButton
                    variant="glass"
                    onClick={() => setResumeOpen(true)}
                  >
                    Resume
                  </PillButton>
                </div>
                <p
                  className="order-1 sm:order-3 text-sm sm:text-base font-light text-center"
                  style={{ color: MUTED }}
                >
                  © {new Date().getFullYear()} {SITE.fullName}. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Project quick modal from arc */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              className="w-full max-w-2xl overflow-hidden rounded-t-3xl sm:rounded-3xl shadow-[0_32px_80px_rgba(0,0,0,0.75)]"
              style={{
                background:
                  (
                    {
                      "Brown AI":
                        "linear-gradient(155deg, #10254A 0%, #111A2E 42%, #0B0D12 100%)",
                      "Ekdanta – E-commerce Website":
                        "linear-gradient(155deg, #35261B 0%, #1E1712 45%, #0F0D0B 100%)",
                      "Engineering Project Hub":
                        "linear-gradient(155deg, #361B0E 0%, #1B130F 45%, #0D0D0D 100%)",
                      "NeuCV – Resume Builder":
                        "linear-gradient(155deg, #22293F 0%, #151824 45%, #0D0E12 100%)",
                    } as Record<string, string>
                  )[selectedProject.title] ??
                  "linear-gradient(155deg, #1E1E1E 0%, #121212 100%)",
              }}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-2 pt-2">
                <div className="brown-compact-visual aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-lg">
                  <ProjectVisual project={selectedProject} />
                </div>
              </div>
              <div className="p-4 pb-9 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight truncate">{selectedProject.title}</h3>
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Mobile: GitHub button to the left of close */}
                    {selectedProject.githubUrl &&
                      selectedProject.githubUrl !== "unavailable" &&
                      selectedProject.githubUrl !== "#" &&
                      (selectedProject.githubUrl === "private" ? (
                        <button
                          type="button"
                          onClick={() =>
                            alert("This is a private live project — source code access isn't available.")
                          }
                          className="sm:hidden liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white cursor-pointer transition-transform active:scale-[0.98]"
                        >
                          <Github size={14} aria-hidden="true" />
                          <span>GitHub</span>
                        </button>
                      ) : (
                        <a
                          href={selectedProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sm:hidden liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-transform active:scale-[0.98]"
                        >
                          <Github size={14} aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      ))}

                    {/* Desktop: Visit / Site Unavailable next to close */}
                    {selectedProject.liveUrl && selectedProject.liveUrl !== "not_live" ? (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0D0D0D] pl-3.5 pr-1 py-1 text-sm sm:text-base font-semibold leading-none shadow-md hover:scale-105 transition-transform"
                      >
                        <span className="leading-none">Live Demo</span>
                        <span
                          className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-white shrink-0"
                          style={{ background: ORANGE }}
                        >
                          <ArrowUpRight size={14} strokeWidth={2.5} />
                        </span>
                      </a>
                    ) : (
                      <span className="hidden sm:inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] text-white/45 text-xs sm:text-sm font-semibold px-3.5 py-1 cursor-not-allowed">
                        Site Unavailable
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      aria-label="Close"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-base font-light leading-relaxed text-center text-white text-balance">
                  {selectedProject.desc}
                </p>
                <div
                  className={`mt-4 flex items-center gap-4 sm:gap-5 ${
                    selectedProject.tags.length > 4
                      ? "flex-nowrap overflow-x-auto scrollbar-hide pb-1 justify-start sm:justify-center"
                      : "flex-wrap justify-center"
                  }`}
                >
                  {selectedProject.tags.map((tag) => {
                    const logo = techLogo(tag);
                    return (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white/90 shrink-0 whitespace-nowrap"
                      >
                        {logo && (
                          <img
                            src={logo.src}
                            alt=""
                            className={`h-4 w-4 sm:h-5 sm:w-5 object-contain shrink-0 ${logo.invert ? "invert" : ""}`}
                            loading="lazy"
                          />
                        )}
                        <span className="leading-none">{tag}</span>
                      </span>
                    );
                  })}
                </div>
                <ProjectHighlights project={selectedProject} />
                <ProjectActions project={selectedProject} hideVisit className="hidden sm:flex justify-center" />
                {selectedProject.liveUrl && selectedProject.liveUrl !== "not_live" ? (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sm:hidden relative mt-4 inline-flex w-full items-center justify-center rounded-full bg-white text-[#0D0D0D] px-12 py-2 h-12 text-lg font-semibold leading-none shadow-md transition-transform active:scale-[0.98]"
                  >
                    <span className="truncate">Live Demo</span>
                    <span
                      className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full text-white shrink-0"
                      style={{ background: ORANGE }}
                    >
                      <ArrowUpRight size={16} strokeWidth={2.5} />
                    </span>
                  </a>
                ) : (
                  <span className="sm:hidden mt-4 inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/45 text-base font-semibold px-5 h-12 cursor-not-allowed">
                    Site Unavailable
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brown AI Multi-Provider Modal */}
      <AnimatePresence>
        {providersModalOpen && (
          <motion.div
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProvidersModalOpen(false)}
          >
            <motion.div
              className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
              style={{ background: BG_ELEV }}
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: easeOut }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-white/10 bg-white/[0.02]">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Brown AI Supported Providers
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm font-light text-[#A0A0A0]">
                    Run downloaded local models offline or connect optional cloud providers with your own API keys. Endpoint compatibility depends on the model and runtime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProvidersModalOpen(false)}
                  className="rounded-full p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Providers Grid */}
              <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BROWN_AI_PROVIDERS.map((provider) => (
                    <div
                      key={provider.name}
                      className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[#FF5A1F]/50 hover:bg-white/[0.06] transition-all duration-200 group"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0A0A0A] p-2.5 group-hover:border-[#FF5A1F]/50 transition-colors">
                        <img
                          src={provider.src}
                          alt={provider.name}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate group-hover:text-[#FF5A1F] transition-colors">
                          {provider.name}
                        </p>
                        <p className="text-xs text-[#A0A0A0] truncate">
                          {provider.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Work Navigation Arrows in bottom-left */}
      {/* Resume Bottom Sheet (Direct resume document + floating right controls) */}
      <AnimatePresence>
        {resumeOpen && (
          <>
            {/* Blurred Backdrop */}
            <motion.div
              key="resume-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setResumeOpen(false)}
              className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md cursor-pointer"
              aria-label="Close resume overlay"
            />

            {/* Desktop Only: Floating Controls on the right side */}
            <div className="hidden sm:flex fixed right-3 sm:right-6 lg:right-8 top-1/2 -translate-y-1/2 z-[140] flex-col items-center gap-2.5 sm:gap-3 pointer-events-auto">
              {/* Scroll Up */}
              <button
                type="button"
                onClick={() =>
                  resumeScrollRef.current?.scrollBy({ top: -360, behavior: "smooth" })
                }
                title="Scroll up"
                aria-label="Scroll up resume"
                className="group liquid-glass-pill flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white transition-all hover:brightness-110 hover:scale-110 active:scale-95 cursor-pointer"
              >
                <ChevronUp size={22} className="transition-transform group-hover:-translate-y-0.5" />
              </button>

              {/* Scroll Down */}
              <button
                type="button"
                onClick={() =>
                  resumeScrollRef.current?.scrollBy({ top: 360, behavior: "smooth" })
                }
                title="Scroll down"
                aria-label="Scroll down resume"
                className="group liquid-glass-pill flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white transition-all hover:brightness-110 hover:scale-110 active:scale-95 cursor-pointer"
              >
                <ChevronDown size={22} className="transition-transform group-hover:translate-y-0.5" />
              </button>

              {/* Subtle divider line */}
              <div className="w-6 h-[1px] bg-white/20 my-0.5" />

              {/* Maximize / Expand (Half Mode) */}
              <button
                type="button"
                onClick={() => setResumeFit(false)}
                title="Expand / Half view (scrollable)"
                aria-label="Expand resume to half view"
                className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer ${
                  !resumeFit
                    ? "bg-[#FF5A1F] border border-[#FF5A1F] shadow-[0_8px_24px_rgba(255,90,31,0.4)] text-white scale-105"
                    : "liquid-glass-pill text-white/85 hover:text-white hover:brightness-110"
                }`}
              >
                <Maximize2 size={19} />
              </button>

              {/* Minimize (Fit to Screen) */}
              <button
                type="button"
                onClick={() => setResumeFit(true)}
                title="Minimize / Fit entire resume in viewport"
                aria-label="Fit entire resume in viewport"
                className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer ${
                  resumeFit
                    ? "bg-[#FF5A1F] border border-[#FF5A1F] shadow-[0_8px_24px_rgba(255,90,31,0.4)] text-white scale-105"
                    : "liquid-glass-pill text-white/85 hover:text-white hover:brightness-110"
                }`}
              >
                <Minimize2 size={19} />
              </button>

              {/* Download PDF */}
              <a
                href={RESUME_PATH}
                download
                title="Download Resume PDF"
                aria-label="Download Resume PDF"
                className="liquid-glass-pill flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white/90 transition-all hover:text-white hover:brightness-110 active:scale-95 cursor-pointer"
              >
                <Download size={18} />
              </a>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setResumeOpen(false)}
                title="Close (Esc)"
                aria-label="Close Resume"
                className="liquid-glass-pill flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white/90 transition-all hover:text-white hover:brightness-110 active:scale-95 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Desktop Only: Bottom Sheet */}
            <div className="hidden sm:flex fixed inset-x-0 bottom-0 z-[132] justify-center pointer-events-none px-4 sm:px-8">
              <motion.div
                key="resume-sheet"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{
                  type: "spring",
                  damping: 32,
                  stiffness: 300,
                  mass: 0.9,
                }}
                className={`pointer-events-auto relative w-full max-w-3xl lg:max-w-4xl flex flex-col items-center overflow-hidden transition-[height] duration-500 ease-out ${
                  resumeFit
                    ? "h-[92vh] sm:h-[94vh]"
                    : "h-[68vh] sm:h-[72vh]"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {resumeFit ? (
                  /* Fit Mode: Sized to fit completely within viewport height */
                  <div className="w-full h-full flex items-center justify-center overflow-hidden pb-4">
                    <img
                      src="/resume/resume-preview.webp"
                      alt="Vedant Wankhade Resume"
                      className="max-h-full max-w-full w-auto h-auto object-contain rounded-t-2xl shadow-[0_-20px_70px_rgba(0,0,0,0.9)] bg-white select-none pointer-events-auto border border-white/10"
                      style={{ aspectRatio: "612 / 792" }}
                    />
                  </div>
                ) : (
                  /* Default Mode: Large, generous half view with natural aspect ratio and smooth scrolling */
                  <div
                    ref={resumeScrollRef}
                    className="w-full h-full overflow-y-auto overflow-x-hidden flex flex-col items-center scroll-smooth rounded-t-2xl px-2 scrollbar-hide [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    <img
                      src="/resume/resume-preview.webp"
                      alt="Vedant Wankhade Resume"
                      className="w-full max-w-[760px] h-auto shrink-0 object-contain rounded-t-2xl shadow-[0_-25px_80px_rgba(0,0,0,0.95)] bg-white select-none pointer-events-auto border-t border-x border-white/15"
                      style={{ aspectRatio: "612 / 792" }}
                    />
                  </div>
                )}
              </motion.div>
            </div>

            {/* Mobile Only: Vertically Centered with Top Controls Bar and All Rounded Corners */}
            <div className="sm:hidden fixed inset-0 z-[132] flex flex-col items-center justify-center p-3 pointer-events-none">
              <motion.div
                key="resume-modal-mobile"
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 14 }}
                transition={{ duration: 0.28, ease: easeOut }}
                className="pointer-events-auto w-full max-w-[365px] flex flex-col items-center"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Top Controls Bar */}
                <div className="liquid-glass-pill mb-2.5 flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5">
                  {/* Scroll Up */}
                  <button
                    type="button"
                    onClick={() =>
                      mobileResumeScrollRef.current?.scrollBy({ top: -260, behavior: "smooth" })
                    }
                    title="Scroll up"
                    aria-label="Scroll up resume"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 border border-white/15 text-white hover:bg-black/50 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronUp size={18} strokeWidth={2.2} />
                  </button>

                  {/* Scroll Down */}
                  <button
                    type="button"
                    onClick={() =>
                      mobileResumeScrollRef.current?.scrollBy({ top: 260, behavior: "smooth" })
                    }
                    title="Scroll down"
                    aria-label="Scroll down resume"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 border border-white/15 text-white hover:bg-black/50 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronDown size={18} strokeWidth={2.2} />
                  </button>

                  {/* Divider */}
                  <div className="w-[1px] h-4 bg-white/30 mx-0.5" />

                  {/* Maximize / Expand (Scroll Mode) */}
                  <button
                    type="button"
                    onClick={() => setResumeFit(false)}
                    title="Expand / Scrollable view"
                    aria-label="Expand resume view"
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer ${
                      !resumeFit
                        ? "bg-[#FF5A1F] text-white shadow-sm"
                        : "bg-black/35 border border-white/15 text-white hover:bg-black/50"
                    }`}
                  >
                    <Maximize2 size={15} strokeWidth={2.2} />
                  </button>

                  {/* Minimize (Fit to Viewport) */}
                  <button
                    type="button"
                    onClick={() => setResumeFit(true)}
                    title="Fit entire resume in view"
                    aria-label="Fit resume in view"
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer ${
                      resumeFit
                        ? "bg-[#FF5A1F] text-white shadow-sm"
                        : "bg-black/35 border border-white/15 text-white hover:bg-black/50"
                    }`}
                  >
                    <Minimize2 size={15} strokeWidth={2.2} />
                  </button>

                  {/* Divider */}
                  <div className="w-[1px] h-4 bg-white/30 mx-0.5" />

                  {/* Download PDF */}
                  <a
                    href={RESUME_PATH}
                    download
                    title="Download Resume PDF"
                    aria-label="Download Resume PDF"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 border border-white/15 text-white hover:bg-black/50 active:scale-95 transition-all cursor-pointer"
                  >
                    <Download size={15} strokeWidth={2.2} />
                  </a>

                  {/* Close */}
                  <button
                    type="button"
                    onClick={() => setResumeOpen(false)}
                    title="Close"
                    aria-label="Close Resume"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/80 border border-red-400/50 text-white hover:bg-red-500 active:scale-95 transition-all cursor-pointer"
                  >
                    <X size={16} strokeWidth={2.4} />
                  </button>
                </div>

                {/* Resume Card — All Corners Rounded (Top & Bottom), Vertically Centered */}
                <div
                  className={`w-full overflow-hidden rounded-2xl border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.95)] bg-white transition-[height] duration-300 ease-out ${
                    resumeFit ? "h-[74vh] max-h-[620px]" : "h-[72vh] max-h-[580px]"
                  }`}
                >
                  {resumeFit ? (
                    <div className="w-full h-full flex items-center justify-center p-1.5 bg-white rounded-2xl overflow-hidden">
                      <img
                        src="/resume/resume-preview.webp"
                        alt="Vedant Wankhade Resume"
                        className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl select-none"
                        style={{ aspectRatio: "612 / 792" }}
                      />
                    </div>
                  ) : (
                    <div
                      ref={mobileResumeScrollRef}
                      className="w-full h-full overflow-y-auto overflow-x-hidden flex flex-col items-center scroll-smooth rounded-2xl bg-white scrollbar-hide [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      <img
                        src="/resume/resume-preview.webp"
                        alt="Vedant Wankhade Resume"
                        className="w-full h-auto shrink-0 object-contain rounded-2xl select-none"
                        style={{ aspectRatio: "612 / 792" }}
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Achievement & certification lightbox — bottom sheet on mobile matching project modal, centered on desktop */}
      <AnimatePresence>
        {bentoOpen && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-8 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBentoOpen(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.3, ease: easeOut }}
              className={
                bentoOpen.imageOnly && !bentoOpen.skills?.length
                  ? "relative w-full sm:w-auto sm:max-w-4xl sm:max-h-[80vh]"
                  : isBentoPortrait
                    ? "relative w-full sm:max-w-3xl"
                    : bentoOpen.skills?.length
                      ? "relative w-full sm:max-w-[500px]"
                      : "relative w-full sm:w-fit sm:min-w-[360px] sm:max-w-[min(92vw,520px)]"
              }
              role="dialog"
              aria-modal="true"
              aria-label={bentoOpen.title}
              onClick={(e) => e.stopPropagation()}
            >
              {bentoOpen.imageOnly && !bentoOpen.skills?.length ? (
                <div
                  className="relative w-full overflow-hidden rounded-t-3xl sm:rounded-none shadow-[0_32px_80px_rgba(0,0,0,0.75)] sm:shadow-none sm:!bg-transparent"
                  style={{
                    backgroundImage: bentoModalGradient(bentoOpen.title),
                    backgroundRepeat: "no-repeat",
                    backgroundOrigin: "border-box",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setBentoOpen(null)}
                    className="hidden sm:inline-flex absolute top-3 right-3 z-10 h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white/85 border border-white/20 hover:text-white hover:bg-black/80 transition-colors cursor-pointer"
                    aria-label="Close"
                    autoFocus
                  >
                    <X size={18} />
                  </button>
                  <div className="px-3 pt-3 sm:p-0">
                    <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 sm:border-0 bg-black/40 sm:bg-transparent shadow-lg sm:shadow-none">
                      <img
                        src={bentoOpen.src}
                        alt={bentoOpen.title}
                        className="block max-w-full max-h-[62vh] sm:max-h-[80vh] w-full sm:w-auto mx-auto object-contain bg-white sm:bg-transparent"
                      />
                    </div>
                  </div>
                  <div className="sm:hidden flex items-start justify-between gap-3 px-4 pt-5 pb-10">
                    <BentoModalDetails item={bentoOpen} onClose={() => setBentoOpen(null)} />
                  </div>
                </div>
              ) : (
                <div
                  className={`overflow-hidden rounded-t-3xl sm:rounded-3xl shadow-[0_32px_80px_rgba(0,0,0,0.75)] sm:shadow-none ${
                    isBentoPortrait ? "sm:flex sm:flex-row sm:items-stretch" : ""
                  }`}
                  style={{
                    backgroundImage: bentoModalGradient(bentoOpen.title),
                    backgroundRepeat: "no-repeat",
                    backgroundOrigin: "border-box",
                  }}
                >
                  <div
                    className={
                      isBentoPortrait
                        ? "px-3 pt-3 sm:p-3 sm:pr-0 sm:shrink-0 sm:flex sm:items-center"
                        : "px-3 pt-3 sm:p-2.5 sm:pb-0"
                    }
                  >
                    <div
                      className={`${
                        bentoOpen.skills?.length && !isBentoPortrait ? "w-full" : "w-fit max-w-full mx-auto"
                      } overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-lg`}
                    >
                      <img
                        src={bentoOpen.src}
                        alt={bentoOpen.title}
                        onLoad={(e) =>
                          setIsBentoPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)
                        }
                        className={
                          isBentoPortrait
                            ? "block w-auto h-auto max-w-full max-h-[52vh] sm:max-h-[72vh] object-contain rounded-2xl"
                            : bentoOpen.skills?.length
                              ? "block w-full h-auto max-h-[52vh] sm:max-h-[42vh] object-contain bg-white rounded-2xl"
                              : "block w-full sm:w-auto h-auto max-w-full max-h-[52vh] sm:max-h-[54vh] object-contain rounded-2xl"
                        }
                      />
                    </div>
                  </div>
                  <div
                    className={`flex items-start justify-between gap-3 px-4 pt-5 pb-10 sm:px-5 sm:py-3.5 ${
                      isBentoPortrait ? "sm:flex-1 sm:p-6" : ""
                    }`}
                  >
                    <BentoModalDetails item={bentoOpen} onClose={() => setBentoOpen(null)} showDesktopClose />
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
