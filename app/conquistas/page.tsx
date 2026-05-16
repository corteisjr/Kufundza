"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { TopBar } from "@/components/top-bar";
import { ProgressTrail } from "@/components/progress-trail";
import { StarReward } from "@/components/star-reward";
import { cn } from "@/lib/utils";

type Badge = {
  id: string;
  title: string;
  emoji: string;
  description: string;
  accent: "sol" | "baoba" | "rio" | "milho" | "coral";
  unlocked: boolean;
  date?: string;
};

const BADGES: Badge[] = [
  {
    id: "primeiro-acerto",
    title: "Primeiro Acerto",
    emoji: "🌟",
    description: "Respondeste corretamente pela primeira vez.",
    accent: "milho",
    unlocked: true,
    date: "12 Mai",
  },
  {
    id: "mestre-soma",
    title: "Mestre da Soma",
    emoji: "➕",
    description: "10 somas certas seguidas — incrível!",
    accent: "sol",
    unlocked: true,
    date: "13 Mai",
  },
  {
    id: "amigo-rio",
    title: "Amigo do Rio",
    emoji: "💧",
    description: "Aprendeste 5 formas de cuidar do Zambeze.",
    accent: "rio",
    unlocked: true,
    date: "13 Mai",
  },
  {
    id: "contador-historias",
    title: "Contador de Histórias",
    emoji: "📖",
    description: "Lê 3 histórias completas com a Mwasa.",
    accent: "baoba",
    unlocked: false,
  },
  {
    id: "explorador-floresta",
    title: "Explorador da Floresta",
    emoji: "🌳",
    description: "Faz 7 lições sobre árvores e clima.",
    accent: "baoba",
    unlocked: false,
  },
  {
    id: "mestre-multiplicacao",
    title: "Mestre da Multiplicação",
    emoji: "✖️",
    description: "Conquista esta com a tabuada do 5.",
    accent: "sol",
    unlocked: false,
  },
  {
    id: "guardiao-saude",
    title: "Guardião da Saúde",
    emoji: "🦟",
    description: "Aprende como prevenir a malária.",
    accent: "coral",
    unlocked: false,
  },
  {
    id: "estrela-semana",
    title: "Estrela da Semana",
    emoji: "🏆",
    description: "Aprende todos os dias por 7 dias.",
    accent: "milho",
    unlocked: false,
  },
  {
    id: "amigo-girafa",
    title: "Amigo da Girafa",
    emoji: "🦒",
    description: "Descobre 3 curiosidades sobre animais.",
    accent: "sol",
    unlocked: false,
  },
];

export default function ConquistasPage() {
  const unlocked = BADGES.filter((b) => b.unlocked).length;
  const total = BADGES.length;

  return (
    <main className="min-h-screen pb-16">
      <TopBar
        back={{ href: "/aprender", label: "Voltar ao dashboard" }}
        title="Minhas Conquistas 🏅"
        level={3}
      />

      <section className="shell mt-8">
        <div className="chunky-card-warm trim-top relative !pt-10">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-sol-600">
                Passaporte de Aventureiro
              </p>
              <h1 className="mt-1 font-display text-fluid-h1 font-bold leading-none text-terra">
                {unlocked}{" "}
                <span className="text-terra-soft">de {total}</span>{" "}
                <span className="scribble-under scribble-baoba text-baoba-500">selos</span>
              </h1>
              <p className="mt-3 max-w-lg text-lg font-semibold text-terra-soft">
                Cada selo conta uma aventura. Continua a aprender para
                desbloquear todos!
              </p>
              <div className="mt-5 max-w-md">
                <ProgressTrail
                  value={(unlocked / total) * 100}
                  steps={total}
                  tone="sol"
                  label="Progresso total"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <StarReward earned={5} total={5} size="lg" label="Mais alto" />
              <div className="rounded-full border-[3px] border-milho-400/60 bg-milho-50 px-5 py-2 font-display text-lg font-semibold text-terra shadow-chunk-milho">
                Nível 3 🌟
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell mt-10">
        <h2 className="font-display text-fluid-h2 font-bold leading-tight text-terra">
          Selos conquistados
        </h2>
        <p className="mt-1 text-base font-semibold text-terra-soft">
          Toca num selo para ver a história.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.map((b, i) => (
            <BadgeStamp key={b.id} badge={b} index={i} />
          ))}
        </div>
      </section>

      <section className="shell mt-12">
        <div className="chunky-card bg-gradient-to-br from-rio-50 to-baoba-50">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-rio-400">
            Próximo selo
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-terra">
            📖 Contador de Histórias — falta 1 história!
          </h3>
          <div className="mt-4 max-w-xl">
            <ProgressTrail value={66} steps={3} tone="rio" />
          </div>
        </div>
      </section>
    </main>
  );
}

function BadgeStamp({ badge, index }: { badge: Badge; index: number }) {
  const accentBg = {
    sol: "from-sol-50 to-sol-100 border-sol/40",
    baoba: "from-baoba-50 to-baoba-100 border-baoba/40",
    rio: "from-rio-50 to-rio-100 border-rio/40",
    milho: "from-milho-50 to-milho-100 border-milho-400/50",
    coral: "from-creme to-coral/15 border-coral/40",
  }[badge.accent];

  const accentShadow = {
    sol: "shadow-chunk-sol",
    baoba: "shadow-chunk-baoba",
    rio: "shadow-chunk-rio",
    milho: "shadow-chunk-milho",
    coral: "shadow-chunk-coral",
  }[badge.accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ delay: 0.05 + index * 0.04, duration: 0.4 }}
      whileHover={
        badge.unlocked
          ? { y: -6, rotate: -1.5, scale: 1.02 }
          : { rotate: -1 }
      }
      className={cn(
        "relative aspect-square rounded-chunky border-[3px] bg-gradient-to-br p-4 transition",
        accentBg,
        badge.unlocked ? accentShadow : "shadow-chunk grayscale opacity-70",
      )}
    >
      {/* perforated stamp edge effect */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <rect
          x="6"
          y="6"
          width="calc(100% - 12px)"
          height="calc(100% - 12px)"
          rx="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 6"
          className="text-terra/15"
        />
      </svg>

      <div className="relative z-10 flex h-full flex-col items-center justify-between text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-white bg-white text-4xl shadow-md sm:h-24 sm:w-24 sm:text-5xl">
          {badge.unlocked ? (
            badge.emoji
          ) : (
            <span className="absolute text-3xl text-terra-soft/70">
              <Lock className="h-7 w-7" strokeWidth={3} />
            </span>
          )}
        </div>
        <div>
          <p className="font-display text-base font-bold leading-tight text-terra sm:text-lg">
            {badge.title}
          </p>
          {badge.unlocked ? (
            <p className="mt-1 text-xs font-extrabold uppercase tracking-wider text-terra-soft">
              {badge.date}
            </p>
          ) : (
            <p className="mt-1 line-clamp-2 text-xs font-semibold text-terra-soft">
              {badge.description}
            </p>
          )}
        </div>
      </div>

      {/* "novo" ribbon */}
      {badge.unlocked && index < 3 ? (
        <span className="absolute -right-2 -top-2 rotate-12 rounded-full bg-coral px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-md">
          Novo
        </span>
      ) : null}
    </motion.div>
  );
}
