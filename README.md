# Kufundza - ClimateEdu AI (EcoKids Tutor) 🌍🦁

Aplicação web open-source para crianças (6-14 anos) em Moçambique, com foco em educação climática e saúde infantil, em formato de jogo educativo colorido e divertido.

## Visão Geral

O **Kufundza** usa um mascote chamado **Eco** (leãozinho) para ensinar:

- secas e economia de água (ex.: Tete);
- inundações e prevenção de doenças;
- nutrição e mudanças climáticas;
- calor extremo e cuidados diários;
- plantio de árvores e cuidado ambiental.

Tudo com linguagem simples, positiva e encorajadora.

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS**
- **Framer Motion**
- **Vercel AI SDK** (`ai` + `@ai-sdk/react`) com streaming
- **Gemini API** via `@ai-sdk/google` (Google AI Studio)
- **Lucide React**
- Persistência local com `localStorage`

## Funcionalidades do MVP

- Onboarding com nome, idade e avatar.
- Dashboard gamificado com XP, nível, badges e ações rápidas.
- Chat conversacional com streaming e chips de perguntas.
- Lições interativas por tema.
- Quiz gamificado com feedback imediato e pontos.
- Progresso em “Minhas Aventuras” + certificado simples em imagem (download).
- Suporte a modo claro/escuro automático.

## Sons e mute

A aplicação tem uma camada de áudio leve para feedback de cliques, conquistas e
saudações do mascote Eco. As regras principais:

- **Por padrão, na primeira visita o som está MUTADO**. Um pequeno tooltip
  “🔊 Toque para ativar os sons!” aparece no botão de som no topo direito.
- **Volume máximo limitado a 70%** — proteção auditiva para crianças.
- **Preferência persistida** em `localStorage` (chave `kufundza_sound_prefs`).
- **Respeita `prefers-reduced-motion`** — som ambiente é desativado e o volume
  geral é reduzido pela metade.

### Como desativar globalmente

Defina em `.env.local`:

```env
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

## Como Rodar Localmente

## 1) Pré-requisitos

- Node.js 18+ (recomendado 20+)
- npm, pnpm ou yarn
- Ollama instalado localmente

## 2) Instalar dependências

```bash
npm install
```

## 3) Subir modelo no Ollama

Recomendado (leve):

```bash
ollama pull qwen3:4b
```

Alternativas:

- `llama3.2:3b-instruct`
- `phi4-mini`
- `gemma3:4b`

## 4) Configurar ambiente

Crie um arquivo `.env.local`:

```bash
cp .env.example .env.local
```

Exemplo de variáveis:

```env
# Provedor principal local (Ollama OpenAI-compatible)
OLLAMA_BASE_URL=http://localhost:11434/v1
OLLAMA_MODEL=qwen3:4b

# Gemini API (opcional/recomendado para cloud)
GOOGLE_GENERATIVE_AI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash-lite

# Fallback 1: Groq (opcional)
GROQ_API_KEY=
GROQ_MODEL=llama-3.1-8b-instant

# Fallback 2: Hugging Face (opcional)
HF_API_TOKEN=
HF_MODEL=Qwen/Qwen2.5-3B-Instruct
HF_API_URL=https://api-inference.huggingface.co/models

# Ordem de fallback
AI_PROVIDER_PRIORITY=ollama,gemini,groq,hf
```

## 5) Rodar o projeto

```bash
npm run dev
```

Abra:

- `http://localhost:3000`

## Fluxo de IA (fallback)

Ordem de tentativa no backend:

1. Ollama local (streaming via Vercel AI SDK)
2. Gemini API (streaming via Vercel AI SDK)
3. Groq (streaming via Vercel AI SDK)
4. Hugging Face Inference API (resposta fallback)
5. Resposta pedagógica offline segura

## Estrutura do Projeto

```text
app/
  api/chat/route.ts
  dashboard/page.tsx
  chat/page.tsx
  lessons/page.tsx
  quiz/page.tsx
  adventures/page.tsx
  layout.tsx
  page.tsx
components/
  ui/button.tsx
  ui/card.tsx
  mascot.tsx
  chat-bubble.tsx
  progress-bar.tsx
  quick-chip.tsx
  confetti-burst.tsx
lib/
  ai.ts
  data.ts
  storage.ts
  utils.ts
public/
  mascot-eco.svg
```

## Deploy na Vercel

## 1) Suba para GitHub

```bash
git add .
git commit -m "feat: migrate to Next.js ClimateEdu AI MVP"
git push
```

## 2) Importar na Vercel

- Vá em `vercel.com/new`
- Conecte o repositório
- Configure variáveis de ambiente do `.env.example`

## 3) Observações de produção

- Ollama local funciona em desenvolvimento local.
- Na Vercel, prefira fallback por **Groq** ou **Hugging Face**.
- Na Vercel, **Gemini API** costuma ser a opção mais simples para produção.

## Como Trocar de Modelo

Você pode trocar só alterando `.env.local`:

```env
OLLAMA_MODEL=llama3.2:3b-instruct
```****

ou:

```env
OLLAMA_MODEL=phi4-mini
```

Depois reinicie:

```bash
npm run dev
```

## Preparar para API Gemini

1. Crie uma chave em Google AI Studio.
2. Configure no `.env.local`:

```env
GOOGLE_GENERATIVE_AI_API_KEY=sua_chave
GEMINI_MODEL=gemini-2.5-flash-lite
AI_PROVIDER_PRIORITY=gemini,ollama,groq,hf
```

3. Reinicie o servidor `npm run dev`.

Com isso, o chat passa a usar Gemini como primeira opção.

## Prompt do Tutor

O sistema usa este prompt:

Você é "Eco", um leãozinho super divertido e sábio de Moçambique. Fala com crianças de 6-14 anos em português simples, curto, cheio de emojis e entusiasmo. Usa exemplos da vida real (Tete, rio Zambeze, Maputo). Sempre explica o clima e saúde de forma positiva, com ações que a criança pode fazer. Nunca assusta. Seja encorajador e paciente.

## Licença

MIT. Consulte [LICENSE](./LICENSE).
