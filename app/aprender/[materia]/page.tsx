"use client";

import { notFound, useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@ai-sdk/react";
import { Mic, Send, Volume2, HelpCircle, RotateCcw } from "lucide-react";
import { TopBar } from "@/components/top-bar";
import { MascotReaction } from "@/components/mascot-reaction";
import { StarReward } from "@/components/star-reward";
import { ProgressTrail } from "@/components/progress-trail";
import { BigButton } from "@/components/big-button";
import { getSubject, type Subject } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { useSound, useThinkingSound } from "@/hooks/useSound";

export default function MateriaPage() {
  const params = useParams<{ materia: string }>();
  const subject = getSubject(params?.materia ?? "");
  if (!subject) notFound();
  return <ChatExperience subject={subject!} />;
}

function ChatExperience({ subject }: { subject: Subject }) {
  const introId = `intro-${subject.id}`;
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    append,
    status,
    setMessages,
    error,
    reload,
  } = useChat({
    api: "/api/chat",
    streamProtocol: "text",
    body: { subjectId: subject.id },
    initialMessages: [
      { id: introId, role: "assistant", content: subject.starterMessage },
    ],
  });

  const { play } = useSound();

  const [stars, setStars] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [moodOverride, setMoodOverride] = useState<"celebrating" | null>(null);
  const [difficulty, setDifficulty] = useState(2);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastAssistantSoundedId = useRef<string | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status]);

  const isStreaming = status === "streaming" || status === "submitted";
  useThinkingSound(isStreaming);
  const mood: "happy" | "thinking" | "celebrating" =
    moodOverride ?? (isStreaming ? "thinking" : "happy");

  const accentClass = useMemo(() => {
    return {
      sol: {
        border: "border-sol/40",
        bgBubble: "bg-sol text-white",
        bgPanel: "bg-sol-50",
        accentText: "text-sol-600",
      },
      baoba: {
        border: "border-baoba/40",
        bgBubble: "bg-baoba text-white",
        bgPanel: "bg-baoba-50",
        accentText: "text-baoba-500",
      },
      rio: {
        border: "border-rio/40",
        bgBubble: "bg-rio text-white",
        bgPanel: "bg-rio-50",
        accentText: "text-rio-400",
      },
    }[subject.accent];
  }, [subject.accent]);

  const hasUserInteracted = messages.some((m) => m.role === "user");
  const showChoices =
    !hasUserInteracted && Boolean(subject.multipleChoice);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "assistant") return;
    if (!hasUserInteracted) return;
    if (lastMessage.id === introId) return;
    if (isStreaming) return;
    if (lastAssistantSoundedId.current === lastMessage.id) return;

    lastAssistantSoundedId.current = lastMessage.id;
    play("eco_happy", { volume: 0.55 });
  }, [hasUserInteracted, introId, isStreaming, messages, play]);

  function pickChoice(label: string, correct: boolean) {
    void append({ role: "user", content: label });
    if (correct) {
      play("quiz_correct");
      play("xp_gain", { volume: 0.6 });
      setStars((s) => {
        const next = Math.min(s + 1, 5);
        if (next === 5 && s < 5) play("lesson_complete");
        return next;
      });
      setBurstKey((k) => k + 1);
      setMoodOverride("celebrating");
      setTimeout(() => setMoodOverride(null), 1800);
    } else {
      play("quiz_wrong");
    }
  }

  function askForHelp() {
    if (isStreaming) return;
    play("whoosh", { volume: 0.45 });
    void append({
      role: "user",
      content: "Preciso de ajuda 🤔 Podes explicar de outra forma, mais devagar?",
    });
  }

  function resetConversation() {
    setMessages([
      { id: `${introId}-${Date.now()}`, role: "assistant", content: subject.starterMessage },
    ]);
    setStars(0);
    setBurstKey(0);
    setMoodOverride(null);
    lastAssistantSoundedId.current = null;
    play("pop", { volume: 0.55 });
  }

  function speak(text: string) {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    play("chip", { volume: 0.5 });
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(stripMarkdown(text));
    utter.lang = "pt-PT";
    utter.rate = 0.95;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  }

  function submitMessage(ev: FormEvent<HTMLFormElement>) {
    if (isStreaming || !input.trim()) return;
    play("whoosh", { volume: 0.45 });
    handleSubmit(ev);
  }

  return (
    <main className="min-h-screen pb-6">
      <TopBar
        back={{ href: "/aprender", label: "Voltar às matérias" }}
        title={`${subject.emoji} ${subject.title}`}
        level={3}
      />

      <div className="shell mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="chunky-card flex flex-col !p-0 lg:h-[calc(100vh-128px)]">
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-t-chunky border-b-[3px] border-terra/10 px-6 py-4",
              accentClass.bgPanel,
            )}
          >
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-chunk">
                {subject.emoji}
              </span>
              <div>
                <p className="font-display text-lg font-semibold leading-none text-terra">
                  Aula com Mwasa
                </p>
                <p className={cn("text-sm font-bold", accentClass.accentText)}>
                  {subject.tagline}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <BigButton
                onClick={resetConversation}
                silent
                variant="ghost"
                size="md"
                iconLeft={<RotateCcw className="h-5 w-5" />}
                className="!h-12 !px-4 !text-base"
              >
                Recomeçar
              </BigButton>
              <BigButton
                onClick={askForHelp}
                silent
                variant="ghost"
                size="md"
                iconLeft={<HelpCircle className="h-5 w-5" />}
                className="!h-12 !px-4 !text-base"
              >
                Ajuda
              </BigButton>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-5 overflow-y-auto px-5 py-7 md:px-8"
          >
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "flex items-end gap-3",
                    m.role === "user" ? "flex-row-reverse" : "",
                  )}
                >
                  {m.role === "assistant" ? (
                    <div className="hidden h-12 w-12 shrink-0 overflow-hidden rounded-full border-[3px] border-terra/10 bg-white shadow-chunk sm:block">
                      <MascotMini />
                    </div>
                  ) : null}

                  <div
                    className={cn(
                      "max-w-[80%] rounded-chubby border-[3px] px-5 py-4 font-semibold leading-relaxed",
                      m.role === "assistant"
                        ? cn(
                            "rounded-bl-md bg-white text-terra",
                            accentClass.border,
                          )
                        : cn("rounded-br-md border-transparent", accentClass.bgBubble),
                    )}
                    style={
                      m.role === "assistant"
                        ? { boxShadow: "0 4px 0 0 rgba(74, 53, 37, 0.12)" }
                        : undefined
                    }
                  >
                    <div className="whitespace-pre-wrap text-lg leading-snug">
                      {renderMarkdownInline(m.content)}
                    </div>

                    {m.role === "assistant" ? (
                      <button
                        type="button"
                        onClick={() => speak(m.content)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-terra-soft hover:text-terra"
                        aria-label="Ler em voz alta"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> ouvir
                      </button>
                    ) : null}

                    {idx === 0 && showChoices && subject.multipleChoice ? (
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {subject.multipleChoice.options.map((opt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              pickChoice(opt, i === subject.multipleChoice!.correct)
                            }
                            disabled={isStreaming}
                            className="tap-pop rounded-2xl border-[3px] border-terra/15 bg-creme px-4 py-3 text-left font-display text-lg font-semibold text-terra shadow-chunk hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <span className="mr-2 inline-grid h-7 w-7 place-items-center rounded-full bg-white text-sm font-bold text-terra-soft">
                              {String.fromCharCode(65 + i)}
                            </span>
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </motion.div>
              ))}

              {isStreaming &&
              messages[messages.length - 1]?.role === "user" ? (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-end gap-3"
                >
                  <div className="hidden h-12 w-12 shrink-0 overflow-hidden rounded-full border-[3px] border-terra/10 bg-white shadow-chunk sm:block">
                    <MascotMini />
                  </div>
                  <div
                    className={cn(
                      "rounded-chubby rounded-bl-md border-[3px] bg-white px-5 py-4",
                      accentClass.border,
                    )}
                    style={{ boxShadow: "0 4px 0 0 rgba(74, 53, 37, 0.12)" }}
                  >
                    <TypingDots />
                  </div>
                </motion.div>
              ) : null}

              {error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-chubby border-[3px] border-coral/40 bg-coral/10 px-5 py-4 text-base font-bold text-coral"
                >
                  <span aria-hidden>⚠️</span>
                  <span className="flex-1">
                    Oh não, alguma coisa correu mal. Tenta outra vez?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      play("whoosh", { volume: 0.45 });
                      void reload();
                    }}
                    className="tap-pop rounded-full border-[3px] border-coral bg-white px-4 py-1.5 text-sm font-extrabold text-coral shadow-chunk-coral"
                  >
                    Tentar de novo
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <form
            onSubmit={submitMessage}
            className="flex items-center gap-3 border-t-[3px] border-terra/10 bg-white/80 px-4 py-4 md:px-6"
          >
            <button
              type="button"
              className="tap-pop grid h-14 w-14 place-items-center rounded-full border-[3px] border-terra/15 bg-white text-terra shadow-chunk hover:bg-creme-dark"
              aria-label="Falar (em breve)"
              disabled
            >
              <Mic className="h-6 w-6" strokeWidth={2.5} />
            </button>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Escreve aqui a tua resposta…"
              className="h-14 flex-1 rounded-full border-[3px] border-terra/15 bg-creme px-5 font-display text-lg font-medium text-terra placeholder:text-terra-soft/50 focus:border-sol focus:outline-none"
              disabled={isStreaming}
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              className="tap-pop grid h-14 w-14 place-items-center rounded-full border-[3px] border-sol-600 bg-sol text-white shadow-chunk-sol hover:bg-sol-300 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Enviar"
            >
              <Send className="h-6 w-6" strokeWidth={2.5} />
            </button>
          </form>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="chunky-card-warm flex flex-col items-center text-center">
            <MascotReaction mood={mood} size={180} />
            <p className="mt-3 font-display text-lg font-semibold text-terra">
              {mood === "happy"
                ? "Estou pronta para a próxima!"
                : mood === "thinking"
                ? "A pensar contigo…"
                : "Boa! Vamos celebrar! 🎉"}
            </p>
          </div>

          <div className="chunky-card">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-terra-soft">
              Estrelas desta sessão
            </p>
            <div className="mt-3 flex items-center justify-between">
              <StarReward earned={stars} total={5} burstKey={burstKey} size="lg" />
              <span className="font-display text-4xl font-bold text-sol">
                {stars}
              </span>
            </div>
          </div>

          <div className="chunky-card">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-terra-soft">
              Dificuldade
            </p>
            <div className="mt-4 flex items-center gap-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    play("chip", { volume: 0.45 });
                    setDifficulty(n);
                  }}
                  className={cn(
                    "h-10 flex-1 rounded-xl border-[3px] font-display text-lg font-bold transition",
                    n <= difficulty
                      ? "border-sol-600 bg-sol text-white shadow-chunk-sol"
                      : "border-terra/15 bg-white text-terra-dim shadow-chunk hover:bg-creme",
                  )}
                  aria-label={`Dificuldade ${n}`}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm font-semibold text-terra-soft">
              {difficulty <= 2
                ? "Modo passinho leve 🐢"
                : difficulty === 3
                ? "A subir a colina 🏞️"
                : "Aventura corajosa 🦁"}
            </p>
          </div>

          <div className="chunky-card bg-gradient-to-br from-creme to-creme-dark">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-baoba-500">
              Progresso de hoje
            </p>
            <ProgressTrail value={45} steps={5} tone="baoba" className="mt-3" />
            <p className="mt-3 text-sm font-semibold text-terra-soft">
              Mais 3 acertos e ganhas o selo &ldquo;Pequena exploradora&rdquo; 🏅
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-3 w-3 rounded-full bg-terra-soft"
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function MascotMini() {
  return (
    <svg viewBox="0 0 240 280" className="h-full w-full" aria-hidden>
      <ellipse cx="120" cy="262" rx="78" ry="10" fill="#4A3525" opacity="0.15" />
      <path
        d="M50 100 C 30 70 50 32 90 38 C 100 18 142 18 156 40 C 196 38 214 70 196 100 C 220 110 224 144 200 152 C 198 172 168 184 144 174 C 132 188 102 188 90 174 C 66 184 38 172 38 152 C 18 144 26 110 50 100 Z"
        fill="#4A9B5E"
      />
      <path
        d="M88 160 C 76 178 70 196 74 218 C 60 226 56 250 76 254 L 164 254 C 184 250 180 226 166 218 C 170 196 164 178 152 160 Z"
        fill="#A87447"
      />
      <ellipse cx="106" cy="196" rx="6" ry="7" fill="#4A3525" />
      <ellipse cx="134" cy="196" rx="6" ry="7" fill="#4A3525" />
      <path
        d="M104 218 Q 120 232 136 218"
        stroke="#4A3525"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function renderMarkdownInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} className="font-display font-bold text-sol-600">
          {p.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{p}</span>;
  });
}
