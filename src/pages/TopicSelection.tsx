import { BarChart3, Shuffle } from "lucide-react";
import { TOPIC_IDS, TOPICS } from "../data/topics";
import type { TopicId, UserProgress } from "../types";
import { TopicCard } from "../components/TopicCard";

interface TopicSelectionProps {
  progress: UserProgress;
  onStartTraining: (topicId: TopicId) => void;
  onStartMixedTraining: () => void;
  onStartTestSetup: () => void;
}

export const TopicSelection = ({ progress, onStartTraining, onStartMixedTraining, onStartTestSetup }: TopicSelectionProps) => (
  <div className="space-y-6">
    <section>
      <p className="text-sm uppercase tracking-[0.22em] text-sky-200/80">Themenauswahl</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">Trainingsbereich waehlen</h1>
    </section>

    <section className="grid gap-4 lg:grid-cols-3">
      {TOPIC_IDS.map((topicId) => (
        <TopicCard key={topicId} topicId={topicId} progress={progress.topicProgress[topicId]} onStart={onStartTraining} />
      ))}
    </section>

    <section className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-lg bg-sky-400/10 p-2 text-sky-200 ring-1 ring-sky-300/20">
            <Shuffle size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">Gemischter Trainingsmodus</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Aufgaben aus {TOPICS.operatorMath.shortTitle}, {TOPICS.wordSalad.shortTitle} und {TOPICS.ravenMatrix.shortTitle}.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onStartMixedTraining}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
        >
          <Shuffle size={18} aria-hidden="true" />
          Mix trainieren
        </button>
      </article>

      <article className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-lg bg-violet-400/10 p-2 text-violet-200 ring-1 ring-violet-300/20">
            <BarChart3 size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">Testsimulation</h2>
            <p className="mt-1 text-sm text-zinc-400">Gemischte Aufgaben, feste Laenge, Ergebnis erst am Ende.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onStartTestSetup}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-violet-300/30 bg-violet-400/10 px-5 font-semibold text-violet-100 transition hover:bg-violet-400/15 focus:outline-none focus:ring-2 focus:ring-violet-300"
        >
          <BarChart3 size={18} aria-hidden="true" />
          Simulation oeffnen
        </button>
      </article>
    </section>
  </div>
);
