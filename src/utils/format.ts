import type { Result, TopicId } from "../types";

export const formatSeconds = (value: number) => `${value.toFixed(value < 10 ? 1 : 0)} s`;

export const formatPercent = (value: number) => `${Math.round(value * 100)} %`;

export const getAccuracyFromResults = (results: Result[]) =>
  results.length === 0 ? 0 : results.filter((result) => result.isCorrect).length / results.length;

export const getAverageTimeFromResults = (results: Result[]) =>
  results.length === 0 ? 0 : results.reduce((sum, result) => sum + result.responseTime, 0) / results.length;

export const groupResultsByTopic = (results: Result[]) =>
  results.reduce(
    (grouped, result) => ({
      ...grouped,
      [result.topic]: [...(grouped[result.topic] ?? []), result],
    }),
    {} as Partial<Record<TopicId, Result[]>>,
  );
