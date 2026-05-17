"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { soundManager } from "@/lib/sounds";

type Accent = "sol" | "baoba" | "rio" | "milho" | "coral";

const accentRing: Record<Accent, string> = {
  sol: "border-sol/35",
  baoba: "border-baoba/35",
  rio: "border-rio/35",
  milho: "border-milho-400/45",
  coral: "border-coral/40",
};

const accentGlow: Record<Accent, string> = {
  sol: "from-sol/15",
  baoba: "from-baoba/15",
  rio: "from-rio/15",
  milho: "from-milho/25",
  coral: "from-coral/15",
};

const accentShadow: Record<Accent, string> = {
  sol: "shadow-chunk-sol",
  baoba: "shadow-chunk-baoba",
  rio: "shadow-chunk-rio",
  milho: "shadow-chunk-milho",
  coral: "shadow-chunk-coral",
};

type KidCardProps = {
  accent?: Accent;
  href?: string;
  onClick?: () => void;
  selected?: boolean;
  className?: string;
  children: React.ReactNode;
  decoration?: "rays" | "wave" | "dots" | "none";
  ariaLabel?: string;
};

export function KidCard({
  accent = "sol",
  href,
  onClick,
  selected,
  className,
  children,
  decoration = "none",
  ariaLabel,
}: KidCardProps) {
  const isInteractive = Boolean(href || onClick);
  const handleTap = React.useCallback(() => {
    soundManager.play("pop");
  }, []);

  const inner = (
    <motion.div
      whileHover={isInteractive ? { y: -6, rotate: -0.6 } : undefined}
      whileTap={isInteractive ? { y: 2, scale: 0.98 } : undefined}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      className={cn(
        "relative overflow-hidden rounded-chunky border-[3px] bg-white p-7 transition-colors",
        accentRing[accent],
        isInteractive && accentShadow[accent],
        isInteractive && "cursor-pointer hover:bg-creme",
        selected && "ring-4 ring-offset-2 ring-offset-creme",
        selected && accent === "sol" && "ring-sol",
        selected && accent === "baoba" && "ring-baoba",
        selected && accent === "rio" && "ring-rio",
        selected && accent === "milho" && "ring-milho-400",
        selected && accent === "coral" && "ring-coral",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br to-transparent blur-2xl",
          accentGlow[accent],
        )}
      />
      {decoration === "rays" ? <RaysDeco accent={accent} /> : null}
      {decoration === "wave" ? <WaveDeco /> : null}
      {decoration === "dots" ? <DotsDeco /> : null}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        className="block focus-visible:outline-none"
        onClick={handleTap}
      >
        {inner}
      </Link>
    );
  }

  if (onClick) {
    const handleClick = () => {
      handleTap();
      onClick();
    };

    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        className="block w-full text-left focus-visible:outline-none"
      >
        {inner}
      </button>
    );
  }

  return inner;
}

function RaysDeco({ accent }: { accent: Accent }) {
  const color = {
    sol: "#FFB87A",
    baoba: "#A6DEB4",
    rio: "#86CAE4",
    milho: "#FFE470",
    coral: "#F2A693",
  }[accent];
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 animate-spin-slow opacity-60"
      viewBox="0 0 100 100"
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <rect
          key={i}
          x="48"
          y="2"
          width="4"
          height="22"
          rx="2"
          fill={color}
          transform={`rotate(${(360 / 12) * i} 50 50)`}
        />
      ))}
    </svg>
  );
}

function WaveDeco() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute -bottom-2 left-0 right-0 h-12 w-full opacity-40"
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
    >
      <path
        d="M0 40 Q 50 20 100 40 T 200 40 T 300 40 T 400 40 V 60 H 0 Z"
        fill="#3D9DC9"
      />
      <path
        d="M0 48 Q 50 28 100 48 T 200 48 T 300 48 T 400 48 V 60 H 0 Z"
        fill="#86CAE4"
        opacity="0.6"
      />
    </svg>
  );
}

function DotsDeco() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute right-4 top-4 h-16 w-16 opacity-35"
      viewBox="0 0 60 60"
    >
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 5 }).map((_, col) => (
          <circle
            key={`${row}-${col}`}
            cx={6 + col * 12}
            cy={6 + row * 12}
            r="2.5"
            fill="#4A3525"
          />
        )),
      )}
    </svg>
  );
}
