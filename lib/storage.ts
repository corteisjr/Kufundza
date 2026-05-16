"use client";

import { clamp } from "@/lib/utils";

export type ChildProfile = {
  name: string;
  age: number;
  avatar: "lion" | "baobab" | "star";
};

export type GameProgress = {
  xp: number;
  level: number;
  streak: number;
  completedLessons: string[];
  badges: string[];
  quizCorrect: number;
  quizTotal: number;
  lastActiveDate: string;
};

const PROFILE_KEY = "kufundza_profile";
const PROGRESS_KEY = "kufundza_progress";

export const defaultProfile: ChildProfile = {
  name: "",
  age: 8,
  avatar: "lion",
};

export const defaultProgress: GameProgress = {
  xp: 0,
  level: 1,
  streak: 0,
  completedLessons: [],
  badges: [],
  quizCorrect: 0,
  quizTotal: 0,
  lastActiveDate: "",
};

export function loadProfile(): ChildProfile {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile;
    const parsed = JSON.parse(raw) as ChildProfile;
    return {
      ...defaultProfile,
      ...parsed,
      age: clamp(parsed.age ?? 8, 6, 14),
    };
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(profile: ChildProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadProgress(): GameProgress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as GameProgress;
    return { ...defaultProgress, ...parsed };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: GameProgress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function computeLevel(xp: number) {
  return Math.max(1, Math.floor(xp / 120) + 1);
}

export function addXp(progress: GameProgress, amount: number): GameProgress {
  const nextXp = Math.max(0, progress.xp + amount);
  const today = new Date().toISOString().slice(0, 10);
  let streak = progress.streak;
  if (!progress.lastActiveDate) {
    streak = 1;
  } else if (progress.lastActiveDate !== today) {
    const prev = new Date(progress.lastActiveDate);
    const curr = new Date(today);
    const delta = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    streak = delta === 1 ? streak + 1 : 1;
  }

  return {
    ...progress,
    xp: nextXp,
    level: computeLevel(nextXp),
    streak,
    lastActiveDate: today,
  };
}
