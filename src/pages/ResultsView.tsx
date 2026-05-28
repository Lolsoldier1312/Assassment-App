import { ArrowRight, BarChart3, Clock, Target, Trophy } from "lucide-react";
import { TOPIC_IDS, TOPICS } from "../data/topics";
import type { Result, SessionSummary, TopicId } from "../types";
import { formatPercent, formatSeconds, getAccuracyFromResults, getAverageTimeFromResults, groupResultsByTopic } from "../utils/format";

interface ResultsViewProps {
  summary: SessionSummary;
  onDashboard: () => void;
  onTrainTopic: (topicId: TopicId) => void;
  onStartTest: () => void;
}

const getTopicScore = (resultsByTopic: Partial<Record<TopicId, Result[]>>, topicId: TopicId) => {
  const results = resultsByTopic[topicId] ?? [];
  return {
    topicId,
    accuracy: getAccuracyFromResults(results),
    count: results.length,
  };
};

export const ResultsView = ({ summary, onDashboard, onTrainTopic, onStartTest }: ResultsViewProps) => {
  const accuracy = getAccuracyFromResults(summary.results);
  const averageTime = getAverageTimeFromResults(summary.results);
  const correct = summary.results.filter((result) => result.isCorrect).length;
  const byTopic = groupResultsByTopic(summary.results);
  const topicScores = TOPIC_IDS.map((topicId) => getTopicScore(byTopic, topicId));
  const attemptedScores = topicScores.filter((score) => score.count > 0);
  const scoredTopics = attemptedScores.length ? attemptedScores : topicScores;
  const strongest = [...scoredTopics].sort((left, right) => right.accuracy - left.accuracy)[0];
  const weakest = [...scoredTopics].sort((left, right) => left.accuracy - right.accuracy)[0];
  const levelChanges = TOPIC_IDS.filter((topicId) => summary.beforeLevels[topicId] !== summary.afterLevels[topicId]);
  const recommendationTopic = weakest?.topicId ?? "operatorMath";

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-5 shadow-glow">
        <p className="text-sm uppercase tracking-[0.22em] text-emerald-200/80">Auswertung</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">{summary.mode === "test" ? "Testsimulation abgeschlossen" : "Training abgeschlossen"}</h1>
        <p className="mt-3 text-zinc-400">
          {correct} von {summary.results.length} Aufgaben korrekt.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <Target className="text-emerald-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-2xl font-semibold text-white">{formatPercent(accuracy)}</p>
          <p className="text-sm text-zinc-500">Trefferquote</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <Clock className="text-sky-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-2xl font-semibold text-white">{formatSeconds(averageTime)}</p>
          <p className="text-sm text-zinc-500">Durchschnittszeit</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <Trophy className="text-amber-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-white">{TOPICS[strongest.topicId].shortTitle}</p>
          <p className="text-sm text-zinc-500">Staerkster Bereich</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <BarChart3 className="text-violet-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-white">{TOPICS[weakest.topicId].shortTitle}</p>
          <p className="text-sm text-zinc-500">Schwaechster Bereich</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <h2 className="text-lg font-semibold text-white">Themenanalyse</h2>
          <div className="mt-4 divide-y divide-white/10">
            {topicScores.map((score) => (
              <div key={score.topicId} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium text-white">{TOPICS[score.topicId].title}</p>
                  <p className="text-sm text-zinc-500">{score.count} Aufgaben</p>
                </div>
                <p className="font-semibold text-white">{formatPercent(score.accuracy)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <h2 className="text-lg font-semibold text-white">Levelveraenderung</h2>
          <div className="mt-4 space-y-3">
            {levelChanges.length ? (
              levelChanges.map((topicId) => (
                <div key={topicId} className="rounded-lg bg-white/5 p-3">
                  <p className="font-medium text-white">{TOPICS[topicId].title}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Level {summary.beforeLevels[topicId]} zu {summary.afterLevels[topicId]}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500">Keine Levelaenderung in dieser Session.</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-sky-300/20 bg-sky-400/10 p-5">
        <h2 className="text-lg font-semibold text-white">Empfehlung</h2>
        <p className="mt-2 text-zinc-300">
          Du solltest {TOPICS[recommendationTopic].title} Level {summary.afterLevels[recommendationTopic]} weiter trainieren.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onTrainTopic(recommendationTopic)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            Empfehlung trainieren
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onStartTest}
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/10 px-5 font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            Neue Simulation
          </button>
          <button
            type="button"
            onClick={onDashboard}
            className="inline-flex min-h-12 items-center justify-center rounded-lg px-5 font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            Dashboard
          </button>
        </div>
      </section>
    </div>
  );
};
