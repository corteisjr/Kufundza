"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ProgressTrailProps = {
  /** percent 0..100 */
  value: number;
  /** number of footprint icons to render along the trail */
  steps?: number;
  className?: string;
  label?: string;
  tone?: "sol" | "baoba" | "rio";
};

const toneColor: Record<NonNullable<ProgressTrailProps["tone"]>, string> = {
  sol: "#FF8C42",
  baoba: "#4A9B5E",
  rio: "#3D9DC9",
};

export function ProgressTrail({
  value,
  steps = 6,
  className,
  label,
  tone = "sol",
}: ProgressTrailProps) {
  const pct = Math.min(100, Math.max(0, value));
  const color = toneColor[tone];

  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-terra-soft">
          <span>{label}</span>
          <span aria-live="polite">{Math.round(pct)}%</span>
        </div>
      ) : null}

      <div className="relative h-14">
        {/* base track - dashed earth */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 600 56"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M 14 30 Q 150 6, 300 30 T 586 30"
            stroke="#E8D6B0"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="4 12"
          />
        </svg>

        {/* filled progress trail */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 600 56"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <clipPath id="trail-clip">
              <rect x="0" y="0" width={`${pct * 6}`} height="56" />
            </clipPath>
          </defs>
          <path
            d="M 14 30 Q 150 6, 300 30 T 586 30"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            clipPath="url(#trail-clip)"
          />
        </svg>

        {/* footprint steps */}
        <div className="absolute inset-0 flex items-center">
          {Array.from({ length: steps }).map((_, i) => {
            const stepPct = ((i + 0.5) / steps) * 100;
            const reached = stepPct <= pct;
            return (
              <div
                key={i}
                className="flex-1 flex items-center justify-center"
                aria-hidden
              >
                <motion.div
                  initial={false}
                  animate={{ scale: reached ? 1 : 0.7, opacity: reached ? 1 : 0.45 }}
                  transition={{ type: "spring", stiffness: 380, damping: 18 }}
                >
                  <Footprint
                    color={reached ? color : "#C8B591"}
                    flip={i % 2 === 1}
                  />
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* walking dot at the head of the trail */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2"
          style={{ left: `calc(${pct}% - 12px)` }}
          animate={{ y: [-2, -8, -2] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div
            className="h-6 w-6 rounded-full border-[3px] border-white shadow-md"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function Footprint({ color, flip }: { color: string; flip: boolean }) {
  return (
    <svg
      width="20"
      height="22"
      viewBox="0 0 20 22"
      fill="none"
      style={{ transform: flip ? "scaleX(-1) rotate(8deg)" : "rotate(-8deg)" }}
    >
      <ellipse cx="10" cy="13" rx="6.5" ry="8" fill={color} />
      <circle cx="4" cy="6" r="2" fill={color} />
      <circle cx="9" cy="3" r="2" fill={color} />
      <circle cx="14" cy="5" r="2" fill={color} />
      <circle cx="17" cy="9" r="1.6" fill={color} />
    </svg>
  );
}
