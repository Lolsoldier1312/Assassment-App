import type { TopicStatus } from "../types";
import { cx } from "../utils/classNames";

interface StatusPillProps {
  status: TopicStatus;
}

const statusLabel: Record<TopicStatus, string> = {
  strong: "Stark",
  medium: "Mittel",
  weak: "Schwach",
};

const statusClass: Record<TopicStatus, string> = {
  strong: "bg-emerald-400/10 text-emerald-200 ring-emerald-300/20",
  medium: "bg-amber-400/10 text-amber-200 ring-amber-300/20",
  weak: "bg-rose-400/10 text-rose-200 ring-rose-300/20",
};

export const StatusPill = ({ status }: StatusPillProps) => (
  <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusClass[status])}>
    {statusLabel[status]}
  </span>
);
