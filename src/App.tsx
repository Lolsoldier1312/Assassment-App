import { useEffect, useRef, useState } from "react";
import { AppShell } from "./components/AppShell";
import { useUserProgress } from "./hooks/useUserProgress";
import { Dashboard } from "./pages/Dashboard";
import { ResultsView } from "./pages/ResultsView";
import { TestSimulation } from "./pages/TestSimulation";
import { TopicSelection } from "./pages/TopicSelection";
import { TrainingMode } from "./pages/TrainingMode";
import type { Question, Result, SessionSummary, TopicId, TrainingMode as TrainingModeType } from "./types";

type View = "dashboard" | "topics" | "training" | "test" | "results";

interface SessionConfig {
  id: number;
  mode: TrainingModeType;
  topic: TopicId | "mixed";
  count: number;
}

interface InitialRouteState {
  view: View;
  session: SessionConfig | null;
  nextSessionId: number;
}

const trainingCount = 10;
const mixedTrainingCount = 12;
const testCount = 24;

const isTopicId = (value: string): value is TopicId =>
  value === "operatorMath" || value === "wordSalad" || value === "ravenMatrix";

const getTrainingCount = (topic: TopicId | "mixed") => (topic === "mixed" ? mixedTrainingCount : trainingCount);

const getSessionPath = (config: Omit<SessionConfig, "id">) => {
  if (config.mode === "test") return "/simulation/run";
  return `/train/${config.topic}`;
};

const readRouteState = (): InitialRouteState => {
  if (typeof window === "undefined") {
    return { view: "dashboard", session: null, nextSessionId: 0 };
  }

  const pathParts = window.location.pathname.split("/").filter(Boolean);

  if (pathParts[0] === "topics") {
    return { view: "topics", session: null, nextSessionId: 0 };
  }

  if (pathParts[0] === "simulation" && pathParts[1] === "run") {
    return {
      view: "test",
      session: { id: 1, mode: "test", topic: "mixed", count: testCount },
      nextSessionId: 1,
    };
  }

  if (pathParts[0] === "simulation") {
    return { view: "test", session: null, nextSessionId: 0 };
  }

  if (pathParts[0] === "train") {
    const routeTopic = pathParts[1] ?? "";
    const topic = routeTopic === "mixed" || isTopicId(routeTopic) ? routeTopic : null;

    if (topic) {
      return {
        view: "training",
        session: { id: 1, mode: "training", topic, count: getTrainingCount(topic) },
        nextSessionId: 1,
      };
    }
  }

  return { view: "dashboard", session: null, nextSessionId: 0 };
};

const pushPath = (path: string, replace = false) => {
  if (typeof window === "undefined" || window.location.pathname === path) return;
  const nextUrl = `${path}${window.location.search}${window.location.hash}`;
  window.history[replace ? "replaceState" : "pushState"](null, "", nextUrl);
};

export const App = () => {
  const initialRouteRef = useRef<InitialRouteState | null>(null);
  if (!initialRouteRef.current) {
    initialRouteRef.current = readRouteState();
  }
  const initialRoute = initialRouteRef.current;
  const { progress, applySessionResults, resetProgress } = useUserProgress();
  const [view, setView] = useState<View>(initialRoute.view);
  const [session, setSession] = useState<SessionConfig | null>(initialRoute.session);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const nextSessionIdRef = useRef(initialRoute.nextSessionId);

  const openExercise = (config: Omit<SessionConfig, "id">, replacePath = false) => {
    nextSessionIdRef.current += 1;
    setSummary(null);
    setSession({ ...config, id: nextSessionIdRef.current });
    setView(config.mode === "test" ? "test" : "training");
    pushPath(getSessionPath(config), replacePath);
  };

  const openView = (nextView: Exclude<View, "training" | "results">, path: string, replacePath = false) => {
    setSummary(null);
    setSession(null);
    setView(nextView);
    pushPath(path, replacePath);
  };

  const startTraining = (topic: TopicId) => {
    openExercise({ mode: "training", topic, count: trainingCount });
  };

  const startMixedTraining = () => {
    openExercise({ mode: "training", topic: "mixed", count: mixedTrainingCount });
  };

  const openTestSetup = () => {
    openView("test", "/simulation");
  };

  const startTest = () => {
    openExercise({ mode: "test", topic: "mixed", count: testCount });
  };

  const completeSession = (mode: TrainingModeType, questions: Question[], results: Result[]) => {
    const nextSummary = applySessionResults(mode, questions, results);
    setSummary(nextSummary);
    setSession(null);
    setView("results");
    pushPath("/results");
  };

  const handleReset = () => {
    if (window.confirm("Fortschritt wirklich zuruecksetzen?")) {
      resetProgress();
      setSummary(null);
      setSession(null);
      setView("dashboard");
      pushPath("/");
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = readRouteState();
      nextSessionIdRef.current = Math.max(nextSessionIdRef.current, nextRoute.nextSessionId);
      setSummary(null);
      setSession(nextRoute.session);
      setView(nextRoute.view);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const activeView = session?.mode === "test" ? "test" : view;

  return (
    <AppShell
      activeView={activeView}
      onDashboard={() => {
        openView("dashboard", "/");
      }}
      onTopics={() => {
        openView("topics", "/topics");
      }}
      onTest={openTestSetup}
      onReset={handleReset}
    >
      {view === "dashboard" ? (
        <Dashboard progress={progress} onStartTraining={startTraining} onOpenTopics={() => openView("topics", "/topics")} onStartTest={openTestSetup} />
      ) : null}

      {view === "topics" ? (
        <TopicSelection
          progress={progress}
          onStartTraining={startTraining}
          onStartMixedTraining={startMixedTraining}
          onStartTestSetup={openTestSetup}
        />
      ) : null}

      {view === "test" && !session ? <TestSimulation progress={progress} onStart={startTest} /> : null}

      {session ? (
        <TrainingMode
          sessionId={session.id}
          mode={session.mode}
          topic={session.topic}
          count={session.count}
          progress={progress}
          onComplete={completeSession}
          onExit={() => {
            setSession(null);
            if (session.mode === "test") {
              setView("test");
              pushPath("/simulation");
            } else {
              setView("topics");
              pushPath("/topics");
            }
          }}
        />
      ) : null}

      {view === "results" && summary ? (
        <ResultsView summary={summary} onDashboard={() => setView("dashboard")} onTrainTopic={startTraining} onStartTest={openTestSetup} />
      ) : null}
    </AppShell>
  );
};
