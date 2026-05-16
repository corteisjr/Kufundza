# Sound System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a child-friendly sound layer to Kufundza with a 15-event catalog, persistent global mute/volume control, mandatory safety rules (volume cap, debounce, reduced-motion respect), and integration into the most critical UX touchpoints.

**Architecture:** A browser-only singleton `SoundManager` (Howler-backed) lives in `lib/sounds.ts` and owns playback + mute/volume state. React subscribes via `useSyncExternalStore` through `hooks/useSound.ts`. A global `<SoundToggle />` in the `TopBar` controls mute. State persists to `localStorage` under `kufundza_sound_prefs`. Asset files are deferred (the team will download CC0/CC-BY sources curated in `public/sounds/SOUNDS.md`); the system degrades silently when a file is missing.

**Tech Stack:** Next.js 15 (App Router, React 19), TypeScript, Howler.js 2.x, Tailwind, Framer Motion, Lucide icons. Package manager: **pnpm** (per `pnpm-lock.yaml`).

**Spec:** `docs/superpowers/specs/2026-05-16-sound-system-design.md`

**Note on testing:** This project has no test framework installed. Adding one is out of scope. Per spec §7, validation is `pnpm build` + `pnpm lint` for compile-time correctness plus manual browser smoke tests after each integration task. Pure helpers (volume clamp, prefs round-trip) are validated by inline `node -e` checks where useful.

---

## File Structure

**New files:**
- `lib/sound-prefs.ts` — localStorage persistence helpers (pure, no Howler)
- `lib/sounds.ts` — `SoundManager` singleton, catalog, browser/SSR guards
- `hooks/useSound.ts` — `useSound()` + `useThinkingSound()` hooks
- `components/sound-toggle.tsx` — mute toggle button + first-visit tooltip
- `public/sounds/.gitkeep` — keeps directory in version control
- `public/sounds/SOUNDS.md` — curated download URLs (CC0/CC-BY) for each event

**Modified files:**
- `.env.example` — append `NEXT_PUBLIC_SOUNDS_ENABLED=true`
- `package.json` — add `howler` + `@types/howler`
- `components/top-bar.tsx` — render `<SoundToggle />` before the profile button
- `components/big-button.tsx` — wrap `onClick` with `play('click')` (opt-out via `silent` prop)
- `app/comecar/page.tsx` — play `eco_hello` on mount
- `app/aprender/[materia]/page.tsx` — play `quiz_correct`/`quiz_wrong`/`xp_gain`/`lesson_complete` + `useThinkingSound`
- `README.md` — add "Sons e mute" section

---

## Task 1: Install Howler dependencies

**Files:**
- Modify: `package.json` (auto-updated by pnpm)
- Modify: `pnpm-lock.yaml` (auto-updated by pnpm)

- [ ] **Step 1: Install runtime dependency**

Run from project root:
```bash
pnpm add howler
```
Expected: `howler` appears under `dependencies` in `package.json`.

- [ ] **Step 2: Install TypeScript types**

```bash
pnpm add -D @types/howler
```
Expected: `@types/howler` appears under `devDependencies`.

- [ ] **Step 3: Verify install**

```bash
pnpm list howler @types/howler
```
Expected: both listed with resolved versions.

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "deps: add howler + @types/howler for sound system"
```

---

## Task 2: Create `lib/sound-prefs.ts`

**Files:**
- Create: `lib/sound-prefs.ts`

- [ ] **Step 1: Create the file**

Create `lib/sound-prefs.ts` with exactly this content:

```ts
"use client";

import { clamp } from "@/lib/utils";

export type SoundPrefs = {
  muted: boolean;
  volume: number;             // 0..0.7
  firstInteraction: boolean;
};

const KEY = "kufundza_sound_prefs";

export const VOLUME_MAX = 0.7;

export const defaultSoundPrefs: SoundPrefs = {
  muted: true,
  volume: 0.5,
  firstInteraction: true,
};

export function loadSoundPrefs(): SoundPrefs {
  if (typeof window === "undefined") return defaultSoundPrefs;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultSoundPrefs;
    const parsed = JSON.parse(raw) as Partial<SoundPrefs>;
    return {
      muted: parsed.muted ?? defaultSoundPrefs.muted,
      volume: clamp(parsed.volume ?? defaultSoundPrefs.volume, 0, VOLUME_MAX),
      firstInteraction:
        parsed.firstInteraction ?? defaultSoundPrefs.firstInteraction,
    };
  } catch {
    return defaultSoundPrefs;
  }
}

