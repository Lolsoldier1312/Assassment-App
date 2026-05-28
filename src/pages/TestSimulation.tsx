import { BarChart3, Clock, ListChecks, ShieldCheck } from "lucide-react";
import type { UserProgress } from "../types";
import { TARGET_TIMES, TOPIC_IDS, TOPICS } from "../data/topics";

interface TestSimulationProps {
  progress: UserProgress;
  onStart: () => void;
}

export const TestSimulation = ({ progress, onStart }: TestSimulationProps) => {
  const totalTime = TOPIC_IDS.reduce((sum, topicId) => sum + TARGET_TIMES[topicId][progress.topicProgress[topicId].level] * 8, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-5 shadow-glow">
        <p className="text-sm uppercase tracking-[0.22em] text-violet-200/80">Testsimulation</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Gemischter Computertest</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">
          24 Aufgaben aus allen drei Bereichen, ohne Sofortfeedback. Die Auswertung erscheint erst nach der letzten Aufgabe.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <ListChecks className="text-sky-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-2xl font-semibold text-white">24</p>
          <p className="text-sm text-zinc-500">Aufgaben</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <Clock className="text-amber-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-2xl font-semibold text-white">{Math.ceil(totalTime / 60)} min</p>
          <p className="text-sm text-zinc-500">Gesamtzeit aus aktuellen Levels</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <ShieldCheck className="text-emerald-300" size={24} aria-hidden="true" />
          <p className="mt-4 text-2xl font-semibold text-white">Adaptiv</p>
          <p className="text-sm text-zinc-500">Level pro Themenbereich</p>
        </div>
      </section>

      <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
        <h2 className="text-lg font-semibold text-white">Aktuelle Mischung</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {TOPIC_IDS.map((topicId) => (
            <div key={topicId} className="rounded-lg bg-white/5 p-4">
              <p className="font-semibold text-white">{TOPICS[topicId].title}</p>
              <p className="mt-1 text-sm text-zinc-400">Level {progress.topicProgress[topicId].level} | 8 Aufgaben</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300 sm:w-auto"
        >
          <BarChart3 size={18} aria-hidden="true" />
          Simulation starten
        </button>
      </section>
    </div>
  );
};
