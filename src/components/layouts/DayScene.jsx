import { useEffect, useState } from "react";
import { isEvening, skyAt } from "./daySky";

// [x, width, height]; every building stands on the bottom edge.
const FAR = [
  [0, 70, 96], [64, 52, 128], [150, 66, 112], [236, 48, 160], [300, 74, 124],
  [392, 56, 176], [462, 60, 138], [540, 60, 164],
];
const NEAR = [
  [18, 62, 62], [92, 74, 92], [182, 58, 74], [252, 84, 118], [350, 60, 88],
  [424, 78, 140], [516, 66, 102],
];

const STARS = [
  [8, 9], [19, 26], [27, 6], [38, 17], [46, 34], [57, 8], [64, 22], [73, 13],
  [81, 31], [88, 7], [94, 20], [13, 40], [70, 42], [33, 44], [90, 45],
];

const WINDOWS = NEAR.flatMap(([x, width, height], building) => {
  const columns = Math.floor((width - 12) / 12);
  const rows = Math.floor((height - 14) / 15);
  const inset = (width - (columns * 12 - 5)) / 2;
  return Array.from({ length: columns * rows }, (_, i) => ({
    x: x + inset + (i % columns) * 12,
    y: 220 - height + 11 + Math.floor(i / columns) * 15,
    // A fixed scatter, so the same windows are lit on every visit.
    seed: (building * 37 + i * 53) % 100,
  }));
});

// The scene plays once per visit, not again on every sign-in page.
let hasPlayed = false;

const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
};

export default function DayScene() {
  const now = useNow();
  const [isIntro] = useState(() => !hasPlayed);
  useEffect(() => {
    hasPlayed = true;
  }, []);

  const sky = skyAt(now);
  const isNight = sky.phase === "night";
  const litShare = { night: 58, dusk: 40, dawn: 26, day: 0 }[sky.phase];
  const intro = (name) => (isIntro ? name : "");

  const [hours, minutes] = [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, "0"));

  return (
    <aside
      className={`light relative h-52 overflow-hidden text-white lg:sticky lg:top-0 lg:h-screen ${
        isEvening(now) ? "lg:order-last" : ""
      }`}
      style={{ background: sky.background }}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {isNight &&
          STARS.map(([left, top], i) => (
            <span
              key={left}
              className="absolute h-0.5 w-0.5 animate-twinkle rounded-full bg-white"
              style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${(i % 5) * 0.7}s` }}
            />
          ))}

        <div
          className={`absolute -ml-7 -mb-7 max-lg:hidden ${intro("animate-sunrise")}`}
          style={{ left: `${sky.x}%`, bottom: `${sky.y}%` }}
        >
          <div
            className="h-14 w-14 rounded-full"
            style={
              sky.isSunUp
                ? { background: "#ffe9b8", boxShadow: "0 0 40px 12px rgba(255,224,160,.55), 0 0 140px 60px rgba(255,214,150,.28)" }
                : { background: "#e6ecf8", boxShadow: "0 0 50px 8px rgba(214,226,250,.28)" }
            }
          />
        </div>

        <svg
          viewBox="0 0 600 220"
          className="absolute bottom-0 w-full translate-y-[15%] sm:translate-y-[45%] lg:translate-y-0"
          style={{ "--far": isNight ? "#22335c" : "#5474ad", "--near": isNight ? "#121b33" : "#243a68" }}
        >
          {[FAR, NEAR].map((buildings, layer) => (
            <g key={layer} fill={layer ? "var(--near)" : "var(--far)"} opacity={layer ? 1 : 0.6}>
              {buildings.map(([x, width, height], i) => (
                <rect
                  key={x}
                  x={x}
                  y={220 - height}
                  width={width}
                  height={height}
                  className={intro("animate-build-up")}
                  style={{ animationDelay: `${layer * 120 + i * 45}ms` }}
                />
              ))}
            </g>
          ))}
          <g className={intro("animate-windows-on")}>
            {WINDOWS.map(({ x, y, seed }) => {
              const isLit = seed < litShare;
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width="7"
                  height="8"
                  fill={isLit ? "#ffd58a" : "#ffffff"}
                  opacity={isLit ? 0.9 : 0.1}
                  className={isLit && seed % 9 === 0 ? "animate-window" : ""}
                  style={{ animationDelay: `${seed * 0.13}s` }}
                />
              );
            })}
          </g>
        </svg>
      </div>

      <div className="relative p-5 sm:px-8 lg:p-12">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/95 text-sm font-semibold text-brand-800">
            H
          </span>
          <span className="text-sm font-semibold tracking-tight">HRIS Portal</span>
        </div>

        <div className={`mt-4 lg:mt-14 ${intro("animate-rise")}`}>
          <p className="text-sm font-medium text-white/85 lg:text-lg">{sky.greeting}</p>
          <p className="text-4xl font-semibold tabular-nums leading-none tracking-tighter max-lg:mt-1 lg:mt-3 lg:text-8xl">
            <time dateTime={`${hours}:${minutes}`}>
              {hours}
              <span aria-hidden="true" className="animate-tick">:</span>
              <span className="sr-only">:</span>
              {minutes}
            </time>
          </p>
          <p className="mt-4 hidden text-base text-white/85 lg:block">
            {now.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
      </div>
    </aside>
  );
}
