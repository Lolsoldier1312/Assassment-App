import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TOPIC_IDS, TOPICS } from "../data/topics";
import { applyResultsToProgress } from "../features/progress/progressEngine";
import { generateQuestion } from "../features/questionFactory";
import type { Question, Result, TopicId, TopicProgress, TrainingMode as TrainingModeType, UserProgress } from "../types";
import { cx } from "../utils/classNames";
import { formatSeconds } from "../utils/format";
import { shuffle } from "../utils/random";
import { ProgressBar } from "../components/ProgressBar";
import { QuestionRenderer } from "../components/QuestionRenderer";
import { TimerBar } from "../components/TimerBar";

interface TrainingModeProps {
  sessionId: number;
  mode: TrainingModeType;
  topic: TopicId | "mixed";
  count: number;
  progress: UserProgress;
  onComplete: (mode: TrainingModeType, questions: Question[], results: Result[]) => void;
  onExit: () => void;
}

const normalizeAnswer = (value: string) => value.trim().toUpperCase();

const formatTimerSeconds = (value: number) => `${value.toFixed(value < 10 ? 1 : 0)} s`;

const buildTopicPlan = (topic: TopicId | "mixed", count: number): TopicId[] => {
  if (topic !== "mixed") return Array.from({ length: count }, () => topic);
  return shuffle(Array.from({ length: count }, (_, index) => TOPIC_IDS[index % TOPIC_IDS.length]));
};

const cloneProgress = (progress: UserProgress): UserProgress => structuredClone(progress);

const generateUniqueQuestion = (
  topicId: TopicId,
  progress: UserProgress,
  usedPrompts: Set<string>,
): Question => {
  const level = progress.topicProgress[topicId].level;

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const question = generateQuestion(topicId, level);
    const signature = `${question.topic}:${question.level}:${question.prompt}`;
    if (!usedPrompts.has(signature)) {
      usedPrompts.add(signature);
      return question;
    }
  }

  const question = generateQuestion(topicId, level);
  usedPrompts.add(`${question.topic}:${question.level}:${question.prompt}:${question.id}`);
  return question;
};

