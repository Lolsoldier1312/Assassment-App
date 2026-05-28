import { ArrowRight, BrainCircuit, Calculator, Eye } from "lucide-react";
import { TOPICS } from "../data/topics";
import { getTopicAccuracy, getTopicStatus } from "../features/progress/progressEngine";
import type { TopicId, TopicProgress } from "../types";
import { cx } from "../utils/classNames";
import { formatPercent, formatSeconds } from "../utils/format";
import { ProgressBar } from "./ProgressBar";
import { StatusPill } from "./StatusPill";

interface TopicCardProps {
  topicId: TopicId;
  progress: TopicProgress;
  onStart: (topicId: TopicId) => void;
}

const iconMap = {
  operatorMath: Calculator,
  wordSalad: BrainCircuit,
  ravenMatrix: Eye,
};

const toneMap = {
  operatorMath: "emerald",
  wordSalad: "amber",
  ravenMatrix: "violet",
} as const;

const iconClass = {
  operatorMath: "bg-emerald-400/10 text-emerald-200 ring-emerald-300/20",
  wordSalad: "bg-amber-400/10 text-amber-200 ring-amber-300/20",
  ravenMatrix: "bg-violet-400/10 text-violet-200 ring-violet-300/20",
};

export const TopicCard = ({ topicId, progress, onStart }: TopicCardProps) => {
  const topic = TOPICS[topicId];
  const Icon = iconMap[topicId];
  const status = getTopicStatus(progress);
  const accuracy = getTopicAccuracy(progress);

  return (
    <article className="rounded-lg border border-white/10 bg-zinc-950/70 p-4 transition duration-200 hover:border-white/20 hover:bg-zinc-900/80">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cx("rounded-lg p-2 ring-1", iconClass[topicId])}>
            <Icon size={22} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{topic.title}</h3>
            <p className="mt-1 text-sm text-zinc-400">{topic.description}</p>
          </div>
        </div>
        <StatusPill status={status} />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <div>
          <p className="text-zinc-500">Level</p>
          <p className="mt-1 font-semibold text-white">{progress.level}</p>
        </div>
        <div>
          <p className="text-zinc-500">Quote</p>
          <p className="mt-1 font-semibold text-white">{formatPercent(accuracy)}</p>
        </div>
        <div>
          <p className="text-zinc-500">Zeit</p>
          <p className="mt-1 font-semibold text-white">{progress.averageResponseTime ? formatSeconds(progress.averageResponseTime) : "-"}</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs text-zinc-500">
          <span>Level-Fortschritt</span>
          <span>{progress.difficultyProgress}/100</span>
        </div>
        <ProgressBar value={progress.difficultyProgress} tone={toneMap[topicId]} />
      </div>

      <button
        type="button"
        onClick={() => onStart(topicId)}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
      >
        Training starten
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </article>
  );
};