export function saveSoundPrefs(prefs: SoundPrefs): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: SoundPrefs = {
      muted: prefs.muted,
      volume: clamp(prefs.volume, 0, VOLUME_MAX),
      firstInteraction: prefs.firstInteraction,
    };
    window.localStorage.setItem(KEY, JSON.stringify(normalized));
  } catch {
    // localStorage may be unavailable (private mode, quota); preferences are best-effort.
  }
}
```

- [ ] **Step 2: Verify `clamp` exists in `lib/utils.ts`**

```bash
grep -n "export function clamp" lib/utils.ts
```
Expected: a line like `export function clamp(...)`. If missing, add this to `lib/utils.ts`:
```ts
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
```
(`lib/storage.ts` already imports it, so it should exist.)

- [ ] **Step 3: Type-check**

```bash
pnpm tsc --noEmit
```
Expected: no errors related to `lib/sound-prefs.ts`.

- [ ] **Step 4: Commit**

```bash
git add lib/sound-prefs.ts
git commit -m "feat(sounds): add SoundPrefs persistence helpers"
```

---

## Task 3: Create `lib/sounds.ts` (SoundManager singleton)

**Files:**
- Create: `lib/sounds.ts`

- [ ] **Step 1: Create the file with the catalog and types**

Create `lib/sounds.ts` with exactly this content:

```ts
"use client";

import { Howl } from "howler";
import {
  defaultSoundPrefs,
  loadSoundPrefs,
  saveSoundPrefs,
  VOLUME_MAX,
  type SoundPrefs,
} from "@/lib/sound-prefs";
import { clamp } from "@/lib/utils";

export type SoundEvent =
  | "click"
  | "pop"
  | "whoosh"
  | "chip"
  | "xp_gain"
  | "level_up"
  | "badge_unlock"
  | "quiz_correct"
  | "quiz_wrong"
  | "lesson_complete"
  | "certificate"
  | "eco_hello"
  | "eco_thinking"
  | "eco_happy"
  | "ambient_savanna";

type AmbientEvent = Extract<SoundEvent, `ambient_${string}`>;

export interface PlayOptions {
  volume?: number; // overrides baseVolume for this play only
}

export interface SoundSnapshot {
  muted: boolean;
  volume: number;
  firstInteraction: boolean;
  enabled: boolean;
}

interface SoundDef {
  src: string[];
  preload: boolean;
  baseVolume: number;
  loop?: boolean;
  debounceMs?: number;
}

const DEFAULT_DEBOUNCE_MS = 100;

const SOUND_CATALOG: Record<SoundEvent, SoundDef> = {
  click:           { src: ["/sounds/click.mp3", "/sounds/click.ogg"],                     preload: true,  baseVolume: 0.5, debounceMs: 60 },
  pop:             { src: ["/sounds/pop.mp3", "/sounds/pop.ogg"],                         preload: true,  baseVolume: 0.6 },
  whoosh:          { src: ["/sounds/whoosh.mp3", "/sounds/whoosh.ogg"],                   preload: true,  baseVolume: 0.4 },
  chip:            { src: ["/sounds/chip.mp3", "/sounds/chip.ogg"],                       preload: true,  baseVolume: 0.5 },
  xp_gain:         { src: ["/sounds/xp_gain.mp3", "/sounds/xp_gain.ogg"],                 preload: true,  baseVolume: 0.7 },
  level_up:        { src: ["/sounds/level_up.mp3", "/sounds/level_up.ogg"],               preload: true,  baseVolume: 0.8 },
  badge_unlock:    { src: ["/sounds/badge_unlock.mp3", "/sounds/badge_unlock.ogg"],       preload: true,  baseVolume: 0.7 },
  quiz_correct:    { src: ["/sounds/quiz_correct.mp3", "/sounds/quiz_correct.ogg"],       preload: true,  baseVolume: 0.7 },
  quiz_wrong:      { src: ["/sounds/quiz_wrong.mp3", "/sounds/quiz_wrong.ogg"],           preload: true,  baseVolume: 0.5 },
  lesson_complete: { src: ["/sounds/lesson_complete.mp3", "/sounds/lesson_complete.ogg"], preload: false, baseVolume: 0.8 },
  certificate:     { src: ["/sounds/certificate.mp3", "/sounds/certificate.ogg"],         preload: false, baseVolume: 0.85 },
  eco_hello:       { src: ["/sounds/eco_hello.mp3", "/sounds/eco_hello.ogg"],             preload: true,  baseVolume: 0.7 },
  eco_thinking:    { src: ["/sounds/eco_thinking.mp3", "/sounds/eco_thinking.ogg"],       preload: true,  baseVolume: 0.4, debounceMs: 400 },
  eco_happy:       { src: ["/sounds/eco_happy.mp3", "/sounds/eco_happy.ogg"],             preload: false, baseVolume: 0.7 },
  ambient_savanna: { src: ["/sounds/ambient_savanna.mp3", "/sounds/ambient_savanna.ogg"], preload: false, baseVolume: 0.2, loop: true },
};

const FLAG_ENABLED =
  (process.env.NEXT_PUBLIC_SOUNDS_ENABLED ?? "true") === "true";

export interface SoundManager {
  play(event: SoundEvent, opts?: PlayOptions): void;
  stop(event: SoundEvent): void;
  startAmbient(event: AmbientEvent): void;
  stopAmbient(): void;
  isMuted(): boolean;
  toggleMute(): void;
  setVolume(v: number): void;
  getVolume(): number;
  hasInteracted(): boolean;
  markInteracted(): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): SoundSnapshot;
  getServerSnapshot(): SoundSnapshot;
}

