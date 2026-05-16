"use client";

import { AnimatePresence, motion } from "framer-motion";
import * as React from "react";

type StarRewardProps = {
  /** total stars to display in a row (default 5) */
  total?: number;
  /** number filled (0..total) */
  earned: number;
  /** triggers a celebration burst when this value increases */
  burstKey?: number;
  size?: "sm" | "md" | "lg";
  label?: string;
};

const sizeMap = {
  sm: 22,
  md: 32,
  lg: 44,
};

export function StarReward({
  total = 5,
  earned,
  burstKey = 0,
  size = "md",
  label,
}: StarRewardProps) {
  const px = sizeMap[size];
  const showBurst = burstKey > 0;

  return (
    <div className="relative inline-flex flex-col items-start gap-2">
      {label ? (
        <span className="text-sm font-extrabold uppercase tracking-wider text-terra-soft">
          {label}
        </span>
      ) : null}
      <div className="flex items-center gap-1.5" aria-label={`${earned} de ${total} estrelas`}>
        {Array.from({ length: total }).map((_, i) => {
          const active = i < earned;
          return (
            <motion.div
              key={i}
              initial={false}
              animate={
                active
                  ? { scale: [0.4, 1.3, 1], rotate: [0, 25, 0] }
                  : { scale: 1, rotate: 0 }
              }
              transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.04 }}
            >
              <StarIcon size={px} filled={active} />
            </motion.div>
          );
        })}
      </div>

      {/* celebration burst */}
      <AnimatePresence>
        {showBurst ? (
          <motion.div
            key={burstKey}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {Array.from({ length: 10 }).map((_, i) => {
              const angle = (Math.PI * 2 * i) / 10;
              const dist = 60 + (i % 3) * 14;
              return (
                <motion.span
                  key={i}
                  className="absolute text-2xl"
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    opacity: [0, 1, 0],
                    scale: [0.4, 1.2, 0.6],
                    rotate: 360,
                  }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                >
                  {i % 3 === 0 ? "⭐" : i % 3 === 1 ? "✨" : "🌟"}
                </motion.span>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function StarIcon({ size, filled }: { size: number; filled: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      className="drop-shadow-sm"
    >
      <path
        d="M12 2.5 L 14.6 8.7 L 21.3 9.3 L 16.2 13.7 L 17.8 20.3 L 12 16.8 L 6.2 20.3 L 7.8 13.7 L 2.7 9.3 L 9.4 8.7 Z"
        fill={filled ? "#FFD93D" : "#F4DFAF"}
        stroke={filled ? "#F0BD12" : "#C8B591"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {filled ? (
        <path
          d="M12 5.5 L 13.3 9 L 16.7 9.4 L 14.2 11.5"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      ) : null}
    </svg>
  );
}
