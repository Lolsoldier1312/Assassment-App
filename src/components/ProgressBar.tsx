import { cx } from "../utils/classNames";

interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: "emerald" | "amber" | "rose" | "violet" | "sky";
  className?: string;
}

const toneClasses: Record<NonNullable<ProgressBarProps["tone"]>, string> = {
  emerald: "from-emerald-400 to-teal-300",
  amber: "from-amber-300 to-orange-400",
  rose: "from-rose-400 to-red-500",
  violet: "from-violet-400 to-indigo-400",
  sky: "from-sky-300 to-cyan-400",
};

export const ProgressBar = ({ value, max = 100, tone = "emerald", className }: ProgressBarProps) => {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className={cx("h-2 overflow-hidden rounded-full bg-white/10", className)}>
      <div
        className={cx("h-full rounded-full bg-gradient-to-r transition-all duration-500", toneClasses[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};
