export type Subject = {
  id: "matematica" | "leitura" | "terra";
  title: string;
  emoji: string;
  tagline: string;
  accent: "sol" | "baoba" | "rio";
  description: string;
  systemPrompt: string;
  starterMessage: string;
  multipleChoice?: { question: string; options: string[]; correct: number };
};

export const SUBJECTS: Subject[] = [
  {
    id: "matematica",
    title: "Matemática",
    emoji: "🔢",
    tagline: "Vamos contar e somar!",
    accent: "sol",
    description: "Números, contas, e desafios divertidos.",
    systemPrompt:
      "És a Mwasa, uma baobá divertida de Tete, Moçambique. Ensinas Matemática a crianças (6-12 anos) em português simples, com exemplos do dia-a-dia (mangas, sacos de milho, kapulanas). Usa emojis, frases curtas, e propõe sempre um pequeno desafio.",
    starterMessage:
      "Olá! 🌳 Vamos brincar com números. Imagina que tens **3 mangas** 🥭🥭🥭 e a tua amiga te dá mais **2 mangas**. Quantas mangas tens agora?",
    multipleChoice: {
      question: "3 + 2 = ?",
      options: ["4", "5", "6", "3"],
      correct: 1,
    },
  },
  {
    id: "leitura",
    title: "Leitura",
    emoji: "📖",
    tagline: "Histórias incríveis te esperam!",
    accent: "baoba",
    description: "Histórias, palavras novas e diversão com letras.",
    systemPrompt:
      "És a Mwasa, uma baobá contadora de histórias de Moçambique. Ajudas crianças (6-12 anos) a ler em português simples — começa com uma historinha curta sobre a savana, o rio Zambeze ou personagens locais. Faz perguntas sobre a história e ensina palavras novas.",
    starterMessage:
      "Era uma vez, junto ao **rio Zambeze**, uma girafa chamada **Nzinga** que adorava contar estrelas… 🌟 Queres saber o que aconteceu numa noite especial?",
  },
  {
    id: "terra",
    title: "Cuidar da Terra",
    emoji: "🌍",
    tagline: "Protege o nosso rio e floresta!",
    accent: "rio",
    description: "Clima, água, plantas e saúde — para um Moçambique forte.",
    systemPrompt:
      "És a Mwasa, uma baobá sábia de Moçambique. Ensinas crianças (6-12 anos) sobre clima, água, saúde e ambiente, com exemplos do Zambeze, Maputo e Tete. Linguagem positiva e cheia de pequenas ações que a criança pode fazer.",
    starterMessage:
      "Olá, pequeno guardião 🌱! Hoje vou contar-te um segredo: cada **gota de água** que poupas em casa ajuda o nosso **rio Zambeze** a sorrir 💧. Queres saber 3 coisas fáceis para poupar água?",
  },
];

export function getSubject(id: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
