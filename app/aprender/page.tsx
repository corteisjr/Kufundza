"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TopBar } from "@/components/top-bar";
import { KidCard } from "@/components/kid-card";
import { ProgressTrail } from "@/components/progress-trail";
import { StarReward } from "@/components/star-reward";
import { MascotReaction } from "@/components/mascot-reaction";
import { useSound } from "@/hooks/useSound";
import { SUBJECTS } from "@/lib/subjects";

type Profile = {
  name?: string;
  avatar?: string;
  age?: number;
  lang?: "pt" | "en";
};

const SUBJECT_PROGRESS: Record<string, { stars: number; pct: number; total: number }> = {
  matematica: { stars: 8, pct: 35, total: 15 },
  leitura: { stars: 12, pct: 60, total: 20 },
  terra: { stars: 4, pct: 20, total: 20 },
};

export default function AprenderPage() {
  const [profile, setProfile] = useState<Profile>({});
  const { startAmbient, stopAmbient, isMuted } = useSound();

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem("kufundza_profile");
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (isMuted) {
      stopAmbient();
      return;
    }
    startAmbient("ambient_savanna");
    return () => stopAmbient();
  }, [isMuted, startAmbient, stopAmbient]);

  const greeting = profile.name?.trim()
    ? `Olá, ${profile.name.trim()}!`
    : "Olá, amigo(a)!";
  const avatar = profile.avatar || "🦒";

  return (
    <main className="min-h-screen pb-16">
      <TopBar level={3} streak={5} avatar={avatar} />

      <section className="shell mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Greeting card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="chunky-card-warm trim-top !pt-10"
        >
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-sol-600">
                Bem-vindo de volta
              </p>
              <h1 className="mt-1 font-display text-fluid-h1 font-bold leading-none text-terra">
                {greeting} 👋
              </h1>
              <p className="mt-4 max-w-xl text-lg font-semibold text-terra-soft">
                A Mwasa tem 3 aventuras prontas para ti. Escolhe uma para
                começar — vais ganhar estrelas pelo caminho 🌟
              </p>
              <div className="mt-6">
                <ProgressTrail
                  value={42}
                  steps={5}
                  tone="sol"
                  label="Tua jornada semanal"
                />
              </div>
            </div>
            <div className="hidden md:block">
              <MascotReaction mood="happy" size={160} />
            </div>
          </div>
        </motion.div>

        {/* Mini stats */}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-3 lg:grid-cols-1 lg:gap-4">
          <StatCard label="Estrelas" value="24" emoji="⭐" accent="milho" />
          <StatCard label="Dias seguidos" value="5" emoji="🔥" accent="sol" />
          <StatCard label="Nível" value="3" emoji="🌳" accent="baoba" />
        </div>
      </section>

      {/* Subjects */}
      <section className="shell mt-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-fluid-h2 font-bold leading-tight text-terra">
              Escolhe a tua{" "}
              <span className="scribble-under text-sol">aventura</span>
            </h2>
            <p className="mt-1 text-base font-semibold text-terra-soft">
              Cada matéria tem o seu mundo. Toca num cartão para começar.
            </p>
          </div>
          <Link
            href="/conquistas"
            className="hidden text-sm font-extrabold text-baoba-500 hover:underline md:inline-flex"
          >
            Ver minhas conquistas →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SUBJECTS.map((s, i) => {
            const stats = SUBJECT_PROGRESS[s.id];
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.08, duration: 0.45 }}
              >
                <KidCard
                  href={`/aprender/${s.id}`}
                  accent={s.accent}
                  decoration={
                    s.id === "matematica"
                      ? "rays"
                      : s.id === "terra"
                      ? "wave"
                      : "dots"
                  }
                  className="!h-[320px] !p-7 flex flex-col"
                  ariaLabel={`Começar ${s.title}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl shadow-chunk ${
                        s.accent === "sol"
                          ? "bg-sol-50 border-[3px] border-sol/30"
                          : s.accent === "baoba"
                          ? "bg-baoba-50 border-[3px] border-baoba/30"
                          : "bg-rio-50 border-[3px] border-rio/30"
                      }`}
                    >
                      {s.emoji}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-bold leading-tight text-terra">
                        {s.title}
                      </h3>
                      <p
                        className={`text-sm font-bold ${
                          s.accent === "sol"
                            ? "text-sol-600"
                            : s.accent === "baoba"
                            ? "text-baoba-500"
                            : "text-rio-400"
                        }`}
                      >
                        {s.tagline}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-base font-semibold text-terra-soft">
                    {s.description}
                  </p>

                  <div className="mt-auto space-y-3 pt-5">
                    <ProgressTrail
                      value={stats.pct}
                      steps={4}
                      tone={s.accent}
                    />
                    <div className="flex items-center justify-between pt-1">
                      <StarReward earned={Math.min(5, Math.floor(stats.stars / 3))} total={5} size="sm" />
                      <span className="text-sm font-extrabold text-terra-soft">
                        {stats.stars}/{stats.total} ⭐
                      </span>
                    </div>
                  </div>
                </KidCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Daily mission */}
      <section className="shell mt-12">
        <div className="chunky-card relative overflow-hidden bg-gradient-to-br from-baoba-50 to-rio-50">
          <svg
            aria-hidden
            className="pointer-events-none absolute -right-12 -bottom-12 h-64 w-64 opacity-25"
            viewBox="0 0 200 200"
          >
            <circle cx="100" cy="100" r="80" fill="#4A9B5E" />
            <circle cx="100" cy="100" r="55" fill="#FFD93D" />
          </svg>
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-baoba-500">
                Missão do dia
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold leading-tight text-terra">
                Ganha <span className="text-sol">5 estrelas</span> hoje e desbloqueia um selo novo!
              </h3>
              <p className="mt-2 text-base font-semibold text-terra-soft">
                Já tens 2 ⭐ — mais 3 e o selo &ldquo;Explorador do Rio&rdquo; é teu.
              </p>
            </div>
            <Link
              href="/aprender/terra"
              className="tap-pop inline-flex h-16 items-center gap-3 rounded-chubby border-[3px] border-baoba-600 bg-baoba px-7 font-display text-lg font-semibold text-white shadow-chunk-baoba hover:bg-baoba-300"
            >
              Aceitar missão →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  label,
  value,
  emoji,
  accent,
}: {
  label: string;
  value: string;
  emoji: string;
  accent: "sol" | "baoba" | "milho";
}) {
  const bg = {
    sol: "bg-sol-50 border-sol/30",
    baoba: "bg-baoba-50 border-baoba/30",
    milho: "bg-milho-50 border-milho-400/50",
  }[accent];
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`flex items-center gap-3 rounded-chubby border-[3px] bg-white p-4 shadow-chunk ${bg}`}
    >
      <span className="text-3xl" aria-hidden>
        {emoji}
      </span>
      <div>
        <p className="font-display text-2xl font-bold leading-none text-terra">
          {value}
        </p>
        <p className="text-xs font-bold uppercase tracking-wider text-terra-soft">
          {label}
        </p>
      </div>
    </motion.div>
  );
}
