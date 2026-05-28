import { Clock } from "lucide-react";
import { formatSeconds } from "../utils/format";

interface TimerBarProps {
  timeLeft: number;
  timeLimit: number;
  timerId?: string;
}

const toneClasses = {
  rose: "from-rose-400 to-red-500",
  amber: "from-amber-300 to-orange-400",
  sky: "from-sky-300 to-cyan-400",
};

export const TimerBar = ({ timeLeft, timeLimit, timerId }: TimerBarProps) => {
  const ratio = timeLimit === 0 ? 0 : timeLeft / timeLimit;
  const tone = ratio < 0.25 ? "rose" : ratio < 0.5 ? "amber" : "sky";

  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
        <span className="inline-flex items-center gap-2 font-medium text-zinc-300">
          <Clock size={16} aria-hidden="true" />
          Zeit
        </span>
        <span data-timer-value={timerId} className="tabular-nums text-white">
          {formatSeconds(Math.max(0, timeLeft))}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          data-timer-fill={timerId}
          className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-150 ${toneClasses[tone]}`}
          style={{ width: `${Math.max(0, Math.min(100, ratio * 100))}%` }}
        />
      </div>
    </div>
  );
};