function createNoopManager(enabled: boolean): SoundManager {
  const snapshot: SoundSnapshot = {
    muted: true,
    volume: 0,
    firstInteraction: true,
    enabled,
  };
  return {
    play: () => {},
    stop: () => {},
    startAmbient: () => {},
    stopAmbient: () => {},
    isMuted: () => true,
    toggleMute: () => {},
    setVolume: () => {},
    getVolume: () => 0,
    hasInteracted: () => false,
    markInteracted: () => {},
    subscribe: () => () => {},
    getSnapshot: () => snapshot,
    getServerSnapshot: () => snapshot,
  };
}

function createBrowserManager(): SoundManager {
  const prefs: SoundPrefs = loadSoundPrefs();
  const howls = new Map<SoundEvent, Howl>();
  const loadStatus = new Map<SoundEvent, "ok" | "loading" | "error">();
  const warnedMissing = new Set<SoundEvent>();
  const lastPlayedAt = new Map<SoundEvent, number>();
  const listeners = new Set<() => void>();
  let currentAmbient: AmbientEvent | null = null;

  const motionMql =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  let motionReduced = motionMql?.matches ?? false;
  motionMql?.addEventListener?.("change", (ev) => {
    motionReduced = ev.matches;
    if (motionReduced && currentAmbient) stopAmbient();
    notify();
  });

  function snapshot(): SoundSnapshot {
    return {
      muted: prefs.muted,
      volume: prefs.volume,
      firstInteraction: prefs.firstInteraction,
      enabled: true,
    };
  }

  function notify() {
    for (const l of listeners) l();
  }

  function persist() {
    saveSoundPrefs(prefs);
  }

  function getOrCreateHowl(event: SoundEvent): Howl | null {
    const cached = howls.get(event);
    if (cached) return cached;
    const def = SOUND_CATALOG[event];
    if (!def) return null;
    loadStatus.set(event, "loading");
    const howl = new Howl({
      src: def.src,
      preload: def.preload,
      loop: def.loop ?? false,
      volume: 0,
      onload: () => loadStatus.set(event, "ok"),
      onloaderror: () => {
        loadStatus.set(event, "error");
        if (
          process.env.NODE_ENV === "development" &&
          !warnedMissing.has(event)
        ) {
          warnedMissing.add(event);
          console.warn(
            `[sounds] missing asset for "${event}" — expected at ${def.src[0]}. ` +
              `See public/sounds/SOUNDS.md for download sources.`,
          );
        }
      },
    });
    howls.set(event, howl);
    return howl;
  }

  function effectiveVolume(event: SoundEvent, override?: number): number {
    if (prefs.muted) return 0;
    const def = SOUND_CATALOG[event];
    const base = override ?? def.baseVolume;
    const v = clamp(prefs.volume, 0, VOLUME_MAX) * base;
    return motionReduced ? v * 0.5 : v;
  }

  function play(event: SoundEvent, opts?: PlayOptions): void {
    if (motionReduced && event.startsWith("ambient_")) return;
    if (prefs.muted) return;
    if (loadStatus.get(event) === "error") return;

    const def = SOUND_CATALOG[event];
    const debounce = def.debounceMs ?? DEFAULT_DEBOUNCE_MS;
    const now = Date.now();
    const last = lastPlayedAt.get(event) ?? 0;
    if (now - last < debounce) return;
    lastPlayedAt.set(event, now);

    const howl = getOrCreateHowl(event);
    if (!howl) return;
    howl.volume(effectiveVolume(event, opts?.volume));
    howl.play();
  }

  function stop(event: SoundEvent): void {
    const howl = howls.get(event);
    howl?.stop();
  }

  function startAmbient(event: AmbientEvent): void {
    if (motionReduced) return;
    if (prefs.muted) return;
    if (currentAmbient && currentAmbient !== event) stopAmbient();
    currentAmbient = event;
    const howl = getOrCreateHowl(event);
    if (!howl) return;
    howl.volume(effectiveVolume(event));
    if (!howl.playing()) howl.play();
  }

  function stopAmbient(): void {
    if (!currentAmbient) return;
    howls.get(currentAmbient)?.stop();
    currentAmbient = null;
  }

  function isMuted(): boolean {
    return prefs.muted;
  }

  function toggleMute(): void {
    prefs.muted = !prefs.muted;
    if (prefs.muted) {
      // Stop everything currently playing.
      for (const howl of howls.values()) howl.stop();
      currentAmbient = null;
    }
    markInteracted();
    persist();
    notify();
  }

  function setVolume(v: number): void {
    prefs.volume = clamp(v, 0, VOLUME_MAX);
    // Apply to anything currently playing (ambient is the main case).
    if (currentAmbient) {
      const howl = howls.get(currentAmbient);
      howl?.volume(effectiveVolume(currentAmbient));
    }
    persist();
    notify();
  }

  function getVolume(): number {
    return prefs.volume;
  }

  function hasInteracted(): boolean {
    return !prefs.firstInteraction;
  }

  function markInteracted(): void {
    if (!prefs.firstInteraction) return;
    prefs.firstInteraction = false;
    persist();
    notify();
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    play,
    stop,
    startAmbient,
    stopAmbient,
    isMuted,
    toggleMute,
    setVolume,
    getVolume,
    hasInteracted,
    markInteracted,
    subscribe,
    getSnapshot: snapshot,
    getServerSnapshot: () => ({
      muted: defaultSoundPrefs.muted,
      volume: defaultSoundPrefs.volume,
      firstInteraction: defaultSoundPrefs.firstInteraction,
      enabled: true,
    }),
  };
}

