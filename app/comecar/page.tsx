"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BigButton } from "@/components/big-button";
import { KidCard } from "@/components/kid-card";
import { ProgressTrail } from "@/components/progress-trail";
import { MascotReaction } from "@/components/mascot-reaction";
import { useSound } from "@/hooks/useSound";

const AVATARS = ["🦒", "🦁", "🦓", "🐘", "🐢", "🦜", "🌳", "🌞"];

const AGE_COLORS = [
  "sol",
  "milho",
  "baoba",
  "rio",
  "coral",
  "sol",
  "milho",
  "baoba",
] as const;

type Step = 0 | 1 | 2;

export default function ComecarPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  const [age, setAge] = useState<number | null>(null);
  const [lang, setLang] = useState<"pt" | "en" | null>(null);

  const { play } = useSound();
  useEffect(() => {
    play("eco_hello");
  }, [play]);

  const canGoNext = useMemo(() => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return age !== null;
    return lang !== null;
  }, [step, name, age, lang]);

  const progress = ((step + 1) / 3) * 100;

  function next() {
    if (step === 2) {
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(
            "kufundza_profile",
            JSON.stringify({ name: name.trim(), avatar, age, lang }),
          );
        } catch {}
      }
      router.push("/aprender");
      return;
    }
    setStep((s) => (s + 1) as Step);
  }

  function back() {
    if (step === 0) router.push("/");
    else setStep((s) => (s - 1) as Step);
  }

  return (
    <main className="relative min-h-screen overflow-hidden pb-16">
      <div className="absolute inset-x-0 top-0 z-0 h-3 bg-[repeating-linear-gradient(90deg,#FF8C42_0_18px,#FFD93D_18px_36px,#4A9B5E_36px_54px,#3D9DC9_54px_72px)]" />

      <header className="shell pt-8">
        <ProgressTrail
          value={progress}
          steps={3}
          label={`Passo ${step + 1} de 3`}
          tone={step === 0 ? "sol" : step === 1 ? "baoba" : "rio"}
        />
      </header>

      <section className="shell mt-10">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <StepName
              key="name"
              name={name}
              avatar={avatar}
              setName={setName}
              setAvatar={setAvatar}
            />
          )}
          {step === 1 && (
            <StepAge key="age" age={age} setAge={setAge} />
          )}
          {step === 2 && (
            <StepLanguage key="lang" lang={lang} setLang={setLang} />
          )}
        </AnimatePresence>
      </section>

      <footer className="shell mt-12 flex items-center justify-between gap-4">
        <BigButton onClick={back} variant="ghost" size="md" iconLeft={<span>←</span>}>
          {step === 0 ? "Início" : "Voltar"}
        </BigButton>
        <BigButton
          onClick={next}
          disabled={!canGoNext}
          variant={step === 2 ? "success" : "primary"}
          size="lg"
          iconRight={<span>→</span>}
          className="disabled:cursor-not-allowed disabled:opacity-50 disabled:saturate-50"
        >
          {step === 2 ? "Começar a aventura!" : "Continuar"}
        </BigButton>
      </footer>
    </main>
  );
}

/* -------- Step 1: Name + Avatar -------- */

