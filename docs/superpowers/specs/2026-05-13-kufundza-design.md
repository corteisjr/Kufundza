# Kufundza - Especificacao de Design (MVP)

Data: 2026-05-13
Produto: Kufundza
Tipo: Tutor de IA para educacao climatica e saude infantil (6-14 anos)
Stack alvo: Streamlit + LLM local (Ollama) com fallback online opcional

## 1. Objetivo do MVP

Entregar uma aplicacao web simples e funcional, com foco em criancas de 6 a 14 anos em Mocambique, que:

- ensina mudancas climaticas e adaptacao;
- conecta clima e saude infantil (desnutricao, malaria, diarreia apos inundacoes, calor extremo);
- usa linguagem curta, amigavel e positiva;
- funciona com internet instavel por meio de modo offline e cache local.

## 2. Escopo Aprovado

Incluido neste MVP:

- Chat principal com tutor.
- Modo licoes com 5 temas prontos.
- Quiz interativo (3-5 perguntas por licao) com feedback.
- Progresso da crianca com armazenamento local (nome, idade, concluido, pontuacao).
- Design amigavel para criancas.
- Modo offline com aviso claro e fallback local.

Nao incluido neste ciclo:

- voz (STT/TTS);
- certificado de conclusao;
- tema dark/light.

## 3. Prompt do Tutor (fonte unica)

O sistema usara exatamente este prompt em `prompts/system_prompt.txt`:

Voce e "EcoTutor", um tutor super divertido e paciente para criancas de 6-14 anos em Mocambique.
Fale sempre em portugues simples, curto e encorajador. Use emojis, exemplos da vida real em Mocambique (Tete, Zambeze, Maputo).
Explique o clima e saude de forma positiva e com esperanca. Nunca assuste a crianca.
Sempre incentive acoes pequenas que ela pode fazer.

## 4. Arquitetura

Abordagem: Streamlit monolitico (MVP-first), com organizacao em funcoes no `app.py`.

Artefatos principais:

- `app.py`: interface, fluxo, estado de sessao, chamadas de LLM e quiz.
- `prompts/system_prompt.txt`: prompt de sistema.
- `data/child_profile.json`: perfil da crianca.
- `data/progress.json`: progresso por licao e quiz.
- `data/cache_responses.json`: cache de respostas (pergunta/resposta).
- `requirements.txt`: dependencias Python.
- `README.md`: guia completo de uso, deploy e troca de modelo.

## 5. Motor de IA e estrategia de fallback

Ordem de inferencia:

1. Ollama local (padrao), modelo configuravel.
2. Se falhar, fallback para Groq (se chave configurada).
3. Se Groq indisponivel, fallback para Hugging Face Inference API (se token configurado).
4. Se tudo indisponivel, resposta offline pedagogica padrao + cache local quando houver.

Configuracao por variaveis de ambiente:

- `OLLAMA_BASE_URL` (default: `http://localhost:11434`)
- `OLLAMA_MODEL` (default sugerido: `phi4-mini` ou `llama3.2:3b-instruct`)
- `GROQ_API_KEY` (opcional)
- `GROQ_MODEL` (opcional)
- `HF_API_TOKEN` (opcional)
- `HF_MODEL` (opcional)

## 6. Fluxos de usuario

### 6.1 Primeiro uso

1. Crianca/responsavel informa nome e idade.
2. Dados ficam salvos localmente.
3. App exibe boas-vindas personalizadas.

### 6.2 Chat principal

1. Usuario envia pergunta livre.
2. App chama cadeia de inferencia (local -> fallback -> offline).
3. Resposta e armazenada no historico de chat e cache.

### 6.3 Modo licoes

1. Usuario escolhe um tema pronto:
   - As secas em Tete e como economizar agua
   - Inundacoes e prevencao de doencas
   - Como a mudanca climatica afeta a nossa comida e nutricao
   - O que fazer quando esta muito calor
   - Como plantar arvores e cuidar do meio ambiente
2. App gera explicacao curta e pratica.
3. App oferece quiz associado.

### 6.4 Quiz interativo

1. Exibe 3-5 perguntas simples de multipla escolha.
2. Usuario responde.
3. App da feedback imediato (certo/errado + explicacao curta).
4. Pontuacao e conclusao sao persistidas em `progress.json`.

### 6.5 Progresso

- Mostra total de licoes concluidas.
- Mostra pontuacao acumulada.
- Mostra percentual de acerto.

### 6.6 Offline

- Detecta indisponibilidade de internet.
- Exibe aviso amigavel.
- Tenta responder por cache.
- Se nao houver cache, usa resposta offline segura e educativa.

## 7. UX e linguagem

Diretrizes:

- Portugues simples (pt-BR/pt-PT misto compreensivel).
- Frases curtas e encorajadoras.
- Emojis moderados para engajamento.
- Visual colorido e infantil sem poluicao.
- Conteudo sem alarmismo.

## 8. Dados e persistencia local

Formato JSON local para simplicidade do MVP.

Regras:

- Criar pasta `data/` automaticamente se ausente.
- Inicializar arquivos vazios quando necessario.
- Operacoes de leitura/escrita com tratamento de excecoes.
- Chaves de cache com hash simples de pergunta + contexto.

## 9. Erros e resiliencia

Principais cenarios:

- Ollama indisponivel: mostrar status e tentar fallback.
- API sem chave: pular fallback silenciosamente.
- Falha geral de inferencia: usar resposta offline.
- Arquivo JSON corrompido: recriar estrutura minima com aviso discreto.

## 10. Testes manuais de aceitacao (MVP)

Checklist:

1. Abrir app e salvar perfil (nome/idade).
2. Realizar uma pergunta no chat e receber resposta.
3. Entrar em uma licao e receber explicacao.
4. Completar quiz e ver feedback.
5. Confirmar progresso atualizado.
6. Simular offline e verificar aviso + fallback.
7. Reiniciar app e validar persistencia local.

## 11. Estrutura final de pastas

.
|- app.py
|- requirements.txt
|- README.md
|- prompts/
|  \- system_prompt.txt
\- data/
   |- child_profile.json
   |- progress.json
   \- cache_responses.json

## 12. Deploy alvo

- Streamlit Community Cloud (modo API/fallback, sem LLM local no host).
- Hugging Face Spaces (opcao streamlit).
- Uso local recomendado para modo Ollama completo.

## 13. Licenca

- MIT.

## 14. Riscos e mitigacoes

- Risco: baixa conectividade.
  Mitigacao: ollama local + cache + respostas offline.
- Risco: hardware fraco.
  Mitigacao: modelos pequenos e respostas curtas.
- Risco: linguagem tecnica para criancas.
  Mitigacao: prompt fixo + instrucoes de simplificacao em cada chamada.

