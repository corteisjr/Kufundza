import { convertToCoreMessages, streamText, type Message } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { google } from "@ai-sdk/google";
import { ECO_SYSTEM_PROMPT, OFFLINE_REPLY } from "@/lib/ai";
import { getSubject } from "@/lib/subjects";

export const maxDuration = 30;

const ollamaProvider = createOpenAI({
  apiKey: "ollama",
  baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
});

const groqProvider = createOpenAI({
  apiKey: process.env.GROQ_API_KEY || "",
  baseURL: "https://api.groq.com/openai/v1",
});

function toPlainText(messages: Message[]) {
  return messages
    .map((m) => {
      const text =
        typeof m.content === "string"
          ? m.content
          : Array.isArray((m as { parts?: { type: string; text?: string }[] }).parts)
          ? (m as { parts: { type: string; text?: string }[] }).parts
              .map((p) => (p.type === "text" ? p.text ?? "" : ""))
              .join(" ")
              .trim()
          : "";
      return `${m.role === "assistant" ? "Eco" : "Criança"}: ${text}`;
    })
    .join("\n");
}

async function ollamaIsUp(baseUrl: string, timeoutMs = 800): Promise<boolean> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${baseUrl}/models`, { signal: controller.signal });
    clearTimeout(t);
    return res.ok;
  } catch {
    return false;
  }
}

async function callHfFallback(messages: Message[]) {
  const token = process.env.HF_API_TOKEN;
  const model = process.env.HF_MODEL || "Qwen/Qwen2.5-3B-Instruct";
  const base = process.env.HF_API_URL || "https://api-inference.huggingface.co/models";

  if (!token) return null;

  const prompt = `${process.env.HF_SYSTEM_PROMPT ?? ECO_SYSTEM_PROMPT}\n\n${toPlainText(messages)}\nMwasa:`;

  const response = await fetch(`${base}/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 220,
        temperature: 0.5,
        return_full_text: false,
      },
    }),
  });

  if (!response.ok) return null;

  const data = await response.json();
  if (Array.isArray(data) && data[0]?.generated_text) {
    return String(data[0].generated_text);
  }
  if (data?.generated_text) {
    return String(data.generated_text);
  }
  return null;
}

function textStreamResponse(text: string) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export async function POST(req: Request) {
  const { messages, subjectId } = (await req.json()) as {
    messages: Message[];
    subjectId?: string;
  };
  const subject = subjectId ? getSubject(subjectId) : undefined;
  const systemPrompt = subject?.systemPrompt ?? ECO_SYSTEM_PROMPT;
  const modelMessages = convertToCoreMessages(messages);
  const providerPriority = (process.env.AI_PROVIDER_PRIORITY || "ollama,gemini,groq,hf")
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const ollamaBase = process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1";

  for (const provider of providerPriority) {
    if (provider === "ollama") {
      if (!(await ollamaIsUp(ollamaBase))) continue;
      try {
        const ollamaResult = streamText({
          model: ollamaProvider(process.env.OLLAMA_MODEL || "qwen3:4b"),
          system: systemPrompt,
          messages: modelMessages,
          temperature: 0.5,
        });
        return ollamaResult.toTextStreamResponse();
      } catch {
        continue;
      }
    }

    if (provider === "gemini" && process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      try {
        const geminiResult = streamText({
          model: google(process.env.GEMINI_MODEL || "gemini-2.5-flash-lite"),
          system: systemPrompt,
          messages: modelMessages,
          temperature: 0.5,
        });
        return geminiResult.toTextStreamResponse();
      } catch {
        continue;
      }
    }

    if (provider === "groq" && process.env.GROQ_API_KEY) {
      try {
        const groqResult = streamText({
          model: groqProvider(process.env.GROQ_MODEL || "llama-3.1-8b-instant"),
          system: systemPrompt,
          messages: modelMessages,
          temperature: 0.5,
        });
        return groqResult.toTextStreamResponse();
      } catch {
        continue;
      }
    }

    if (provider === "hf") {
      try {
        const hfText = await callHfFallback(messages);
        if (hfText) return textStreamResponse(hfText);
      } catch {
        continue;
      }
    }
  }

  return textStreamResponse(OFFLINE_REPLY);
}
