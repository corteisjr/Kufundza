"use client";

import { motion } from "framer-motion";
import { BigLink } from "@/components/big-button";
import { MascotReaction } from "@/components/mascot-reaction";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <FloatingDecor />

      <section className="shell relative grid min-h-[88vh] grid-cols-1 items-center gap-12 pb-32 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        {/* Left: copy + CTAs */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border-[2.5px] border-baoba/25 bg-white/85 px-4 py-2 backdrop-blur"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-baoba text-sm font-bold text-white">
              MZ
            </span>
            <span className="text-sm font-extrabold tracking-wide text-terra">
              Aprender com a savana
            </span>
            <span aria-hidden className="text-base">🦒</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-fluid-hero font-bold leading-[0.95] text-terra"
          >
            Olá! <br />
            Vamos{" "}
            <span className="scribble-under text-sol">aprender</span>{" "}
            juntos?
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-7 max-w-xl text-xl font-semibold text-terra-soft md:text-2xl"
          >
            Eu sou a <span className="font-bold text-baoba-500">Mwasa</span>,
            uma baobá curiosa de Tete. Vou contigo numa aventura para descobrir{" "}
            <em className="not-italic text-sol">números</em>,{" "}
            <em className="not-italic text-baoba-500">histórias</em> e como
            cuidar do <em className="not-italic text-rio">nosso rio Zambeze</em>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <BigLink
              href="/comecar"
              variant="primary"
              size="xl"
              iconLeft={<span>👦</span>}
              className="flex-1 sm:flex-initial"
            >
              Sou criança
            </BigLink>
            <BigLink
              href="/comecar?papel=adulto"
              variant="ghost"
              size="xl"
              iconLeft={<span>👨‍🏫</span>}
              className="flex-1 sm:flex-initial"
            >
              Sou adulto
            </BigLink>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center gap-4 text-sm font-bold text-terra-soft"
          >
            <span className="pill">🇲🇿 Português</span>
            <span className="pill">🇬🇧 English</span>
            <span className="pill">🔊 Lê em voz alta</span>
            <span className="pill">📶 Funciona offline*</span>
          </motion.div>
        </div>

        {/* Right: mascot stage */}
        <div className="relative z-10 flex h-full items-center justify-center">
          <div className="relative">
            {/* sun behind mascot */}
            <motion.div
              className="absolute -inset-12 -z-10 rounded-full bg-milho/40 blur-3xl"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 4 }}
            />
            <svg
              aria-hidden
              className="absolute -inset-10 -z-10 h-[120%] w-[120%] animate-spin-slow"
              viewBox="0 0 200 200"
            >
              {Array.from({ length: 16 }).map((_, i) => (
                <rect
                  key={i}
                  x="97"
                  y="2"
                  width="6"
                  height="28"
                  rx="3"
                  fill="#FFD93D"
                  opacity="0.55"
                  transform={`rotate(${(360 / 16) * i} 100 100)`}
                />
              ))}
            </svg>

            {/* floating sticker badges */}
            <motion.div
              className="absolute -left-10 top-6 rotate-[-10deg] rounded-2xl border-[3px] border-terra/15 bg-white px-4 py-2 font-display text-sm font-bold shadow-chunk"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              🌟 +12 estrelas hoje
            </motion.div>
            <motion.div
              className="absolute -right-6 top-1/3 rotate-[8deg] rounded-2xl border-[3px] border-rio/30 bg-rio-50 px-4 py-2 font-display text-sm font-bold text-rio-400 shadow-chunk"
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3.4, ease: "easeInOut", delay: 0.5 }}
            >
              💧 Cuida do rio
            </motion.div>
            <motion.div
              className="absolute -bottom-2 -left-4 rotate-[-6deg] rounded-2xl border-[3px] border-sol/30 bg-sol-50 px-4 py-2 font-display text-sm font-bold text-sol-600 shadow-chunk-sol"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut", delay: 1 }}
            >
              ➕ Aprende a somar
            </motion.div>

            <MascotReaction mood="happy" size={280} />

            {/* mascot pedestal name plate */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-2 flex items-center justify-center gap-2 rounded-full border-[3px] border-terra/10 bg-white px-5 py-2 font-display text-lg font-semibold text-terra shadow-chunk"
            >
              Mwasa, a baobá <span aria-hidden>🌳</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Decorative wave footer */}
      <WaveFooter />
    </main>
  );
}

function FloatingDecor() {
  return (
    <>
      {/* top trim */}
      <div className="absolute inset-x-0 top-0 z-0 h-3 bg-[repeating-linear-gradient(90deg,#FF8C42_0_18px,#FFD93D_18px_36px,#4A9B5E_36px_54px,#3D9DC9_54px_72px)]" />

      {/* corner decorations */}
      <svg
        aria-hidden
        className="absolute right-8 top-12 hidden h-24 w-24 md:block"
        viewBox="0 0 80 80"
      >
        <path
          d="M40 8 L 46 32 L 72 36 L 50 50 L 56 74 L 40 60 L 24 74 L 30 50 L 8 36 L 34 32 Z"
          fill="#FFD93D"
          stroke="#F0BD12"
          strokeWidth="2"
        />
      </svg>

      {/* tiny acacia silhouette */}
      <svg
        aria-hidden
        className="absolute left-4 top-32 hidden h-16 w-32 opacity-40 md:block"
        viewBox="0 0 120 60"
      >
        <line x1="60" y1="60" x2="60" y2="30" stroke="#4A3525" strokeWidth="3" />
        <path
          d="M10 30 Q 60 -10 110 30 Q 60 18 10 30 Z"
          fill="#4A9B5E"
        />
      </svg>
    </>
  );
}

function WaveFooter() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0">
      <svg
        viewBox="0 0 1440 200"
        className="block h-[160px] w-full md:h-[200px]"
        preserveAspectRatio="none"
      >
        <path
          d="M0 80 C 240 20 480 120 720 80 C 960 40 1200 130 1440 70 L 1440 200 L 0 200 Z"
          fill="#4A9B5E"
        />
        <path
          d="M0 120 C 240 80 480 160 720 120 C 960 80 1200 170 1440 110 L 1440 200 L 0 200 Z"
          fill="#357F48"
        />
        {/* little plants on the wave */}
        <g transform="translate(140 70)">
          <path d="M0 0 L 0 -22" stroke="#4A3525" strokeWidth="3" />
          <ellipse cx="-4" cy="-22" rx="5" ry="8" fill="#FFD93D" />
          <ellipse cx="4" cy="-26" rx="5" ry="8" fill="#FF8C42" />
        </g>
        <g transform="translate(420 60)">
          <path d="M0 0 L 0 -28" stroke="#4A3525" strokeWidth="3" />
          <ellipse cx="-5" cy="-28" rx="6" ry="10" fill="#4A9B5E" />
          <ellipse cx="5" cy="-32" rx="6" ry="10" fill="#357F48" />
        </g>
        <g transform="translate(900 84)">
          <path d="M0 0 L 0 -18" stroke="#4A3525" strokeWidth="3" />
          <circle cx="0" cy="-22" r="6" fill="#E8654E" />
        </g>
        <g transform="translate(1200 64)">
          <path d="M0 0 L 0 -26" stroke="#4A3525" strokeWidth="3" />
          <ellipse cx="-5" cy="-26" rx="5" ry="9" fill="#FFD93D" />
          <ellipse cx="5" cy="-30" rx="5" ry="9" fill="#FF8C42" />
        </g>
      </svg>
    </div>
  );
}
