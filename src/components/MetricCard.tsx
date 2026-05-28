import type { LucideIcon } from "lucide-react";
import { cx } from "../utils/classNames";

interface MetricCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: "emerald" | "amber" | "rose" | "violet" | "sky";
}

const toneClasses: Record<NonNullable<MetricCardProps["tone"]>, string> = {
  emerald: "text-emerald-300 bg-emerald-400/10 ring-emerald-300/20",
  amber: "text-amber-300 bg-amber-400/10 ring-amber-300/20",
  rose: "text-rose-300 bg-rose-400/10 ring-rose-300/20",
  violet: "text-violet-300 bg-violet-400/10 ring-violet-300/20",
  sky: "text-sky-300 bg-sky-400/10 ring-sky-300/20",
};

export const MetricCard = ({ label, value, detail, icon: Icon, tone = "sky" }: MetricCardProps) => (
  <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-4 shadow-glow">
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      </div>
      <div className={cx("rounded-lg p-2 ring-1", toneClasses[tone])}>
        <Icon size={22} aria-hidden="true" />
      </div>
    </div>
    {detail ? <p className="mt-3 text-sm text-zinc-400">{detail}</p> : null}
  </section>
);