function StepName({
  name,
  avatar,
  setName,
  setAvatar,
}: {
  name: string;
  avatar: string;
  setName: (v: string) => void;
  setAvatar: (v: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3 }}
      className="grid items-start gap-10 md:grid-cols-[1.1fr_1fr]"
    >
      <div>
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-fluid-h1 font-bold leading-tight text-terra"
        >
          Qual é o teu{" "}
          <span className="scribble-under text-sol">nome</span>?
        </motion.h2>
        <p className="mt-4 max-w-md text-lg font-semibold text-terra-soft">
          Diz-me como te chamas para eu lembrar 🌳
        </p>

        <div className="mt-8">
          <label className="block text-sm font-extrabold uppercase tracking-wider text-terra-soft">
            O meu nome
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="Ex: Amélia, João…"
            className="mt-3 h-16 w-full rounded-chubby border-[3px] border-terra/15 bg-white px-6 font-display text-2xl font-semibold text-terra shadow-chunk placeholder:text-terra-soft/40 focus:border-sol focus:outline-none focus-visible:outline-dashed"
          />
        </div>

        <div className="mt-8">
          <label className="block text-sm font-extrabold uppercase tracking-wider text-terra-soft">
            Escolhe o teu avatar
          </label>
          <div className="mt-3 flex flex-wrap gap-3">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAvatar(a)}
                className={`tap-pop grid h-16 w-16 place-items-center rounded-2xl border-[3px] bg-white text-3xl shadow-chunk transition ${
                  avatar === a
                    ? "border-sol ring-4 ring-sol/30"
                    : "border-terra/15 hover:border-sol/60"
                }`}
                aria-label={`Avatar ${a}`}
                aria-pressed={avatar === a}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preview card */}
      <div className="relative">
        <KidCard accent="sol" decoration="rays" className="text-center">
          <p className="mb-3 text-sm font-extrabold uppercase tracking-wider text-terra-soft">
            Olá!
          </p>
          <div className="mx-auto mb-3 grid h-32 w-32 place-items-center rounded-full bg-creme text-7xl shadow-chunk">
            {avatar}
          </div>
          <p className="font-display text-3xl font-bold text-terra">
            {name.trim() || "..."}
          </p>
          <p className="mt-2 font-semibold text-terra-soft">
            Pronto(a) para aprender?
          </p>
        </KidCard>
      </div>
    </motion.div>
  );
}

/* -------- Step 2: Age -------- */

function StepAge({
  age,
  setAge,
}: {
  age: number | null;
  setAge: (v: number) => void;
}) {
  const ages = [6, 7, 8, 9, 10, 11, 12];
  const emojis = ["🧒", "👧", "🦁", "🐯", "🦒", "🐘", "🌟"];

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="font-display text-fluid-h1 font-bold leading-tight text-terra">
        Quantos{" "}
        <span className="scribble-under scribble-baoba text-baoba-500">anos</span>{" "}
        tens?
      </h2>
      <p className="mt-3 max-w-md text-lg font-semibold text-terra-soft">
        Vou preparar coisas que combinam com a tua idade 🎈
      </p>

      <div className="mt-10 grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {ages.map((a, i) => {
          const accent = AGE_COLORS[i] as
            | "sol"
            | "milho"
            | "baoba"
            | "rio"
            | "coral";
          return (
            <KidCard
              key={a}
              accent={accent}
              onClick={() => setAge(a)}
              selected={age === a}
              className="!p-4 text-center"
            >
              <div className="mb-2 text-4xl" aria-hidden>
                {emojis[i]}
              </div>
              <p className="font-display text-4xl font-bold text-terra">{a}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-terra-soft">
                anos
              </p>
            </KidCard>
          );
        })}
      </div>
    </motion.div>
  );
}

/* -------- Step 3: Language -------- */

function StepLanguage({
  lang,
  setLang,
}: {
  lang: "pt" | "en" | null;
  setLang: (v: "pt" | "en") => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3 }}
      className="grid items-start gap-10 md:grid-cols-[1fr_0.8fr]"
    >
      <div>
        <h2 className="font-display text-fluid-h1 font-bold leading-tight text-terra">
          Que{" "}
          <span className="scribble-under scribble-rio text-rio">língua</span>{" "}
          preferes?
        </h2>
        <p className="mt-3 max-w-md text-lg font-semibold text-terra-soft">
          Podes mudar a qualquer momento dentro da aplicação.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <KidCard
            accent="baoba"
            onClick={() => setLang("pt")}
            selected={lang === "pt"}
            className="text-center"
          >
            <div className="mb-2 text-6xl" aria-hidden>🇲🇿</div>
            <p className="font-display text-3xl font-bold text-terra">Português</p>
            <p className="mt-1 text-sm font-bold text-terra-soft">
              Moçambique
            </p>
          </KidCard>
          <KidCard
            accent="rio"
            onClick={() => setLang("en")}
            selected={lang === "en"}
            className="text-center"
          >
            <div className="mb-2 text-6xl" aria-hidden>🇬🇧</div>
            <p className="font-display text-3xl font-bold text-terra">English</p>
            <p className="mt-1 text-sm font-bold text-terra-soft">
              Let&apos;s learn!
            </p>
          </KidCard>
        </div>
      </div>

      <div className="flex justify-center md:justify-end">
        <MascotReaction mood="celebrating" size={220} showLabel />
      </div>
    </motion.div>
  );
}
