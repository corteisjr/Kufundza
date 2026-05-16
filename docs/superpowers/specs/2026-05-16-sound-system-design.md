# Kufundza — Sistema de Som (Design)

Data: 2026-05-16
Produto: Kufundza (Next.js 15 / React 19)
Escopo desta entrega: framework de áudio + integrações chave (não todas)

## 1. Objetivo

Adicionar uma camada de áudio leve, alegre e não-irritante ao Kufundza, com:

- catálogo nomeado de eventos sonoros (click, xp_gain, quiz_correct, eco_hello, etc.);
- controle global de mute e volume, persistido por criança;
- regras de segurança auditiva (volume máximo limitado, mute padrão na 1ª visita);
- respeito a `prefers-reduced-motion`;
- degradação silenciosa quando arquivos de áudio ainda não foram baixados;
- feature flag global via `NEXT_PUBLIC_SOUNDS_ENABLED`.

## 2. Escopo

### Incluído nesta entrega

**Framework completo:**

- `lib/sounds.ts` — singleton `SoundManager` baseado em Howler.
- `lib/sound-prefs.ts` — persistência em `localStorage` (chave `kufundza_sound_prefs`).
- `hooks/useSound.ts` — hook React sincronizado via `useSyncExternalStore`.
- `components/sound-toggle.tsx` — botão acessível com tooltip de primeira visita.
- `public/sounds/.gitkeep` + `public/sounds/SOUNDS.md` — diretório versionado + curadoria de fontes CC0/CC-BY.
- `.env.example` com `NEXT_PUBLIC_SOUNDS_ENABLED=true`.

**Integrações de feature (chave):**

- `components/top-bar.tsx` — botão `<SoundToggle />`.
- `components/big-button.tsx` — som `click` no `onClick` (com opt-out via prop).
- `app/comecar/page.tsx` — `eco_hello` na montagem inicial.
- `app/aprender/[materia]/page.tsx` — `quiz_correct` / `quiz_wrong`, `xp_gain`, `lesson_complete`, e `eco_thinking` enquanto o chat está em streaming.

**Documentação:**

- Seção "Sons e mute" no `README.md`.
- `SOUNDS.md` com tabela curada de URLs de download (Freesound / Pixabay / Mixkit), licenças e atribuição requerida.

### Não incluído nesta entrega

Sons listados no catálogo mas integração adiada (helper pronto + TODO no código onde plugar):

- `pop`, `whoosh`, `chip` (interações finas no chat e listas);
- `level_up`, `badge_unlock`, `certificate` (eventos pontuais em `/conquistas`);
- `eco_happy` (vinculado a marcos grandes ainda não implementados);
- `ambient_savanna` (loop ambiente no dashboard — opcional, requer decisão de UX adicional).

Esses ficam com entrada no `SOUND_CATALOG` e o helper de play funciona — apenas não há call site ainda.

### Explicitamente fora de escopo

- Narração TTS do Eco (planejada para fase 2).
- Web Audio API pura.
- Geração dos arquivos de áudio: o spec cura fontes; o usuário baixa.
- Sons de marcas registradas.

## 3. Decisões arquiteturais

### 3.1 Padrão: singleton + event emitter, não Context

`SoundManager` é uma instância singleton exportada de `lib/sounds.ts`. Estado (mute, volume, debounce) mora no singleton. React se sincroniza via `useSyncExternalStore`.

**Razão:** o app já tem callbacks fora de árvore React (`addXp` em `lib/storage.ts`, callbacks de Framer Motion, handler de XP ao concluir quiz) que vão querer disparar som sem precisar passar por hook. Um Context exigiria propagação de refs ou re-injeção; singleton evita acoplamento e funciona em qualquer call site.

**Como aplicar:** `play()` é callable de qualquer lugar (client). React components/hooks que precisam reagir ao estado (botão de mute) usam o hook que internamente faz `useSyncExternalStore(manager.subscribe, manager.getSnapshot, manager.getServerSnapshot)`.

### 3.2 SSR safety

`lib/sounds.ts` checa `typeof window === 'undefined'` no init e retorna um *no-op manager* (todos os métodos viram noop, snapshot retorna `{ muted: true, volume: 0 }`). Howler só é instanciado em browser. Hook funciona sem mudanças porque `useSyncExternalStore` chama `getServerSnapshot` no servidor.

### 3.3 Feature flag

Se `process.env.NEXT_PUBLIC_SOUNDS_ENABLED !== 'true'` em build time, o singleton vira no-op completo. O `<SoundToggle />` ainda renderiza, mas aparece desativado (ícone esmaecido, `disabled` no botão, tooltip "Sons desativados nesta build"). Isso preserva layout do TopBar e dá pista visual ao operador.

