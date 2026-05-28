import { BarChart3, Brain, Grid2X2, Home, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "../utils/classNames";

interface AppShellProps {
  children: ReactNode;
  activeView: "dashboard" | "topics" | "training" | "test" | "results";
  onDashboard: () => void;
  onTopics: () => void;
  onTest: () => void;
  onReset: () => void;
}

export const AppShell = ({ children, activeView, onDashboard, onTopics, onTest, onReset }: AppShellProps) => {
  const navButton = "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-300";
  const active = "bg-white text-zinc-950";
  const inactive = "text-zinc-300 hover:bg-white/10 hover:text-white";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_34%),linear-gradient(145deg,#020617_0%,#09090b_48%,#111827_100%)] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/55 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <button type="button" onClick={onDashboard} className="flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-sky-300 rounded-lg">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-sky-400/10 text-sky-200 ring-1 ring-sky-300/20">
              <Brain size={22} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-semibold text-white">MindDrill</span>
              <span className="block text-xs uppercase tracking-[0.2em] text-zinc-500">Assessment Training</span>
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onDashboard} className={cx(navButton, activeView === "dashboard" ? active : inactive)}>
              <Home size={16} aria-hidden="true" />
              Dashboard
            </button>
            <button type="button" onClick={onTopics} className={cx(navButton, activeView === "topics" ? active : inactive)}>
              <Grid2X2 size={16} aria-hidden="true" />
              Themen
            </button>
            <button type="button" onClick={onTest} className={cx(navButton, activeView === "test" ? active : inactive)}>
              <BarChart3 size={16} aria-hidden="true" />
              Simulation
            </button>
            <button
              type="button"
              onClick={onReset}
              title="Fortschritt zuruecksetzen"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
};
