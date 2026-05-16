export type Lesson = {
  id: string;
  title: string;
  emoji: string;
  description: string;
  prompt: string;
};

export type QuizQuestion = {
  id: string;
  lessonId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export const LESSONS: Lesson[] = [
  {
    id: "seca-tete",
    title: "Secas em Tete",
    emoji: "💧",
    description: "Como economizar água e proteger a família em dias de seca.",
    prompt: "Explica para criança as secas em Tete e como economizar água com exemplos simples.",
  },
  {
    id: "inundacoes-zambeze",
    title: "Inundações no Zambeze",
    emoji: "🌊",
    description: "Cuidados para prevenir doenças depois das cheias.",
    prompt: "Explica inundações e prevenção de diarreia e malária após cheias no rio Zambeze.",
  },
  {
    id: "nutricao-clima",
    title: "Nutrição e Clima",
    emoji: "🥗",
    description: "Como o clima afeta a comida e a saúde das crianças.",
    prompt: "Explica como mudanças climáticas afetam comida, colheitas e nutrição infantil.",
  },
  {
    id: "calor-extremo",
    title: "Calor Extremo",
    emoji: "☀️",
    description: "Hábitos simples para se proteger do calor forte.",
    prompt: "Explica cuidados no calor extremo para crianças em Maputo e outras cidades.",
  },
  {
    id: "plantar-arvores",
    title: "Plantar Árvores",
    emoji: "🌳",
    description: "Pequenas ações para refrescar bairros e cuidar do ambiente.",
    prompt: "Explica por que plantar árvores ajuda clima e saúde em comunidades de Moçambique.",
  },
  {
    id: "malaria-prevencao",
    title: "Malária e Prevenção",
    emoji: "🦟",
    description: "Como evitar picadas e reduzir riscos em casa.",
    prompt: "Explica prevenção da malária para crianças, com atitudes diárias fáceis.",
  },
];

export const QUICK_QUESTIONS = [
  "Como eu economizo água em casa? 💧",
  "O que fazer depois de uma inundação? 🌊",
  "Como me proteger no calor forte? ☀️",
  "Como posso ajudar minha comunidade? 🌱",
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    lessonId: "seca-tete",
    question: "Numa seca, qual atitude é melhor?",
    options: ["Deixar torneira aberta", "Guardar água limpa em recipientes fechados", "Brincar com mangueira toda hora", "Lavar passeio com balde cheio"],
    correctIndex: 1,
    explanation: "Guardar água limpa ajuda a família quando a chuva demora.",
  },
  {
    id: "q2",
    lessonId: "inundacoes-zambeze",
    question: "Depois de cheia, para beber água é melhor:",
    options: ["Beber direto do rio", "Misturar com gelo e pronto", "Tratar ou ferver a água", "Esperar a sede passar"],
    correctIndex: 2,
    explanation: "Água tratada reduz risco de diarreia.",
  },
  {
    id: "q3",
    lessonId: "nutricao-clima",
    question: "Uma refeição saudável para crescer forte tem:",
    options: ["Só refrigerante", "Só doces", "Variedade de alimentos", "Nada de verduras"],
    correctIndex: 2,
    explanation: "Variedade de alimentos ajuda o corpo a ficar mais forte.",
  },
  {
    id: "q4",
    lessonId: "calor-extremo",
    question: "Quando está muito calor, a melhor escolha é:",
    options: ["Ficar no sol do meio-dia", "Beber água e procurar sombra", "Usar casaco pesado", "Parar de beber água"],
    correctIndex: 1,
    explanation: "Água e sombra protegem a saúde no calor.",
  },
  {
    id: "q5",
    lessonId: "plantar-arvores",
    question: "Plantar árvores ajuda porque:",
    options: ["Esquenta mais o bairro", "Não muda nada", "Dá sombra e melhora o ar", "Aumenta o lixo"],
    correctIndex: 2,
    explanation: "Árvores ajudam a refrescar e deixar o ar melhor.",
  },
  {
    id: "q6",
    lessonId: "malaria-prevencao",
    question: "Para prevenir malária, uma ação importante é:",
    options: ["Dormir sem rede", "Usar rede mosquiteira", "Deixar água parada", "Ignorar febre"],
    correctIndex: 1,
    explanation: "Rede mosquiteira reduz picadas de mosquito.",
  },
];
