"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Mood = "happy" | "thinking" | "celebrating";

type MascotReactionProps = {
  mood?: Mood;
  size?: number;
  className?: string;
  showLabel?: boolean;
  name?: string;
};

const moodLabel: Record<Mood, string> = {
  happy: "Mwasa está feliz! 🌳",
  thinking: "Mwasa está a pensar… 🤔",
  celebrating: "Boa! Mwasa está a celebrar! 🎉",
};

export function MascotReaction({
  mood = "happy",
  size = 200,
  className,
  showLabel = false,
  name = "Mwasa",
}: MascotReactionProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <motion.div
        className="relative"
        animate={
          mood === "celebrating"
            ? { y: [0, -18, 0], rotate: [-4, 4, -4] }
            : mood === "thinking"
            ? { rotate: [-1.5, 1.5, -1.5] }
            : { y: [0, -8, 0] }
        }
        transition={{
          repeat: Infinity,
          duration: mood === "celebrating" ? 0.9 : mood === "thinking" ? 3 : 3.6,
          ease: "easeInOut",
        }}
        style={{ width: size, height: size * (280 / 240) }}
      >
        {/* ground shadow */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-terra/15 blur-md"
          style={{ width: size * 0.55, height: 12, bottom: 4 }}
          animate={
            mood === "celebrating"
              ? { scaleX: [1, 0.6, 1], opacity: [0.5, 0.25, 0.5] }
              : { scaleX: 1, opacity: 0.5 }
          }
          transition={{ repeat: Infinity, duration: 0.9 }}
        />
        <BaobabSVG mood={mood} size={size} />

        {/* thought bubble for thinking */}
        {mood === "thinking" ? (
          <motion.div
            className="absolute right-0 top-2 flex flex-col items-end gap-1"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <span className="h-2 w-2 rounded-full bg-white shadow" />
            <span className="h-3 w-3 rounded-full bg-white shadow" />
            <span className="rounded-2xl bg-white px-3 py-1 text-2xl shadow-chunk">💭</span>
          </motion.div>
        ) : null}

        {/* celebrating sparkles */}
        {mood === "celebrating" ? (
          <>
            {["⭐", "✨", "🎉", "🌟"].map((s, i) => (
              <motion.span
                key={i}
                className="absolute text-3xl"
                style={{
                  top: `${10 + i * 12}%`,
                  left: i % 2 === 0 ? "-8%" : "92%",
                }}
                animate={{
                  y: [0, -16, 0],
                  rotate: [0, 30, -10, 0],
                  scale: [0.8, 1.2, 0.9],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.2,
                  delay: i * 0.15,
                }}
              >
                {s}
              </motion.span>
            ))}
          </>
        ) : null}
      </motion.div>

      {showLabel ? (
        <div className="rounded-2xl border-[3px] border-terra/10 bg-white px-4 py-2 text-center shadow-chunk">
          <p className="font-display text-lg font-semibold text-terra">{name}</p>
          <p className="text-sm font-bold text-terra-soft">{moodLabel[mood]}</p>
        </div>
      ) : null}
    </div>
  );
}

function BaobabSVG({ mood, size }: { mood: Mood; size: number }) {
  return (
    <svg viewBox="0 0 240 280" width={size} height={size * (280 / 240)} fill="none">
      <ellipse cx="120" cy="262" rx="78" ry="10" fill="#4A3525" opacity="0.15" />

      {/* foliage crown */}
      <motion.g
        animate={mood === "happy" ? { rotate: [-1, 1, -1] } : undefined}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        style={{ originX: "50%", originY: "60%" }}
      >
        <path
          d="M50 100 C 30 70 50 32 90 38 C 100 18 142 18 156 40 C 196 38 214 70 196 100 C 220 110 224 144 200 152 C 198 172 168 184 144 174 C 132 188 102 188 90 174 C 66 184 38 172 38 152 C 18 144 26 110 50 100 Z"
          fill="#4A9B5E"
        />
        <path
          d="M64 96 C 60 80 76 64 92 70 C 100 56 130 56 140 72 C 162 70 174 88 162 102 C 174 110 174 130 158 134 C 140 140 134 136 124 132 C 112 142 92 138 84 128 C 70 130 56 116 64 96 Z"
          fill="#357F48"
          opacity="0.55"
        />
        <circle cx="68" cy="120" r="5" fill="#FFD93D" />
        <circle cx="184" cy="116" r="4" fill="#FFD93D" />
        <circle cx="148" cy="86" r="4" fill="#FF8C42" />
        <circle cx="92" cy="76" r="3.5" fill="#FF8C42" />
        <circle cx="170" cy="146" r="3.5" fill="#FFD93D" />
      </motion.g>

      {/* trunk */}
      <path
        d="M88 160 C 76 178 70 196 74 218 C 60 226 56 250 76 254 L 164 254 C 184 250 180 226 166 218 C 170 196 164 178 152 160 Z"
        fill="#A87447"
      />
      <path
        d="M94 168 C 86 184 84 200 88 216 C 78 222 78 240 90 244 L 110 244 C 102 230 100 210 104 188 C 106 178 100 172 94 168 Z"
        fill="#C28E5E"
        opacity="0.7"
      />
      <path
        d="M142 168 Q 148 200 144 244"
        stroke="#7A5230"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M124 172 Q 126 206 124 244"
        stroke="#7A5230"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* face — switches per mood */}
      <Face mood={mood} />
    </svg>
  );
}

function Face({ mood }: { mood: Mood }) {
  if (mood === "thinking") {
    return (
      <g>
        <circle cx="98" cy="210" r="9" fill="#E8654E" opacity="0.3" />
        <circle cx="142" cy="210" r="9" fill="#E8654E" opacity="0.3" />
        {/* eyes squinted up */}
        <path
          d="M100 196 Q 106 192 112 196"
          stroke="#4A3525"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M128 196 Q 134 192 140 196"
          stroke="#4A3525"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {/* small thoughtful mouth */}
        <path
          d="M114 222 Q 120 224 126 222"
          stroke="#4A3525"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  if (mood === "celebrating") {
    return (
      <g>
        <circle cx="98" cy="210" r="11" fill="#E8654E" opacity="0.5" />
        <circle cx="142" cy="210" r="11" fill="#E8654E" opacity="0.5" />
        {/* sparkly eyes */}
        <path
          d="M100 192 L 106 196 L 100 200 L 106 204"
          stroke="#4A3525"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M140 192 L 134 196 L 140 200 L 134 204"
          stroke="#4A3525"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* big open smile */}
        <path
          d="M100 216 Q 120 240 140 216 Q 120 232 100 216 Z"
          fill="#E8654E"
          stroke="#4A3525"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  // happy default
  return (
    <g>
      <circle cx="98" cy="210" r="9" fill="#E8654E" opacity="0.45" />
      <circle cx="142" cy="210" r="9" fill="#E8654E" opacity="0.45" />
      <ellipse cx="106" cy="196" rx="6" ry="7" fill="#4A3525" />
      <ellipse cx="134" cy="196" rx="6" ry="7" fill="#4A3525" />
      <circle cx="108" cy="193" r="2" fill="#FFFFFF" />
      <circle cx="136" cy="193" r="2" fill="#FFFFFF" />
      <path
        d="M104 218 Q 120 232 136 218"
        stroke="#4A3525"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}
