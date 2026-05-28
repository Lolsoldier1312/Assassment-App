import { Award, Flame, Play, Target, Trophy, Zap } from "lucide-react";
import { TOPIC_IDS, TOPICS } from "../data/topics";
import { getTopicAccuracy } from "../features/progress/progressEngine";
import type { TopicId, UserProgress } from "../types";
import { formatPercent, formatSeconds } from "../utils/format";
import { MetricCard } from "../components/MetricCard";
import { ProgressBar } from "../components/ProgressBar";
import { TopicCard } from "../components/TopicCard";

interface DashboardProps {
  progress: UserProgress;
  onStartTraining: (topicId: TopicId) => void;
  onOpenTopics: () => void;
  onStartTest: () => void;
}

export const Dashboard = ({ progress, onStartTraining, onOpenTopics, onStartTest }: DashboardProps) => {
  const topicList = TOPIC_IDS.map((topicId) => progress.topicProgress[topicId]);
  const totalQuestions = topicList.reduce((sum, topic) => sum + topic.totalQuestions, 0);
  const totalCorrect = topicList.reduce((sum, topic) => sum + topic.correctAnswers, 0);
  const globalAccuracy = totalQuestions === 0 ? 0 : totalCorrect / totalQuestions;
  const recommendedTopic = [...TOPIC_IDS].sort(
    (left, right) => getTopicAccuracy(progress.topicProgress[left]) - getTopicAccuracy(progress.topicProgress[right]),
  )[0];
  const recentResults = TOPIC_IDS.flatMap((topicId) => progress.topicProgress[topicId].lastResults)
    .sort((left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5 shadow-glow">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-sky-200/80">Training Cockpit</p>
              <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">MindDrill</h1>
              <p className="mt-3 max-w-2xl text-zinc-400">
                Adaptive Vorbereitung fuer kognitive Auswahltests mit Operatoren, Wortlogik und Mustererkennung.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
              <button
                type="button"
                onClick={() => onStartTraining(recommendedTopic)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <Play size={18} aria-hidden="true" />
                Schnellstart
              </button>
              <button
                type="button"
                onClick={onStartTest}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-sky-300/30 bg-sky-400/10 px-5 font-semibold text-sky-100 transition hover:bg-sky-400/15 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <Target size={18} aria-hidden="true" />
                Testsimulation
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">Gesamtfortschritt</p>
              <p className="mt-1 text-2xl font-semibold text-white">{formatPercent(globalAccuracy)}</p>
            </div>
            <Trophy className="text-amber-300" size={30} aria-hidden="true" />
          </div>
          <ProgressBar value={globalAccuracy * 100} tone="sky" className="mt-5" />
          <p className="mt-3 text-sm text-zinc-400">{totalQuestions} Aufgaben bearbeitet</p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Globallevel" value={progress.globalLevel} detail="Aus XP berechnet" icon={Award} tone="violet" />
        <MetricCard label="XP" value={progress.totalXP} detail="Antworten und Abschluesse" icon={Zap} tone="sky" />
        <MetricCard label="Streak" value={progress.streak} detail="Trainingstage in Folge" icon={Flame} tone="amber" />
        <MetricCard label="Trefferquote" value={formatPercent(globalAccuracy)} detail="Alle Themen zusammen" icon={Target} tone="emerald" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {TOPIC_IDS.map((topicId) => (
          <TopicCard key={topicId} topicId={topicId} progress={progress.topicProgress[topicId]} onStart={onStartTraining} />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Badges</h2>
            <Award size={19} className="text-violet-300" aria-hidden="true" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {progress.badges.length ? (
              progress.badges.map((badge) => (
                <span key={badge} className="rounded-full bg-violet-400/10 px-3 py-1.5 text-sm font-medium text-violet-100 ring-1 ring-violet-300/20">
                  {badge}
                </span>
              ))
            ) : (
              <p className="text-sm text-zinc-500">Noch keine Badges freigeschaltet.</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">Letzte Ergebnisse</h2>
            <button
              type="button"
              onClick={onOpenTopics}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-sky-200 transition hover:bg-sky-400/10 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              Themenauswahl
            </button>
          </div>
          <div className="mt-4 divide-y divide-white/10">
            {recentResults.length ? (
              recentResults.map((result) => (
                <div key={`${result.questionId}-${result.timestamp}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-white">{TOPICS[result.topic].title}</p>
                    <p className="text-zinc-500">Level {result.level} | {formatSeconds(result.responseTime)}</p>
                  </div>
                  <span className={result.isCorrect ? "text-emerald-300" : "text-rose-300"}>{result.isCorrect ? "Richtig" : "Falsch"}</span>
                </div>
              ))
            ) : (
              <p className="py-4 text-sm text-zinc-500">Noch keine Ergebnisse vorhanden.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
