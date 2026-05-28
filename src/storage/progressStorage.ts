import type { UserProgress } from "../types";
import { createDefaultProgress } from "../features/progress/defaults";
import { sanitizeProgress } from "../features/progress/progressEngine";

const STORAGE_KEY = "minddrill:user-progress";

export const loadProgress = (): UserProgress => {
  if (typeof window === "undefined") return createDefaultProgress();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw)) : createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
};

export const saveProgress = (progress: UserProgress) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
};

export const clearProgress = () => {
  window.localStorage.removeItem(STORAGE_KEY);
};