export const soundManager: SoundManager =
  typeof window === "undefined" || !FLAG_ENABLED
    ? createNoopManager(FLAG_ENABLED)
    : createBrowserManager();
```

- [ ] **Step 2: Type-check**

```bash
pnpm tsc --noEmit
```
Expected: no errors. If `Howl` import fails, re-check Task 1 install.

- [ ] **Step 3: Build to ensure SSR safety**

```bash
pnpm build
```
Expected: build succeeds. (If it fails with `window is not defined`, the SSR guard logic is wrong — recheck the `typeof window === "undefined"` branch and the `"use client"` directive.)

- [ ] **Step 4: Commit**

```bash
git add lib/sounds.ts
git commit -m "feat(sounds): add SoundManager singleton with catalog"
```

---

## Task 4: Create `hooks/useSound.ts`

**Files:**
- Create: `hooks/useSound.ts`

- [ ] **Step 1: Create the hooks directory if missing**

```bash
mkdir -p hooks
```

- [ ] **Step 2: Create the file**

Create `hooks/useSound.ts` with exactly this content:

```ts
"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  soundManager,
  type PlayOptions,
  type SoundEvent,
} from "@/lib/sounds";

export function useSound() {
  const snapshot = useSyncExternalStore(
    soundManager.subscribe,
    soundManager.getSnapshot,
    soundManager.getServerSnapshot,
  );

  const play = useCallback(
    (event: SoundEvent, opts?: PlayOptions) => soundManager.play(event, opts),
    [],
  );

  const stop = useCallback(
    (event: SoundEvent) => soundManager.stop(event),
    [],
  );

  const toggleMute = useCallback(() => soundManager.toggleMute(), []);
  const setVolume = useCallback((v: number) => soundManager.setVolume(v), []);

  return {
    play,
    stop,
    toggleMute,
    setVolume,
    isMuted: snapshot.muted,
    volume: snapshot.volume,
    firstInteraction: snapshot.firstInteraction,
    enabled: snapshot.enabled,
  };
}

/**
 * Loops `eco_thinking` at its debounce interval while `active` is true.
 * Used to give Eco a "thinking" vocalization during chat streaming.
 */
export function useThinkingSound(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    soundManager.play("eco_thinking");
    const handle = window.setInterval(() => {
      soundManager.play("eco_thinking");
    }, 800);
    return () => {
      window.clearInterval(handle);
      soundManager.stop("eco_thinking");
    };
  }, [active]);
}
```

- [ ] **Step 3: Type-check**

```bash
pnpm tsc --noEmit
```
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add hooks/useSound.ts
git commit -m "feat(sounds): add useSound + useThinkingSound hooks"
```

---

## Task 5: Create `components/sound-toggle.tsx`

**Files:**
- Create: `components/sound-toggle.tsx`

- [ ] **Step 1: Create the file**

Create `components/sound-toggle.tsx` with exactly this content:

```tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/hooks/useSound";

export function SoundToggle() {
  const { isMuted, toggleMute, firstInteraction, enabled } = useSound();

  const label = enabled
    ? isMuted
      ? "Ativar sons"
      : "Desativar sons"
    : "Sons desativados nesta build";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleMute}
        disabled={!enabled}
        aria-label={label}
        aria-pressed={!isMuted}
        title={label}
        className={
          "tap-pop grid h-12 w-12 place-items-center rounded-full border-[3px] border-terra/15 bg-white shadow-chunk transition hover:bg-creme-dark focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sol disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        {isMuted ? (
          <VolumeX className="h-5 w-5 text-terra-soft" strokeWidth={2.8} />
        ) : (
          <Volume2 className="h-5 w-5 text-terra" strokeWidth={2.8} />
        )}
      </button>

      <AnimatePresence>
        {enabled && firstInteraction && isMuted ? (
          <motion.div
            key="sound-tip"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-40 whitespace-nowrap rounded-2xl border-[3px] border-sol/40 bg-white px-3 py-1.5 text-xs font-extrabold text-terra shadow-chunk"
            role="status"
          >
            🔊 Toque para ativar os sons!
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: Type-check**

```bash
pnpm tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/sound-toggle.tsx
git commit -m "feat(sounds): add SoundToggle component with first-visit tooltip"
```

---

## Task 6: Create `public/sounds/` directory with curated sources

**Files:**
- Create: `public/sounds/.gitkeep`
- Create: `public/sounds/SOUNDS.md`

- [ ] **Step 1: Create the directory and `.gitkeep`**

```bash
mkdir -p public/sounds
touch public/sounds/.gitkeep
```

- [ ] **Step 2: Create the curation document**

Create `public/sounds/SOUNDS.md` with exactly this content:

````markdown
# Catálogo de sons — Kufundza

Esta pasta deve conter um par de arquivos `.mp3` + `.ogg` para cada evento listado.
Enquanto os arquivos não estiverem presentes, o sistema degrada silenciosamente
(o console em modo dev mostra um warn único por evento ausente).

## Como baixar

1. Abra o link primário de cada linha.
2. Baixe em `.mp3` (qualidade ~128 kbps é suficiente — sons curtos).
3. Converta uma cópia para `.ogg` (use `ffmpeg -i x.mp3 -c:a libvorbis -q:a 4 x.ogg` ou ferramenta similar).
4. Salve com o nome exato indicado na coluna "Arquivo".
5. Se a licença for **CC-BY**, adicione o crédito em `ATTRIBUTION.md` (criar se ainda não existe).

## Fontes recomendadas (todas têm catálogo CC0 / CC-BY / royalty-free)

- **Freesound.org** — exige login grátis. Filtre por "Creative Commons 0".
- **Pixabay Sounds** — pixabay.com/sound-effects/ (Pixabay License — uso comercial ok, sem atribuição obrigatória).
- **Mixkit** — mixkit.co/free-sound-effects/ (Mixkit License — uso comercial ok, sem atribuição).

> **Nota para implementador:** as URLs específicas devem ser pesquisadas no momento
> do download. As três fontes acima cobrem todos os 15 eventos abaixo. Procure por
> termos como: "ui click soft", "magic chime kids", "coin pickup", "lion roar cute",
> "soft buzzer", "fanfare short", "savanna ambient birds".

## Catálogo de eventos

| Evento | Arquivo (esperado) | Duração alvo | Vibe | Sugestão de busca |
|---|---|---|---|---|
| `click` | `click.mp3` / `click.ogg` | 80–200ms | clique suave, neutro | "soft ui click", "tap pop kids" |
| `pop` | `pop.mp3` / `pop.ogg` | 150–300ms | bolha estourando | "bubble pop", "card open" |
| `whoosh` | `whoosh.mp3` / `whoosh.ogg` | 300–500ms | passagem leve | "soft whoosh transition" |
| `chip` | `chip.mp3` / `chip.ogg` | 100–200ms | sino curto / chime | "chip select", "ui chime short" |
| `xp_gain` | `xp_gain.mp3` / `xp_gain.ogg` | 400–800ms | moeda alegre | "coin pickup", "xp gain rpg" |
| `level_up` | `level_up.mp3` / `level_up.ogg` | 1–1.5s | fanfarra curta | "level up short fanfare" |
| `badge_unlock` | `badge_unlock.mp3` / `badge_unlock.ogg` | 1–1.5s | sino mágico | "magic chime achievement" |
| `quiz_correct` | `quiz_correct.mp3` / `quiz_correct.ogg` | 600ms–1.2s | ding alegre | "correct answer kids" |
| `quiz_wrong` | `quiz_wrong.mp3` / `quiz_wrong.ogg` | 400–800ms | "ops!" gentil, NUNCA buzzer agressivo | "soft wrong gentle kids", "ops bonk soft" |
| `lesson_complete` | `lesson_complete.mp3` / `lesson_complete.ogg` | 1.5–2.5s | palmas + confete | "complete success kids", "lesson done" |
| `certificate` | `certificate.mp3` / `certificate.ogg` | 2–3s | fanfarra completa | "achievement fanfare full" |
| `eco_hello` | `eco_hello.mp3` / `eco_hello.ogg` | 700ms–1.2s | rugido fofo de leão filhote | "cute lion cub roar", "baby lion growl friendly" |
| `eco_thinking` | `eco_thinking.mp3` / `eco_thinking.ogg` | 300–500ms | murmúrio curto | "hmm thinking kids", "soft thinking sound" |
| `eco_happy` | `eco_happy.mp3` / `eco_happy.ogg` | 800ms–1.5s | rugido alegre | "happy lion cub", "celebrating animal" |
| `ambient_savanna` | `ambient_savanna.mp3` / `ambient_savanna.ogg` | 30–60s (loop seamless) | savana africana | "savanna ambient", "african bush birds" |

## Licenças aceitas

- ✅ CC0 (domínio público)
- ✅ Pixabay License
- ✅ Mixkit License
- ✅ CC-BY (com crédito em `ATTRIBUTION.md`)
- ❌ CC-BY-NC (não-comercial — incompatível com projeto educativo distribuído)
- ❌ Royalty-free pago sem termos explícitos

## Tamanho do bundle

Mantenha cada arquivo curto ≤ 50 KB. `ambient_savanna` pode chegar a ~500 KB
(é lazy-loaded, não entra no preload).
````

- [ ] **Step 3: Commit**

```bash
git add public/sounds/
git commit -m "docs(sounds): add sounds directory with curation guide"
```

---

## Task 7: Add feature flag to `.env.example`

**Files:**
- Modify: `.env.example`

- [ ] **Step 1: Read current state**

Open `.env.example` and confirm content (it was sanitized earlier). Last line should be `AI_PROVIDER_PRIORITY=ollama,gemini,groq,hf`.

- [ ] **Step 2: Append the flag**

Add to the bottom of `.env.example`:
```
# Sons (Howler). Mude para "false" para desativar todo o sistema de áudio em build time.
NEXT_PUBLIC_SOUNDS_ENABLED=true
```

- [ ] **Step 3: Commit**

```bash
git add .env.example
git commit -m "chore(env): add NEXT_PUBLIC_SOUNDS_ENABLED flag"
```

---

## Task 8: Integrate `<SoundToggle />` into `TopBar`

**Files:**
- Modify: `components/top-bar.tsx`

- [ ] **Step 1: Add import**

In `components/top-bar.tsx`, after the existing import block (after line 5 `import { Award, ChevronLeft } from "lucide-react";`), add:

```tsx
import { SoundToggle } from "@/components/sound-toggle";
```

- [ ] **Step 2: Render the toggle before the profile button**

Locate the profile button JSX in `components/top-bar.tsx` (currently at lines 64–70):

```tsx
          <button
            type="button"
            className="tap-pop grid h-12 w-12 place-items-center rounded-full border-[3px] border-terra/15 bg-white text-2xl shadow-chunk hover:bg-creme-dark"
            aria-label="Meu perfil"
          >
            {avatar}
          </button>
