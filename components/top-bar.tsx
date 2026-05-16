"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Award, ChevronLeft } from "lucide-react";
import { SoundToggle } from "@/components/sound-toggle";

type TopBarProps = {
  back?: { href: string; label?: string };
  title?: string;
  rightSlot?: React.ReactNode;
  level?: number;
  streak?: number;
  avatar?: string;
};

export function TopBar({ back, title, rightSlot, level, streak, avatar = "🦒" }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-terra/10 bg-creme/85 backdrop-blur-md">
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {back ? (
            <Link
              href={back.href}
              className="tap-pop inline-flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-terra/15 bg-white shadow-chunk hover:bg-creme-dark"
              aria-label={back.label ?? "Voltar"}
            >
              <ChevronLeft className="h-6 w-6 text-terra" strokeWidth={3} />
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold text-terra">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-baoba text-xl text-white shadow-chunk-baoba">
                🌳
              </span>
              Kufundza
            </Link>
          )}
          {title ? (
            <h1 className="font-display text-xl font-semibold text-terra md:text-2xl">{title}</h1>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {streak !== undefined ? (
            <motion.div
              className="hidden items-center gap-1.5 rounded-full border-[2.5px] border-coral/30 bg-white px-3 py-1.5 text-sm font-extrabold text-coral shadow-chunk sm:inline-flex"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              aria-label={`Sequência de ${streak} dias`}
            >
              🔥 {streak}
            </motion.div>
          ) : null}

          {level !== undefined ? (
            <Link
              href="/conquistas"
              className="tap-pop inline-flex items-center gap-2 rounded-full border-[2.5px] border-milho-400/60 bg-milho-50 px-4 py-2 font-display text-base font-semibold text-terra shadow-chunk-milho hover:bg-milho-100"
            >
              <Award className="h-5 w-5 text-sol" strokeWidth={2.8} />
              Nível {level}
            </Link>
          ) : null}

          <SoundToggle />

          <button
            type="button"
            className="tap-pop grid h-12 w-12 place-items-center rounded-full border-[3px] border-terra/15 bg-white text-2xl shadow-chunk hover:bg-creme-dark"
            aria-label="Meu perfil"
          >
            {avatar}
          </button>

          {rightSlot}
        </div>
      </div>
    </header>
  );
}
