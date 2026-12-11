import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowUpRight, Flame, Play, RotateCcw, Trophy, X } from "lucide-react";
import { AnimatePresence, motion, useInView } from "framer-motion";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResponse {
  total?: Record<string, number>;
  contributions?: ContributionDay[];
}

interface GridPoint {
  x: number;
  y: number;
}

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "#19191B",
  1: "#4D1E0E",
  2: "#8F3312",
  3: "#D9480F",
  4: "#FF5A1F",
};

const LEVEL_POINTS: Record<0 | 1 | 2 | 3 | 4, number> = {
  0: 0,
  1: 10,
  2: 20,
  3: 35,
  4: 50,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DIR_VECTORS: Record<Direction, GridPoint> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};
const OPPOSITE_DIR: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

function keyOf(x: number, y: number) {
  return `${x},${y}`;
}

export function GithubActivity({
  username = "vedantwankhade123",
  profileUrl = "https://github.com/vedantwankhade123",
  shellClassName = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12",
}: {
  username?: string;
  profileUrl?: string;
  shellClassName?: string;
}) {
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { once: false, amount: 0.15 });
  const [mobileQuarter, setMobileQuarter] = useState<number>(3);
  const [tappedDay, setTappedDay] = useState<ContributionDay | null>(null);

  // Snake game state
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState<"lost" | "won" | null>(null);
  const [snake, setSnake] = useState<GridPoint[]>([]);
  const [dir, setDir] = useState<Direction>("RIGHT");
  const dirRef = useRef<Direction>("RIGHT");
  const nextDirRef = useRef<Direction>("RIGHT");
  const [eatenKeys, setEatenKeys] = useState<Set<string>>(() => new Set());
  const [bonusCell, setBonusCell] = useState<GridPoint | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const lastEatTimeRef = useRef<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem("gh_snake_best") || "0");
    } catch {
      return 0;
    }
  });
  const [floatingTip, setFloatingTip] = useState<{ id: number; text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);

    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ContributionsResponse>;
      })
      .then((data) => {
        const list = Array.isArray(data.contributions) ? data.contributions : [];
        setDays(list);
        const lastYearTotal =
          data.total?.lastYear ?? list.reduce((acc, item) => acc + (item.count || 0), 0);
        setTotal(lastYearTotal);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [username]);

  const { weeks, monthLabels, activeCount } = useMemo(() => {
    if (!days.length) {
      return {
        weeks: [] as (ContributionDay | null)[][],
        monthLabels: [] as { label: string; col: number }[],
        activeCount: 0,
      };
    }

    const firstDate = new Date(`${days[0].date}T00:00:00`);
    const leadingEmpty = firstDate.getDay();
    const padded: (ContributionDay | null)[] = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...days,
    ];

    const cols: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }

    const labels: { label: string; col: number }[] = [];
    let lastMonth = -1;
    cols.forEach((col, colIdx) => {
      const firstValid = col.find((d) => d !== null);
      if (!firstValid) return;
      const month = new Date(`${firstValid.date}T00:00:00`).getMonth();
      if (month !== lastMonth) {
        if (labels.length === 0 || colIdx - labels[labels.length - 1].col >= 3) {
          labels.push({ label: MONTHS[month], col: colIdx });
        }
        lastMonth = month;
      }
    });

    const active = days.filter((d) => d.level > 0).length;
    return { weeks: cols, monthLabels: labels, activeCount: active };
  }, [days]);

  const colsCount = weeks.length || 53;

  const { mobileQuarters, mobileWeeks, mobileMonthLabels } = useMemo(() => {
    if (!weeks.length) {
      return {
        mobileQuarters: [] as { label: string; weeks: (ContributionDay | null)[][] }[],
        mobileWeeks: [] as (ContributionDay | null)[][],
        mobileMonthLabels: [] as { label: string; col: number }[],
      };
    }

    const len = weeks.length;
    const ranges: [number, number][] = [
      [0, Math.max(0, len - 39)],
      [Math.max(0, len - 39), Math.max(0, len - 26)],
      [Math.max(0, len - 26), Math.max(0, len - 13)],
      [Math.max(0, len - 13), len],
    ];
    const quarters = ranges
      .map(([start, end], qIdx) => {
        const slice = weeks.slice(start, end);
        const flat = slice.flat().filter((d): d is ContributionDay => d !== null);
        const firstM = flat[0] ? MONTHS[new Date(`${flat[0].date}T00:00:00`).getMonth()] : "";
        const lastM = flat[flat.length - 1]
          ? MONTHS[new Date(`${flat[flat.length - 1].date}T00:00:00`).getMonth()]
          : "";
        const label = firstM && lastM && firstM !== lastM ? `${firstM}–${lastM}` : firstM || `Q${qIdx + 1}`;
        return { label, weeks: slice };
      })
      .filter((q) => q.weeks.length > 0);

    const safeIdx = Math.min(mobileQuarter, Math.max(0, quarters.length - 1));
    const slice = quarters[safeIdx]?.weeks ?? [];
    const labels: { label: string; col: number }[] = [];
    let lastMonth = -1;
    slice.forEach((col, colIdx) => {
      const firstValid = col.find((d) => d !== null);
      if (!firstValid) return;
      const month = new Date(`${firstValid.date}T00:00:00`).getMonth();
      if (month !== lastMonth) {
        if (labels.length === 0 || colIdx - labels[labels.length - 1].col >= 2) {
          labels.push({ label: MONTHS[month], col: colIdx });
        }
        lastMonth = month;
      }
    });
    return { mobileQuarters: quarters, mobileWeeks: slice, mobileMonthLabels: labels };
  }, [weeks, mobileQuarter]);

  const spawnBonus = useCallback(
    (occupied: Set<string>, eaten: Set<string>) => {
      const candidates: GridPoint[] = [];
      for (let x = 0; x < colsCount; x++) {
        for (let y = 0; y < 7; y++) {
          const k = keyOf(x, y);
          if (!occupied.has(k) && (!eaten.has(k) || Math.random() < 0.25)) {
            candidates.push({ x, y });
          }
        }
      }
      if (!candidates.length) return null;
      return candidates[Math.floor(Math.random() * candidates.length)];
    },
    [colsCount],
  );

  const startGame = useCallback(() => {
    const startX = Math.max(2, Math.floor(colsCount / 4));
    const initialSnake: GridPoint[] = [
      { x: startX, y: 3 },
      { x: startX - 1, y: 3 },
    ];
    const occupied = new Set(initialSnake.map((p) => keyOf(p.x, p.y)));
    setSnake(initialSnake);
    setDir("RIGHT");
    dirRef.current = "RIGHT";
    nextDirRef.current = "RIGHT";
    setEatenKeys(new Set());
    setScore(0);
    setCombo(1);
    lastEatTimeRef.current = 0;
    setGameOver(null);
    setFloatingTip(null);
    setBonusCell(spawnBonus(occupied, new Set()));
    setGameActive(true);
  }, [colsCount, spawnBonus]);

  const stopGame = useCallback(() => {
    setGameActive(false);
    setGameOver(null);
    setFloatingTip(null);
  }, []);

  const changeDirection = useCallback((next: Direction) => {
    if (OPPOSITE_DIR[dirRef.current] === next) return;
    nextDirRef.current = next;
  }, []);

  // Keyboard controls while playing
  useEffect(() => {
    if (!gameActive || gameOver) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowUp: "UP",
        KeyW: "UP",
        ArrowDown: "DOWN",
        KeyS: "DOWN",
        ArrowLeft: "LEFT",
        KeyA: "LEFT",
        ArrowRight: "RIGHT",
        KeyD: "RIGHT",
      };
      const next = map[e.code];
      if (next) {
        e.preventDefault();
        changeDirection(next);
      } else if (e.code === "Escape") {
        stopGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameActive, gameOver, changeDirection, stopGame]);

  // Game tick loop
  useEffect(() => {
    if (!gameActive || gameOver || !weeks.length) return;
    const speedMs = Math.max(85, 145 - Math.min(combo * 6, 40));

    const timer = window.setInterval(() => {
      setSnake((prev) => {
        if (!prev.length) return prev;
        const activeDir = nextDirRef.current;
        dirRef.current = activeDir;
        setDir(activeDir);

        const vec = DIR_VECTORS[activeDir];
        const nx = (prev[0].x + vec.x + colsCount) % colsCount;
        const ny = (prev[0].y + vec.y + 7) % 7;
        const nextHead = { x: nx, y: ny };
        const headKey = keyOf(nx, ny);

        // Self-collision check (excluding tail tip unless growing)
        const bodySet = new Set(prev.slice(0, -1).map((p) => keyOf(p.x, p.y)));
        if (bodySet.has(headKey)) {
          setGameOver("lost");
          return prev;
        }

        const cell = weeks[nx]?.[ny] ?? null;
        const isBonus = bonusCell && bonusCell.x === nx && bonusCell.y === ny;
        const isFreshActive = Boolean(cell && cell.level > 0 && !eatenKeys.has(headKey));
        const grows = isBonus || isFreshActive;

        const nextSnake = grows ? [nextHead, ...prev] : [nextHead, ...prev.slice(0, -1)];

        if (isFreshActive || isBonus) {
          const now = Date.now();
          const withinCombo = lastEatTimeRef.current > 0 && now - lastEatTimeRef.current < 3600;
          const nextCombo = withinCombo ? Math.min(combo + 1, 8) : 1;
          lastEatTimeRef.current = now;
          setCombo(nextCombo);

          const basePts = isBonus ? 100 : LEVEL_POINTS[cell!.level];
          const gained = basePts * nextCombo;

          setScore((s) => {
            const updated = s + gained;
            if (updated > bestScore) {
              setBestScore(updated);
              try {
                localStorage.setItem("gh_snake_best", String(updated));
              } catch {
                // ignore storage errors
              }
            }
            return updated;
          });

          setFloatingTip({
            id: now,
            text: `+${gained}${nextCombo > 1 ? ` x${nextCombo}` : ""}`,
            x: ((nx + 0.5) / colsCount) * 100,
            y: ((ny + 0.5) / 7) * 100,
          });

          if (isFreshActive) {
            setEatenKeys((old) => {
              const nextSet = new Set(old);
              nextSet.add(headKey);
              if (activeCount > 0 && nextSet.size >= activeCount) {
                setGameOver("won");
              }
              return nextSet;
            });
          }

          if (isBonus) {
            const occupied = new Set(nextSnake.map((p) => keyOf(p.x, p.y)));
            setBonusCell(spawnBonus(occupied, eatenKeys));
          }
        }

        return nextSnake;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [gameActive, gameOver, weeks, colsCount, bonusCell, eatenKeys, combo, bestScore, activeCount, spawnBonus]);

  const formatTooltip = (day: ContributionDay) => {
    const d = new Date(`${day.date}T00:00:00`);
    const dateStr = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const noun = day.count === 1 ? "contribution" : "contributions";
    return `${day.count} ${noun} on ${dateStr}`;
  };

  // Build organic tapered viper SVG paths in grid coordinates (colsCount x 7)
  const snakeVisual = useMemo(() => {
    if (!gameActive || snake.length < 2) return null;

    // Split into contiguous segments with edge-stub points on wrap-around so body is never detached from head
    const chains: { pts: GridPoint[]; startGlobalIdx: number }[] = [];
    let currentPts: GridPoint[] = [snake[0]];
    let startIdx = 0;

    for (let i = 1; i < snake.length; i++) {
      const a = snake[i - 1];
      const b = snake[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
        currentPts.push(b);
      } else {
        // Add exit stub on `a`'s side
        const exitStub: GridPoint = {
          x: a.x + (Math.abs(dx) > 1 ? (dx > 0 ? -0.55 : 0.55) : 0),
          y: a.y + (Math.abs(dy) > 1 ? (dy > 0 ? -0.55 : 0.55) : 0),
        };
        currentPts.push(exitStub);
        chains.push({ pts: currentPts, startGlobalIdx: startIdx });

        // Start new chain with entry stub on `b`'s side
        const entryStub: GridPoint = {
          x: b.x + (Math.abs(dx) > 1 ? (dx > 0 ? 0.55 : -0.55) : 0),
          y: b.y + (Math.abs(dy) > 1 ? (dy > 0 ? 0.55 : -0.55) : 0),
        };
        currentPts = [entryStub, b];
        startIdx = i - 1;
      }
    }
    chains.push({ pts: currentPts, startGlobalIdx: startIdx });

    const head = snake[0];
    const headAngle =
      dir === "RIGHT" ? 0 : dir === "DOWN" ? 90 : dir === "LEFT" ? 180 : -90;

    return { chains, head, headAngle };
  }, [gameActive, snake, dir]);

  return (
    <div ref={containerRef} className="relative w-full pt-12 sm:pt-16 pb-10 sm:pb-14">
      <div className={`${shellClassName} relative z-10`}>
        <div className="relative z-10 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <h3 className="text-[clamp(2.1rem,4.6vw,3.5rem)] font-bold tracking-tight leading-[1.04]">
            <span className="text-[#FF5A1F] tabular-nums">
              {total !== null ? total.toLocaleString() : "—"}
            </span>{" "}
            <span className="text-white">contributions</span>
            <br />
            <span className="font-light text-white/85">in the last year</span>
          </h3>

          <p className="mt-3 max-w-md text-sm sm:text-base font-light text-white/60 leading-relaxed">
            A glimpse of my coding journey, building, learning and shipping consistently.
          </p>
        </motion.div>

        {/* Graph */}
        {loading ? (
          <div className="h-[136px] w-full rounded-xl bg-white/[0.03] animate-pulse flex items-center justify-center text-xs text-white/45">
            Loading live GitHub contributions...
          </div>
        ) : error || weeks.length === 0 ? (
          <div className="h-[120px] w-full rounded-xl border border-white/10 bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-center px-4">
            <p className="text-sm text-white/65">Unable to load live contribution graph right now.</p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#FF5A1F] hover:underline"
            >
              View contributions on GitHub ↗
            </a>
          </div>
        ) : (
          <>
            {/* Mobile Intelligent View (3-month chunks + larger crisp squares + tap tooltip) */}
            <div className="md:hidden">
              <div className="flex flex-col gap-2 mb-3">
                <div className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 text-[11px] font-medium">
                  {mobileQuarters.map((q, qIdx) => (
                    <button
                      key={`${q.label}-${qIdx}`}
                      type="button"
                      onClick={() => {
                        setMobileQuarter(qIdx);
                        setTappedDay(null);
                      }}
                      className={`rounded-full py-1 text-center transition-colors cursor-pointer ${
                        mobileQuarter === qIdx ? "bg-[#FF5A1F] text-white font-semibold" : "text-white/60 hover:text-white"
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                {tappedDay && (
                  <span className="text-[11px] text-white/75 text-center">
                    {formatTooltip(tappedDay)}
                  </span>
                )}
              </div>

              {/* Month labels row */}
              <div className="relative h-4 mb-1.5 ml-8">
                {mobileMonthLabels.map((m) => (
                  <span
                    key={`mob-${m.label}-${m.col}`}
                    className="absolute top-0 text-[11px] font-medium text-white/50"
                    style={{ left: `${(m.col / mobileWeeks.length) * 100}%` }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              <div className="flex items-stretch gap-2">
                <div className="grid grid-rows-7 gap-[4px] text-[10px] font-medium text-white/45 select-none w-6 shrink-0">
                  <span />
                  <span className="flex items-center">Mon</span>
                  <span />
                  <span className="flex items-center">Wed</span>
                  <span />
                  <span className="flex items-center">Fri</span>
                  <span />
                </div>

                <div
                  className="grid flex-1 gap-[4px]"
                  style={{ gridTemplateColumns: `repeat(${mobileWeeks.length}, minmax(0, 1fr))` }}
                >
                  {mobileWeeks.map((week, wIdx) => (
                    <motion.div
                      key={`mob-${mobileQuarter}-${wIdx}`}
                      initial={{ opacity: 0, scale: 0.72, y: 8 }}
                      animate={inView ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.72, y: 8 }}
                      transition={{
                        duration: 0.35,
                        delay: inView ? wIdx * 0.022 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="grid grid-rows-7 gap-[4px]"
                    >
                      {week.map((day, dIdx) =>
                        day ? (
                          <button
                            key={day.date}
                            type="button"
                            onClick={() => setTappedDay(day)}
                            aria-label={formatTooltip(day)}
                            className="aspect-square w-full rounded-[4px] cursor-pointer"
                            style={{
                              backgroundColor: LEVEL_COLORS[day.level],
                              boxShadow:
                                day.level === 0
                                  ? "inset 0 0 0 1px rgba(255,255,255,0.05)"
                                  : day.level >= 3
                                    ? "0 0 10px rgba(255, 90, 31, 0.38)"
                                    : undefined,
                            }}
                          />
                        ) : (
                          <div key={`mob-empty-${wIdx}-${dIdx}`} className="aspect-square w-full" />
                        ),
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop Full-Year Heatmap + Snake Game (unchanged) */}
            <div className="hidden md:block overflow-x-auto scrollbar-hide pb-1">
            <div className="min-w-[680px]">
              {/* Month labels row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.45, delay: inView ? 0.1 : 0 }}
                className="relative h-5 mb-1.5 ml-9"
              >
                {monthLabels.map((m) => (
                  <span
                    key={`${m.label}-${m.col}`}
                    className="absolute top-0 text-[11px] font-medium text-white/45"
                    style={{ left: `${(m.col / weeks.length) * 100}%` }}
                  >
                    {m.label}
                  </span>
                ))}
              </motion.div>

              <div className="flex items-stretch gap-2">
                {/* Weekday labels */}
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
                  transition={{ duration: 0.45 }}
                  className="grid grid-rows-7 gap-[3px] pr-1 text-[10px] font-medium text-white/40 select-none w-7 shrink-0"
                >
                  <span />
                  <span className="flex items-center">Mon</span>
                  <span />
                  <span className="flex items-center">Wed</span>
                  <span />
                  <span className="flex items-center">Fri</span>
                  <span />
                </motion.div>

                {/* Grid + Organic Viper SVG Overlay */}
                <div className="relative flex-1">
                  <div
                    className="grid w-full gap-[3px]"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {weeks.map((week, wIdx) => (
                      <motion.div
                        key={wIdx}
                        initial={{ opacity: 0, scale: 0.72, y: 10 }}
                        animate={
                          inView
                            ? { opacity: 1, scale: 1, y: 0 }
                            : { opacity: 0, scale: 0.72, y: 10 }
                        }
                        transition={{
                          duration: 0.42,
                          delay: inView ? wIdx * 0.013 : 0,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="grid grid-rows-7 gap-[3px]"
                      >
                        {week.map((day, dIdx) => {
                          if (!day) return <div key={`empty-${wIdx}-${dIdx}`} className="aspect-square w-full" />;
                          const cellKey = keyOf(wIdx, dIdx);
                          const isEaten = gameActive && eatenKeys.has(cellKey);
                          const isBonus = gameActive && bonusCell?.x === wIdx && bonusCell?.y === dIdx;
                          const bg = isBonus
                            ? "#FFF3E6"
                            : isEaten
                              ? "#121214"
                              : LEVEL_COLORS[day.level];

                          return (
                            <div
                              key={day.date}
                              title={formatTooltip(day)}
                              className={`aspect-square w-full rounded-[3px] transition-all duration-150 ${
                                isBonus ? "animate-pulse scale-110" : "hover:scale-125 hover:z-10"
                              }`}
                              style={{
                                backgroundColor: bg,
                                boxShadow: isBonus
                                  ? "0 0 12px rgba(255, 160, 90, 0.9)"
                                  : isEaten || day.level === 0
                                    ? "inset 0 0 0 1px rgba(255,255,255,0.04)"
                                    : day.level >= 3
                                      ? "0 0 8px rgba(255, 90, 31, 0.25)"
                                      : undefined,
                              }}
                            />
                          );
                        })}
                      </motion.div>
                    ))}
                  </div>

                  {/* Shaded Copper-Orange Viper SVG Overlay */}
                  {gameActive && snakeVisual && (
                    <svg
                      viewBox={`0 0 ${colsCount} 7`}
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full z-20 overflow-visible"
                    >
                      <defs>
                        <linearGradient id="viperHeadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#FF9657" />
                          <stop offset="65%" stopColor="#FF5A1F" />
                          <stop offset="100%" stopColor="#D9480F" />
                        </linearGradient>
                        <filter id="viperShadow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="0.16" stdDeviation="0.18" floodColor="#000000" floodOpacity="0.7" />
                        </filter>
                      </defs>

                      {/* Tapered sinuous body segments — direct solid colors so horizontal/vertical lines never clip */}
                      {snakeVisual.chains.map((chain, cIdx) => {
                        const palette = ["#FFE6D1", "#FFB885", "#FF8348", "#FF5A1F", "#D9480F", "#B8380A"];
                        return (
                          <g key={cIdx} filter="url(#viperShadow)">
                            {chain.pts.map((pt, idx) => {
                              if (idx === 0) return null;
                              const prev = chain.pts[idx - 1];
                              const globalIdx = chain.startGlobalIdx + idx;
                              const progress = Math.min(1, globalIdx / Math.max(snake.length - 1, 1));
                              const strokeW = 0.18 + (1 - progress) * 0.58;
                              const colorIdx = Math.min(
                                palette.length - 1,
                                Math.floor(progress * palette.length),
                              );
                              const bodyColor = palette[colorIdx];
                              return (
                                <g key={`${pt.x}-${pt.y}-${idx}`}>
                                  <line
                                    x1={prev.x + 0.5}
                                    y1={prev.y + 0.5}
                                    x2={pt.x + 0.5}
                                    y2={pt.y + 0.5}
                                    stroke={bodyColor}
                                    strokeWidth={strokeW}
                                    strokeLinecap="round"
                                  />
                                  {/* 3D shaded dorsal highlight */}
                                  <line
                                    x1={prev.x + 0.5}
                                    y1={prev.y + 0.43}
                                    x2={pt.x + 0.5}
                                    y2={pt.y + 0.43}
                                    stroke="rgba(255, 245, 235, 0.42)"
                                    strokeWidth={strokeW * 0.32}
                                    strokeLinecap="round"
                                  />
                                </g>
                              );
                            })}
                          </g>
                        );
                      })}

                      {/* Lanceolate / Sculpted Viper Head (copper-orange, not black) */}
                      <g
                        transform={`translate(${snakeVisual.head.x + 0.5}, ${snakeVisual.head.y + 0.5}) rotate(${snakeVisual.headAngle})`}
                        filter="url(#viperShadow)"
                      >
                        {/* Tiny forked tongue */}
                        <path
                          d="M 0.55 0 L 0.94 0 M 0.94 0 L 1.15 -0.15 M 0.94 0 L 1.15 0.15"
                          stroke="#FFD2B3"
                          strokeWidth="0.08"
                          strokeLinecap="round"
                          fill="none"
                        />
                        {/* Sculpted viper head silhouette */}
                        <path
                          d="M -0.45 -0.36 C -0.16 -0.48, 0.28 -0.36, 0.64 -0.14 C 0.74 -0.06, 0.74 0.06, 0.64 0.14 C 0.28 0.36, -0.16 0.48, -0.45 0.36 C -0.58 0.22, -0.58 -0.22, -0.45 -0.36 Z"
                          fill="url(#viperHeadGrad)"
                          stroke="#FFE6D1"
                          strokeWidth="0.07"
                        />
                        {/* Subtle dorsal ridge line */}
                        <line x1="-0.32" y1="0" x2="0.45" y2="0" stroke="rgba(120, 32, 8, 0.5)" strokeWidth="0.07" strokeLinecap="round" />
                        {/* Crisp glowing eyes */}
                        <ellipse cx="0.2" cy="-0.19" rx="0.09" ry="0.06" fill="#FFF7EE" />
                        <ellipse cx="0.2" cy="0.19" rx="0.09" ry="0.06" fill="#FFF7EE" />
                      </g>
                    </svg>
                  )}

                  {/* Floating Score Popup */}
                  <AnimatePresence>
                    {gameActive && floatingTip && (
                      <motion.div
                        key={floatingTip.id}
                        initial={{ opacity: 0, y: 4, scale: 0.85 }}
                        animate={{ opacity: 1, y: -16, scale: 1 }}
                        exit={{ opacity: 0, y: -26 }}
                        transition={{ duration: 0.55 }}
                        className="pointer-events-none absolute z-30 -translate-x-1/2 text-xs font-bold text-[#FFD2B3] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                        style={{ left: `${floatingTip.x}%`, top: `${floatingTip.y}%` }}
                      >
                        {floatingTip.text}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Game Over / Victory Overlay */}
                  <AnimatePresence>
                    {gameActive && gameOver && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-30 rounded-xl bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-center px-4"
                      >
                        <p className="text-lg sm:text-xl font-bold text-white">
                          {gameOver === "won" ? "All Contributions Cleared!" : "Game Over"}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-white/75">
                          <span>
                            Score: <span className="font-bold text-[#FF5A1F] tabular-nums">{score}</span>
                          </span>
                          <span>
                            Eaten: <span className="font-bold text-white tabular-nums">{eatenKeys.size}</span>
                          </span>
                          <span>
                            Best: <span className="font-bold text-amber-400 tabular-nums">{bestScore}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={startGame}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F] hover:bg-[#FF6B2C] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <RotateCcw size={13} />
                            <span>Play Again</span>
                          </button>
                          <button
                            type="button"
                            onClick={stopGame}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <span>Exit</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
            </div>
          </>
        )}

        {/* Footer legend & controls */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.45, delay: inView ? 0.35 : 0 }}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/50"
        >
          {gameActive ? (
            <>
              <span className="hidden md:inline text-white/75">
                Use Arrow keys / WASD to steer · Eat orange cells &amp; glowing bonus
              </span>
              <span className="md:hidden inline-flex items-center gap-2">
                <Activity size={13} className="text-[#FF5A1F]" />
                <span>Live data synced from GitHub</span>
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Activity size={13} className="text-[#FF5A1F]" />
              <span>Live data synced from GitHub</span>
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className="h-3 w-3 rounded-[3px]"
                style={{
                  backgroundColor: LEVEL_COLORS[lvl],
                  boxShadow: lvl === 0 ? "inset 0 0 0 1px rgba(255,255,255,0.06)" : undefined,
                }}
              />
            ))}
            <span>More</span>
          </div>
        </motion.div>

        {/* Bottom Profile Link & Play Snake Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.45, delay: inView ? 0.4 : 0 }}
          className="mt-7 flex flex-wrap items-center justify-between gap-4"
        >
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 text-sm font-semibold text-white/90 hover:text-white transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF5A1F] text-[#0D0D0D] transition-transform group-hover:scale-105">
              <ArrowUpRight size={16} strokeWidth={2.5} />
            </span>
            <span>@{username}</span>
            <span className="hidden sm:inline-block h-[1.5px] w-14 bg-gradient-to-r from-[#FF5A1F] to-transparent" />
          </a>

          {!loading && !error && weeks.length > 0 && (
            gameActive ? (
              <div className="hidden md:inline-flex items-center gap-2 rounded-full border border-[#FF5A1F]/40 bg-[#181513] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-lg">
                <Flame size={14} className="text-[#FF5A1F]" />
                <span className="tabular-nums">{score} pts</span>
                {combo > 1 && (
                  <span className="rounded-full bg-[#FF5A1F] px-1.5 py-0.5 text-[10px] font-bold leading-none">
                    x{combo}
                  </span>
                )}
                <span className="text-white/30">|</span>
                <Trophy size={13} className="text-amber-400" />
                <span className="tabular-nums text-white/80">{bestScore}</span>
                <button
                  type="button"
                  onClick={startGame}
                  title="Restart"
                  aria-label="Restart snake game"
                  className="ml-1 p-1 rounded-full hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                </button>
                <button
                  type="button"
                  onClick={stopGame}
                  title="Exit game"
                  aria-label="Exit snake game"
                  className="p-1 rounded-full hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startGame}
                className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF6B2C] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play size={13} fill="currentColor" />
                <span>Play Snake</span>
              </button>
            )
          )}
        </motion.div>
        </div>
      </div>
    </div>
  );
}
