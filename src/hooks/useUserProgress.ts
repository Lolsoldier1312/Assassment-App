import { useCallback, useEffect, useMemo, useState } from "react";
import { applyResultsToProgress, getProgressSnapshotLevels } from "../features/progress/progressEngine";
import { createDefaultProgress } from "../features/progress/defaults";
import { clearProgress, loadProgress, saveProgress } from "../storage/progressStorage";
import type { Result, SessionSummary, UserProgress } from "../types";

export const useUserProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const applySessionResults = useCallback(
    (mode: SessionSummary["mode"], questions: SessionSummary["questions"], results: Result[]): SessionSummary => {
      const beforeLevels = getProgressSnapshotLevels(progress);
      const nextProgress = applyResultsToProgress(progress, results);
      const afterLevels = getProgressSnapshotLevels(nextProgress);
      setProgress(nextProgress);
      return {
        mode,
        questions,
        results,
        beforeLevels,
        afterLevels,
      };
    },
    [progress],
  );

  const resetProgress = useCallback(() => {
    clearProgress();
    setProgress(createDefaultProgress());
  }, []);

  return useMemo(
    () => ({
      progress,
      setProgress,
      applySessionResults,
      resetProgress,
    }),
    [applySessionResults, progress, resetProgress],
  );
};