### 3.4 Degradação de assets ausentes

Howler dispara `onloaderror` quando o arquivo não é encontrado. O manager marca o evento como `unavailable` no `loadStatus[event]`. Chamadas subsequentes a `play(event)` viram noop silencioso. Em `NODE_ENV === 'development'`, um `console.warn` único por evento é emitido na primeira tentativa de play.

**Razão:** o time vai baixar os áudios incrementalmente; nada pode quebrar o app antes disso, mas devs locais precisam saber o que falta.

### 3.5 Volume cap

`setVolume(v)` clampa em `[0, 0.7]`. Cada Howl é instanciado com `volume = userVolume * baseVolume`, onde `baseVolume` por evento (em `SOUND_CATALOG`) permite que sons naturalmente "altos" (fanfarra de certificado) sejam normalizados pra baixo.

### 3.6 Mute default na 1ª visita

`loadSoundPrefs()` retorna `{ muted: true, volume: 0.5, firstInteraction: true }` quando `localStorage` está vazio. Quando o usuário toca pela primeira vez no `<SoundToggle />`, `firstInteraction` vira `false` e é persistido. Enquanto for `true`, o toggle renderiza um pequeno tooltip animado "🔊 Toque para ativar os sons!" acima do botão.

**Razão:** autoplay policy de browsers já bloquearia áudio antes de gesto do usuário, e crianças/pais não devem ser surpreendidos por som ao abrir o app.

### 3.7 Reduced motion

Na construção do singleton (apenas em browser), `matchMedia('(prefers-reduced-motion: reduce)')` é avaliado:

- se `true`: `ambient_*` é ignorado por completo (start vira noop); volume efetivo de todos os outros sons é multiplicado por 0.5.
- O manager também escuta `change` do MediaQueryList e atualiza dinamicamente.

### 3.8 Debounce anti-sobreposição

Cada evento tem um campo opcional `debounceMs` (default 100ms). `play(event)` compara `Date.now() - lastPlayedAt[event]`; se menor que o debounce, retorna sem tocar. Evita "metralhadora" de cliques rápidos.

## 4. Componentes

### 4.1 `lib/sounds.ts`

Exporta:

```ts
export type SoundEvent =
  | 'click' | 'pop' | 'whoosh' | 'chip'
  | 'xp_gain' | 'level_up' | 'badge_unlock'
  | 'quiz_correct' | 'quiz_wrong' | 'lesson_complete' | 'certificate'
  | 'eco_hello' | 'eco_thinking' | 'eco_happy'
  | 'ambient_savanna';

export interface PlayOptions {
  volume?: number;       // override do baseVolume, ainda multiplicado por userVolume e clampado
}

export interface SoundManager {
  play(event: SoundEvent, opts?: PlayOptions): void;
  stop(event: SoundEvent): void;
  startAmbient(event: Extract<SoundEvent, `ambient_${string}`>): void;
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

export interface SoundSnapshot {
  muted: boolean;
  volume: number;
  firstInteraction: boolean;
  enabled: boolean;       // false se feature flag off
}

export const soundManager: SoundManager;
```

Catálogo interno (não exportado, mas inspecionável):

```ts
const SOUND_CATALOG: Record<SoundEvent, SoundDef> = {
  click:           { src: ['/sounds/click.mp3', '/sounds/click.ogg'],           preload: true,  baseVolume: 0.5, debounceMs: 60 },
  pop:             { src: ['/sounds/pop.mp3', '/sounds/pop.ogg'],               preload: true,  baseVolume: 0.6 },
  whoosh:          { src: ['/sounds/whoosh.mp3', '/sounds/whoosh.ogg'],         preload: true,  baseVolume: 0.4 },
  chip:            { src: ['/sounds/chip.mp3', '/sounds/chip.ogg'],             preload: true,  baseVolume: 0.5 },
  xp_gain:         { src: ['/sounds/xp_gain.mp3', '/sounds/xp_gain.ogg'],       preload: true,  baseVolume: 0.7 },
  level_up:        { src: ['/sounds/level_up.mp3', '/sounds/level_up.ogg'],     preload: true,  baseVolume: 0.8 },
  badge_unlock:    { src: ['/sounds/badge_unlock.mp3', '/sounds/badge_unlock.ogg'], preload: true, baseVolume: 0.7 },
  quiz_correct:    { src: ['/sounds/quiz_correct.mp3', '/sounds/quiz_correct.ogg'], preload: true, baseVolume: 0.7 },
  quiz_wrong:      { src: ['/sounds/quiz_wrong.mp3', '/sounds/quiz_wrong.ogg'], preload: true, baseVolume: 0.5 },
  lesson_complete: { src: ['/sounds/lesson_complete.mp3', '/sounds/lesson_complete.ogg'], preload: false, baseVolume: 0.8 },
  certificate:     { src: ['/sounds/certificate.mp3', '/sounds/certificate.ogg'], preload: false, baseVolume: 0.85 },
  eco_hello:       { src: ['/sounds/eco_hello.mp3', '/sounds/eco_hello.ogg'],   preload: true,  baseVolume: 0.7 },
  eco_thinking:    { src: ['/sounds/eco_thinking.mp3', '/sounds/eco_thinking.ogg'], preload: true, baseVolume: 0.4, debounceMs: 400 },
  eco_happy:       { src: ['/sounds/eco_happy.mp3', '/sounds/eco_happy.ogg'],   preload: false, baseVolume: 0.7 },
  ambient_savanna: { src: ['/sounds/ambient_savanna.mp3', '/sounds/ambient_savanna.ogg'], preload: false, baseVolume: 0.2, loop: true },
};
```