export const TrainingMode = ({ sessionId, mode, topic, count, progress, onComplete, onExit }: TrainingModeProps) => {
  const sessionIdentity = `${sessionId}:${mode}:${topic}:${count}`;
  const topicPlan = useMemo(() => buildTopicPlan(topic, count), [count, topic]);
  const sessionProgressRef = useRef(cloneProgress(progress));
  const usedQuestionPromptsRef = useRef(new Set<string>());
  const [activeSessionIdentity, setActiveSessionIdentity] = useState(sessionIdentity);
  const [adaptiveTopicProgress, setAdaptiveTopicProgress] = useState<Record<TopicId, TopicProgress>>(
    () => sessionProgressRef.current.topicProgress,
  );
  const [questions, setQuestions] = useState<Question[]>(() => [
    generateUniqueQuestion(topicPlan[0], sessionProgressRef.current, usedQuestionPromptsRef.current),
  ]);
  const questionsRef = useRef<Question[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit ?? 0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [isAnswered, setIsAnswered] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const answerLockedRef = useRef(false);
  const questionStartedAtRef = useRef(Date.now());
  const timerIntervalRef = useRef<number | null>(null);
  const resultsRef = useRef<Result[]>([]);

  const currentQuestion = questions[currentIndex];
  const isTraining = mode === "training";
  const title = !isTraining ? "Testsimulation" : topic === "mixed" ? "Gemischtes Training" : TOPICS[topic].title;
  const isCurrentSession = activeSessionIdentity === sessionIdentity;
  const progressValue = ((currentIndex + (isAnswered ? 1 : 0)) / count) * 100;
  const currentAdaptiveProgress = adaptiveTopicProgress[currentQuestion.topic];

  useEffect(() => {
    const nextProgress = cloneProgress(progress);
    const nextUsedPrompts = new Set<string>();
    const nextFirstQuestion = generateUniqueQuestion(topicPlan[0], nextProgress, nextUsedPrompts);

    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    sessionProgressRef.current = nextProgress;
    usedQuestionPromptsRef.current = nextUsedPrompts;
    questionsRef.current = [nextFirstQuestion];
    resultsRef.current = [];
    answerLockedRef.current = false;
    questionStartedAtRef.current = Date.now();

    setAdaptiveTopicProgress(nextProgress.topicProgress);
    setQuestions([nextFirstQuestion]);
    setCurrentIndex(0);
    setTimeLeft(nextFirstQuestion.timeLimit);
    setSelectedAnswer(null);
    setTextAnswer("");
    setIsAnswered(false);
    setResults([]);
    setActiveSessionIdentity(sessionIdentity);
  }, [progress, sessionIdentity, topicPlan]);

  const updateTimerView = useCallback(
    (remaining: number) => {
      const safeRemaining = Math.max(0, Math.min(currentQuestion.timeLimit, remaining));
      const timerValue = document.querySelector<HTMLElement>(`[data-timer-value="${currentQuestion.id}"]`);
      const timerFill = document.querySelector<HTMLElement>(`[data-timer-fill="${currentQuestion.id}"]`);

      if (timerValue) {
        timerValue.textContent = formatTimerSeconds(safeRemaining);
      }

      if (timerFill) {
        timerFill.style.width = `${(safeRemaining / currentQuestion.timeLimit) * 100}%`;
      }
    },
    [currentQuestion.id, currentQuestion.timeLimit],
  );

  const advance = useCallback(
    (completedResults: Result[]) => {
      if (currentIndex >= count - 1) {
        onComplete(mode, questionsRef.current, completedResults);
        return;
      }

      const nextIndex = currentIndex + 1;
      let nextQuestions = questionsRef.current;
      if (!nextQuestions[nextIndex]) {
        const nextQuestionForPlan = generateUniqueQuestion(
          topicPlan[nextIndex],
          isTraining ? sessionProgressRef.current : progress,
          usedQuestionPromptsRef.current,
        );
        nextQuestions = [...nextQuestions, nextQuestionForPlan];
        questionsRef.current = nextQuestions;
        setQuestions(nextQuestions);
      }

      const nextQuestion = nextQuestions[nextIndex];
      answerLockedRef.current = false;
      questionStartedAtRef.current = Date.now();
      setTimeLeft(nextQuestion.timeLimit);
      setSelectedAnswer(null);
      setTextAnswer("");
      setIsAnswered(false);
      setCurrentIndex((index) => index + 1);
    },
    [count, currentIndex, isTraining, mode, onComplete, progress, topicPlan],
  );

  const exitSession = useCallback(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    answerLockedRef.current = true;
    onExit();
  }, [onExit]);

  const submitAnswer = useCallback(
    (answer: string) => {
      if (answerLockedRef.current || !currentQuestion) return;

      answerLockedRef.current = true;
      const answeredAt = Date.now();
      if (timerIntervalRef.current !== null) {
        window.clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      const selected = answer === "__timeout__" ? answer : answer.trim();
      const correct = normalizeAnswer(currentQuestion.correctAnswer);
      const responseTime = Math.min(currentQuestion.timeLimit, (answeredAt - questionStartedAtRef.current) / 1000);
      const remainingTime = Math.max(0, currentQuestion.timeLimit - responseTime);
      const result: Result = {
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        level: currentQuestion.level,
        selectedAnswer: selected,
        correctAnswer: currentQuestion.correctAnswer,
        isCorrect: normalizeAnswer(selected) === correct,
        responseTime,
        timestamp: new Date().toISOString(),
      };
      const nextResults = [...resultsRef.current, result];

      resultsRef.current = nextResults;
      if (isTraining) {
        sessionProgressRef.current = applyResultsToProgress(sessionProgressRef.current, [result], {
          awardSessionBonus: false,
          logLevelChanges: false,
          maxOneLevelChangePerTopic: false,
          updateStreak: false,
        });
        setAdaptiveTopicProgress(sessionProgressRef.current.topicProgress);
      }
      updateTimerView(remainingTime);
      setTimeLeft(remainingTime);
      setSelectedAnswer(selected);
      setIsAnswered(true);
      setResults(nextResults);

      if (!isTraining) {
        window.setTimeout(() => advance(nextResults), 180);
      }
    },
    [advance, currentQuestion, isTraining, updateTimerView],
  );

  useEffect(() => {
    if (!isCurrentSession || isAnswered || answerLockedRef.current) return undefined;

    const interval = window.setInterval(() => {
      if (!document.querySelector(`[data-training-session="${sessionIdentity}"]`)) {
        window.clearInterval(interval);
        if (timerIntervalRef.current === interval) {
          timerIntervalRef.current = null;
        }
        return;
      }

      const remaining = Math.max(0, currentQuestion.timeLimit - (Date.now() - questionStartedAtRef.current) / 1000);
      updateTimerView(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        timerIntervalRef.current = null;
        submitAnswer("__timeout__");
      }
    }, 100);
    timerIntervalRef.current = interval;

    return () => {
      window.clearInterval(interval);
      if (timerIntervalRef.current === interval) {
        timerIntervalRef.current = null;
      }
    };
  }, [currentQuestion.id, currentQuestion.timeLimit, isAnswered, isCurrentSession, sessionIdentity, submitAnswer, updateTimerView]);

  const currentResult = selectedAnswer
    ? results.find((result) => result.questionId === currentQuestion.id)
    : undefined;

  if (!isCurrentSession) {
    return (
      <div data-training-session={sessionIdentity} className="mx-auto max-w-5xl">
        <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-5">
          <p className="text-sm uppercase tracking-[0.22em] text-sky-200/80">{isTraining ? "Training" : "Simulation"}</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-3 text-sm text-zinc-400">Uebung wird vorbereitet...</p>
        </section>
      </div>
    );
  }

  return (
    <div data-training-session={sessionIdentity} className={cx("mx-auto space-y-4", currentQuestion.topic === "ravenMatrix" ? "max-w-6xl" : "max-w-5xl")}>
      <section className="rounded-lg border border-white/10 bg-zinc-950/70 p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              type="button"
              onClick={exitSession}
              className="mb-3 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Zurueck
            </button>
            <p className="text-sm uppercase tracking-[0.22em] text-sky-200/80">{isTraining ? "Training" : "Simulation"}</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">{title}</h1>
          </div>
          <div className="min-w-[220px]">
            <TimerBar timeLeft={timeLeft} timeLimit={currentQuestion.timeLimit} timerId={currentQuestion.id} />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-sm text-zinc-400">
            <span>
              Aufgabe {currentIndex + 1} von {count}
            </span>
            <span>
              Adaptives Level {currentQuestion.level} | Progress {currentAdaptiveProgress.difficultyProgress}/100
            </span>
          </div>
          <ProgressBar value={progressValue} tone={isTraining ? "emerald" : "violet"} />
        </div>
      </section>

      <section className={cx("rounded-lg border border-white/10 bg-zinc-950/70", currentQuestion.topic === "ravenMatrix" ? "p-3 sm:p-4" : "p-4 sm:p-6")}>
        <QuestionRenderer
          question={currentQuestion}
          selectedAnswer={selectedAnswer}
          isAnswered={isAnswered}
          textAnswer={textAnswer}
          onTextAnswerChange={setTextAnswer}
          onChooseAnswer={submitAnswer}
        />
      </section>

      {isTraining && isAnswered && currentResult ? (
        <section
          className={cx(
            "rounded-lg border p-4 transition",
            currentResult.isCorrect ? "border-emerald-300/30 bg-emerald-400/10" : "border-rose-300/30 bg-rose-400/10",
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              {currentResult.isCorrect ? (
                <CheckCircle2 className="mt-0.5 text-emerald-300" size={22} aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 text-rose-300" size={22} aria-hidden="true" />
              )}
              <div>
                <p className="font-semibold text-white">{currentResult.isCorrect ? "Richtig" : "Nicht korrekt"}</p>
                <p className="mt-1 text-sm text-zinc-300">{currentQuestion.explanation}</p>
                <p className="mt-1 text-sm text-zinc-500">Antwortzeit: {formatSeconds(currentResult.responseTime)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => advance(resultsRef.current)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              {currentIndex >= count - 1 ? "Auswertung" : "Naechste Aufgabe"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
};
