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