### 4.2 `lib/sound-prefs.ts`

Espelha o estilo de `lib/storage.ts`:

```ts
export type SoundPrefs = {
  muted: boolean;
  volume: number;             // 0..0.7
  firstInteraction: boolean;
};

const KEY = 'kufundza_sound_prefs';

export const defaultSoundPrefs: SoundPrefs = {
  muted: true,
  volume: 0.5,
  firstInteraction: true,
};

export function loadSoundPrefs(): SoundPrefs;
export function saveSoundPrefs(prefs: SoundPrefs): void;
```

SSR-safe (early return em `typeof window === 'undefined'`).

### 4.3 `hooks/useSound.ts`

```ts
export function useSound(): {
  play: (event: SoundEvent, opts?: PlayOptions) => void;
  stop: (event: SoundEvent) => void;
  isMuted: boolean;
  toggleMute: () => void;
  volume: number;
  setVolume: (v: number) => void;
  enabled: boolean;
};
```

Internamente: `useSyncExternalStore(soundManager.subscribe, soundManager.getSnapshot, soundManager.getServerSnapshot)`. Retorna funções estáveis (binds ou refs) para não causar re-render desnecessário em componentes que só consomem `play`.

Variante derivada (mesmo arquivo):

```ts
export function useThinkingSound(active: boolean): void;
```

Liga `eco_thinking` em loop curto enquanto `active === true`. Usa o debounce embutido pra não saturar; para no `useEffect` cleanup.

### 4.4 `components/sound-toggle.tsx`

`'use client'`. Botão circular ~40px que combina com o estilo do `TopBar` (mesma família de `border-[3px] border-terra/15 bg-white shadow-chunk`).

- Ícone Lucide `Volume2` (não mutado) vs `VolumeX` (mutado).
- `aria-label` dinâmico: "Ativar sons" / "Desativar sons".
- Navegável por teclado, `focus-visible:ring`.
- Se `firstInteraction === true`: renderiza um tooltip flutuante abaixo do botão "🔊 Toque para ativar os sons!" com leve bounce (Framer Motion). Some no primeiro click.
- Se `enabled === false` (feature flag off): `disabled`, opacity reduzida, tooltip "Sons desativados nesta build" no hover.

### 4.5 Modificações em arquivos existentes

| Arquivo | Mudança |
|---|---|
| `components/top-bar.tsx` | Importar e renderizar `<SoundToggle />` antes do botão de perfil (à esquerda dele). |
| `components/big-button.tsx` | Aceitar prop opcional `silent?: boolean`; quando ausente, disparar `play('click')` antes do `onClick` original. |
| `app/comecar/page.tsx` | `useEffect(() => { play('eco_hello'); }, [])` na montagem inicial. |
| `app/aprender/[materia]/page.tsx` | Em handlers de quiz: `play('quiz_correct')` / `play('quiz_wrong')`. Após `addXp`: `play('xp_gain')`. Ao concluir lição: `play('lesson_complete')`. Para o chat: `useThinkingSound(isLoading)`. |
| `README.md` | Adicionar seção curta "Sons e mute" com: como ativar, onde está o botão, onde baixar os áudios, como desligar via env. |
| `.env.example` | Criar com `NEXT_PUBLIC_SOUNDS_ENABLED=true`. |

`lib/storage.ts` **não é tocado** — `addXp` permanece puro. O caller (componente que chama `addXp`) é quem dispara o som; isso evita acoplar storage com áudio.