```

Insert `<SoundToggle />` immediately **before** that block, so the final order inside the right-hand `div` is: streak → level → **sound toggle** → profile → rightSlot.

New block to insert:
```tsx
          <SoundToggle />
```

- [ ] **Step 3: Type-check + build**

```bash
pnpm tsc --noEmit && pnpm build
```
Expected: both pass.

- [ ] **Step 4: Manual smoke test**

```bash
pnpm dev
```
Open `http://localhost:3000/aprender` (or any page rendering `TopBar`). Verify:
- A round speaker icon (muted variant `VolumeX`) appears between the level badge and the profile avatar.
- A tooltip "🔊 Toque para ativar os sons!" appears below the icon on first load (assuming `localStorage` is clean).
- Clicking the icon: tooltip disappears, icon switches to `Volume2` (unmuted state).
- Reload: state persists (icon stays unmuted, no tooltip).
- Tab navigation reaches the button; pressing Enter toggles it.

Stop dev server (`Ctrl-C`) before committing.

- [ ] **Step 5: Commit**

```bash
git add components/top-bar.tsx
git commit -m "feat(top-bar): mount global SoundToggle"
```

---

## Task 9: Add `click` sound to `BigButton`

**Files:**
- Modify: `components/big-button.tsx`

- [ ] **Step 1: Add import and prop type**

At the top of `components/big-button.tsx`, after `import { cn } from "@/lib/utils";` (line 6), add:

```tsx
import { soundManager } from "@/lib/sounds";
```

In the `BaseProps` type (currently lines 10–17), add `silent?: boolean;`:

```tsx
type BaseProps = {
  variant?: Variant;
  size?: "md" | "lg" | "xl";
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  silent?: boolean;
};
```

- [ ] **Step 2: Wire `silent` through `BigButton`**

Replace the current `BigButton` function (lines 49–71) with:

```tsx
export function BigButton({
  variant = "primary",
  size = "lg",
  iconLeft,
  iconRight,
  className,
  children,
  silent,
  onClick,
  ...rest
}: ButtonProps) {
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (ev) => {
    if (!silent) soundManager.play("click");
    onClick?.(ev);
  };

  return (
    <motion.button
      whileHover={{ y: -3, rotate: -0.4 }}
      whileTap={{ y: 4, rotate: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={buttonClasses(variant, size, className)}
      onClick={handleClick}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {iconLeft ? <span className="text-2xl leading-none">{iconLeft}</span> : null}
      <span className="leading-none">{children}</span>
      {iconRight ? <span className="text-2xl leading-none">{iconRight}</span> : null}
    </motion.button>
  );
}
```

Note: `onClick` is destructured separately so we can wrap it; the rest spread continues to pass other button attributes (e.g., `disabled`, `type`).

- [ ] **Step 3: Type-check + build**

```bash
pnpm tsc --noEmit && pnpm build
```
Expected: both pass.

- [ ] **Step 4: Manual smoke test**