## 5. Catálogo curado de fontes (`public/sounds/SOUNDS.md`)

Arquivo gerado contém tabela:

| Evento | Sugestão (1ª opção) | Licença | Notas |
|---|---|---|---|
| click | freesound.org/people/... | CC0 | curto, suave |
| ... | ... | ... | ... |

Cada linha terá:

- 1 link primário e 1-2 alternativos;
- licença explícita (CC0 / CC-BY / Pixabay-License / Mixkit-License);
- duração esperada;
- nota de atribuição (se CC-BY).

URLs não são geradas neste design — serão pesquisadas e listadas durante implementação a partir de Freesound/Pixabay Sounds/Mixkit (as três fontes citadas pelo usuário).

## 6. Regras de UX (resumo enforced no código)

| Regra | Onde é enforced |
|---|---|
| Mute por padrão na 1ª visita | `loadSoundPrefs` retorna `muted: true` quando vazio |
| Tooltip "Toque para ativar" | `SoundToggle` enquanto `firstInteraction === true` |
| Volume cap 0.7 | `setVolume` clampa em `[0, 0.7]` |
| Sem sobreposição (debounce 100ms) | `SoundManager.play` checa `lastPlayedAt[event]` |
| `prefers-reduced-motion` | Init do manager; ambient desativado, volume × 0.5 |
| `aria-label` claro + teclado | `SoundToggle` |
| Feature flag respeitado | Manager fica em modo no-op quando flag != 'true' |

## 7. Plano de testes manuais

Após implementação:

1. Build de dev sem nenhum `.mp3` em `/public/sounds/`: app não quebra; console em dev mostra warnings; mute toggle aparece e alterna estado.
2. Baixar 1 arquivo (ex.: `click.mp3`) e testar: som toca apenas com mute off.
3. Toggle mute → estado persiste após reload (`localStorage`).
4. Primeira visita (limpar `localStorage`): mute on + tooltip visível; após clicar, tooltip some e fica off.
5. `NEXT_PUBLIC_SOUNDS_ENABLED=false`: toggle renderiza desativado, nenhum som toca.
6. Browser com reduced-motion ativado: nenhum ambient, volume reduzido.
7. Spam de cliques no `BigButton`: sem cacofonia (debounce funciona).
8. Verificar `aria-label` muda corretamente entre estados.

## 8. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Howler causa hidration mismatch em SSR | No-op manager no servidor + `useSyncExternalStore` com snapshot fixo |
| Crianças subindo volume do sistema; nosso 0.7 pode ainda ser alto | Documentar no README que volume do dispositivo controla teto absoluto |
| Devs esquecerem de baixar áudios | `SOUNDS.md` na raiz da pasta + warn em dev |
| Bundle size de Howler (~7KB gzip) | Aceitável; sem alternativa mais leve com sprite/format fallback |
| Eco_thinking em chat rápido vira metralhadora | `debounceMs: 400` no catálogo; cleanup do `useEffect` cancela |

## 9. Estrutura final de arquivos

```
kufundza/
├── .env.example                                  (novo)
├── README.md                                     (modificado)
├── lib/
│   ├── sounds.ts                                 (novo)
│   └── sound-prefs.ts                            (novo)
├── hooks/
│   └── useSound.ts                               (novo)
├── components/
│   ├── sound-toggle.tsx                          (novo)
│   ├── top-bar.tsx                               (modificado)
│   └── big-button.tsx                            (modificado)
├── app/
│   ├── comecar/page.tsx                          (modificado)
│   └── aprender/[materia]/page.tsx               (modificado)
└── public/
    └── sounds/
        ├── .gitkeep                              (novo)
        └── SOUNDS.md                             (novo, curadoria)
```

## 10. Critérios de aceite

- [ ] `pnpm build` passa sem warnings novos.
- [ ] `pnpm lint` passa.
- [ ] Toggle de som visível e funcional no TopBar de todas as páginas.
- [ ] Preferência de mute persiste em `localStorage`.
- [ ] App não quebra com `/public/sounds/` vazio.
- [ ] `NEXT_PUBLIC_SOUNDS_ENABLED=false` desativa todo o sistema (build-time).
- [ ] Pelo menos 3 sons integrados funcionam end-to-end quando arquivos estão presentes (click, xp_gain, eco_hello).
- [ ] `SOUNDS.md` lista URLs CC0/CC-BY para todos os 15 eventos do catálogo.
- [ ] `README.md` tem seção "Sons e mute".
- [ ] Acessibilidade: toggle navegável por teclado, `aria-label` correto, tooltip não bloqueia foco.