```bash
pnpm dev
```
- Go to `/comecar`, click "Continuar". With mute ON (default), no sound; with mute OFF, a `click` sound plays each press (silent if `/sounds/click.mp3` is absent — check dev console for the one-time warn).
- Spam-click a `BigButton`: no audible cacophony (60ms debounce limits repeats).

Stop dev server before committing.

- [ ] **Step 5: Commit**

```bash
git add components/big-button.tsx
git commit -m "feat(big-button): play click sound on press (opt-out via silent prop)"
```

---

## Task 10: Play `eco_hello` on `/comecar` mount

**Files:**
- Modify: `app/comecar/page.tsx`

- [ ] **Step 1: Add imports**

In `app/comecar/page.tsx`, modify the first import block. Change line 3:
```tsx
import { useMemo, useState } from "react";
```
to:
```tsx
import { useEffect, useMemo, useState } from "react";
```

Add this import after the existing `MascotReaction` import (after line 9):
```tsx
import { useSound } from "@/hooks/useSound";
```

- [ ] **Step 2: Play on mount**

Inside `ComecarPage` (the function body), immediately after the existing state declarations (after line 32 `const [lang, setLang] = ...`), add:

```tsx
  const { play } = useSound();
  useEffect(() => {
    play("eco_hello");
  }, [play]);
```

- [ ] **Step 3: Type-check + build**

```bash
pnpm tsc --noEmit && pnpm build
```
Expected: both pass.

- [ ] **Step 4: Manual smoke test**

```bash
pnpm dev
```
Navigate to `/comecar` with mute OFF: `eco_hello` plays once on mount (or silent + console warn if asset missing). Refresh the page: it plays again (intentional — fresh mount). Going to `/comecar` from another page also triggers it.

Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add app/comecar/page.tsx
git commit -m "feat(onboarding): play eco_hello when /comecar mounts"
```

---

## Task 11: Wire quiz/XP/thinking sounds in `/aprender/[materia]`

**Files:**
- Modify: `app/aprender/[materia]/page.tsx`

- [ ] **Step 1: Add import**

In `app/aprender/[materia]/page.tsx`, after `import { cn } from "@/lib/utils";` (line 14), add:

```tsx
import { useSound, useThinkingSound } from "@/hooks/useSound";
```

- [ ] **Step 2: Call hooks inside `ChatExperience`**

Inside `ChatExperience` (starting line 23), immediately after the `useChat` destructure block (after line 42), add:

```tsx
  const { play } = useSound();
```

After the `isStreaming` declaration (line 57), add:

```tsx
  useThinkingSound(isStreaming);
```

- [ ] **Step 3: Wire correct / wrong / xp in `pickChoice`**

Replace the current `pickChoice` function (lines 88–96) with:

```tsx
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
```

(Note: `lesson_complete` fires the first time stars reach 5, matching the spec's "concluir lição" trigger using the existing star-cap as the lesson-finished signal.)

- [ ] **Step 4: Type-check + build**

```bash
pnpm tsc --noEmit && pnpm build
```
Expected: both pass.

- [ ] **Step 5: Manual smoke test**

```bash
pnpm dev
```
1. Navigate to a subject under `/aprender/<materia>` (e.g., the one with `multipleChoice` defined in `lib/subjects.ts`).
2. With mute OFF, click the **correct** answer: `quiz_correct` + `xp_gain` play, star count increments, burst animates.
3. Click a **wrong** answer: `quiz_wrong` plays (gentle, not aggressive).
4. Reach 5 stars: `lesson_complete` fires once.
5. Type a free-text message: while Eco is streaming, `eco_thinking` loops at ~800ms intervals; when streaming stops, it stops.
6. Mute toggle silences all of the above immediately.

Stop dev server.

- [ ] **Step 6: Commit**

```bash
git add app/aprender/\[materia\]/page.tsx
git commit -m "feat(aprender): play quiz/xp/lesson/thinking sounds in subject chat"
```

---

## Task 12: Document the sound system in `README.md`

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Inspect current README structure**

```bash
grep -n "^##" README.md
```
This lists section headings. Pick a sensible insertion point — typically just before a "Desenvolvimento" / "Como rodar" section, or appended at the end if no clear slot exists.

- [ ] **Step 2: Add the "Sons e mute" section**

Append (or insert at the chosen location) the following section to `README.md`:

````markdown
## Sons e mute

A aplicação tem uma camada de áudio leve para feedback de cliques, conquistas e
saudações do mascote Eco. As regras principais:

- **Por padrão, na primeira visita o som está MUTADO**. Um pequeno tooltip
  "🔊 Toque para ativar os sons!" aparece no botão de som no topo direito.
- **Volume máximo limitado a 70%** — proteção auditiva para crianças.
- **Preferência persistida** em `localStorage` (chave `kufundza_sound_prefs`).
- **Respeita `prefers-reduced-motion`** — som ambiente é desativado e o volume
  geral é reduzido pela metade.

### Como desativar globalmente

Defina em `.env.local`:

```
NEXT_PUBLIC_SOUNDS_ENABLED=false
```

E reinicie o servidor (`pnpm dev` / `pnpm build`). O botão de som ainda aparece
no header, mas fica desativado visualmente.

### Onde baixar os áudios

A pasta `public/sounds/` contém um `SOUNDS.md` com o catálogo dos 15 eventos
esperados, vibe sugerida e fontes CC0 / Pixabay / Mixkit recomendadas. Enquanto
um arquivo ausente é tolerado (degrada silenciosamente em produção; emite warn
único em dev), recomenda-se ter ao menos `click`, `quiz_correct`, `quiz_wrong`,
`xp_gain` e `eco_hello` para uma experiência mínima.
````

- [ ] **Step 3: Verify Markdown renders**

```bash
head -50 README.md
```
Spot-check that the new section is well-formed.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs(readme): document sound system and mute controls"
```

---

## Task 13: Final integration verification

**Files:** (no changes — verification only)

- [ ] **Step 1: Lint**

```bash
pnpm lint
```
Expected: no new warnings or errors related to the sound system files. If there are pre-existing warnings unrelated to this work, ignore them.

- [ ] **Step 2: Build**

```bash
pnpm build
```
Expected: clean build. Watch for `window is not defined` (SSR leak), missing type exports, or import path issues.

- [ ] **Step 3: Feature-flag off smoke test**

Add a line to `.env.local` (create if absent):
```
NEXT_PUBLIC_SOUNDS_ENABLED=false
```

Then:
```bash
pnpm build && pnpm start
```
Open the app. Verify:
- `<SoundToggle />` renders in TopBar but is disabled (opacity reduced, `title` shows "Sons desativados nesta build").
- No sounds play anywhere.
- No console errors related to Howler or the sound manager.

Remove the line from `.env.local` (or set it back to `true`) when done.

- [ ] **Step 4: Reduced-motion smoke test**

In DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion" → set to `reduce`. With mute OFF:
- Verify no ambient sound plays (n/a since we don't trigger ambient yet, but verify by calling `soundManager.startAmbient('ambient_savanna')` in console — should return without playing).
- Verify other sounds are quieter (volume halved).

- [ ] **Step 5: Empty-assets smoke test**

Confirm `public/sounds/` contains only `.gitkeep` and `SOUNDS.md` (no `.mp3`/`.ogg`). With mute OFF and the app running in dev mode:
- Trigger a button click; check the dev console for the warn:
  `[sounds] missing asset for "click" — expected at /sounds/click.mp3. See public/sounds/SOUNDS.md for download sources.`
- The warn should appear **once per event** (not per click).
- The app does not crash and clicks still register.

- [ ] **Step 6: Accessibility check**

In browser DevTools → Accessibility tab, inspect the SoundToggle button:
- `aria-label` correctly reads "Ativar sons" or "Desativar sons" based on state.
- `aria-pressed` reflects mute state.
- Tab navigation reaches the button; Enter/Space toggles it.

- [ ] **Step 7: Final commit (if anything changed during verification)**

If verification triggered any fixes, commit them with a descriptive message. Otherwise no commit needed — the implementation is done.

```bash
git status
```
Expected: clean working tree.

- [ ] **Step 8: Summary message**

Report back to the user:
- Number of commits added.
- Confirmation that build + lint pass.
- Reminder to download audio assets per `public/sounds/SOUNDS.md`.
- Reminder to rotate the Gemini API key (see prior context — was sanitized but the leaked value may still be active).

---

## Spec coverage check (self-review)

| Spec requirement | Covered by |
|---|---|
| Howler.js dependency | Task 1 |
| `public/sounds/` with `.mp3`+`.ogg` pairs | Task 6 |
| `lib/sounds.ts` central manager | Task 3 |
| `hooks/useSound.ts` | Task 4 |
| `components/sound-toggle.tsx` in header | Tasks 5, 8 |
| `localStorage` key `kufundza_sound_prefs` | Task 2 |
| Preload short sounds, lazy-load long ones | Task 3 (`SOUND_CATALOG.preload`) |
| Full 15-event catalog | Task 3 |
| Mute by default + tooltip on 1st visit | Tasks 2 (default), 5 (tooltip) |
| Volume cap 0.7 | Tasks 2, 3 (`VOLUME_MAX`) |
| 100ms debounce | Task 3 (`DEFAULT_DEBOUNCE_MS`) |
| `prefers-reduced-motion` respect | Task 3 (`motionMql`) |
| `aria-label` + keyboard nav | Task 5 |
| `useSound` API matches spec | Task 4 |
| Curated free sources document | Task 6 |
| Integration in components | Tasks 8, 9, 10, 11 |
| README update | Task 12 |
| `.env.example` flag | Task 7 |
| Feature flag respected | Task 3 (`FLAG_ENABLED`), verified Task 13 |
| Graceful degradation on missing assets | Task 3 (`onloaderror`), verified Task 13 |

All spec requirements have at least one task. Plan is complete.
