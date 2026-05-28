import { Send } from "lucide-react";
import type { Question, RavenQuestionPayload, WordQuestionPayload } from "../types";
import { cx } from "../utils/classNames";
import { RavenCellView, RavenMatrixGrid } from "./RavenMatrix";

interface QuestionRendererProps {
  question: Question;
  selectedAnswer: string | null;
  isAnswered: boolean;
  textAnswer: string;
  onTextAnswerChange: (value: string) => void;
  onChooseAnswer: (answer: string) => void;
}

const lockAnswerGroup = (event: any) => {
  const group = event?.currentTarget?.closest?.("[data-answer-group]");
  if (!group) return;

  group.querySelectorAll("button").forEach((button: HTMLButtonElement) => {
    button.disabled = true;
    button.setAttribute("aria-disabled", "true");
  });
};

const isRavenPayload = (payload: Question["payload"]): payload is RavenQuestionPayload =>
  Boolean(payload && "matrixSize" in payload);

const isWordPayload = (payload: Question["payload"]): payload is WordQuestionPayload =>
  Boolean(payload && "scrambled" in payload);

const buttonBase =
  "min-h-12 touch-manipulation select-none rounded-lg border px-4 py-3 text-center font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:pointer-events-none disabled:cursor-not-allowed";

const getButtonClass = (answer: string, selectedAnswer: string | null, correctAnswer: string, isAnswered: boolean) => {
  if (!isAnswered) return cx(buttonBase, "border-white/10 bg-white/10 text-white hover:border-sky-300/60 hover:bg-sky-300/10");
  if (answer === correctAnswer) return cx(buttonBase, "border-emerald-300/50 bg-emerald-400/15 text-emerald-100");
  if (answer === selectedAnswer) return cx(buttonBase, "border-rose-300/50 bg-rose-400/15 text-rose-100");
  return cx(buttonBase, "border-white/10 bg-white/5 text-zinc-500");
};

export const QuestionRenderer = ({
  question,
  selectedAnswer,
  isAnswered,
  textAnswer,
  onTextAnswerChange,
  onChooseAnswer,
}: QuestionRendererProps) => {
  const chooseAnswer = (answer: string, event?: any) => {
    if (isAnswered) return;
    if (event) lockAnswerGroup(event);
    onChooseAnswer(answer);
  };

  if (isRavenPayload(question.payload)) {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(280px,360px)_minmax(340px,1fr)] lg:items-center">
        <RavenMatrixGrid payload={question.payload} compact />
        <div data-answer-group className="grid grid-cols-6 gap-2 lg:grid-cols-3">
          {question.payload.options.map((option, index) => {
            const answerId = `option-${index}`;
            const selected = selectedAnswer === answerId;
            const correct = question.correctAnswer === answerId;
            return (
              <button
                key={answerId}
                type="button"
                disabled={isAnswered}
                onClick={(event: any) => chooseAnswer(answerId, event)}
                className={cx(
                  "aspect-square min-h-0 touch-manipulation select-none rounded-md border p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:pointer-events-none disabled:cursor-not-allowed",
                  !isAnswered && "border-white/10 bg-white/10 hover:border-sky-300/60 hover:bg-sky-300/10",
                  isAnswered && correct && "border-emerald-300/50 bg-emerald-400/15",
                  isAnswered && selected && !correct && "border-rose-300/50 bg-rose-400/15",
                  isAnswered && !selected && !correct && "border-white/10 bg-white/5 opacity-65",
                )}
              >
                <RavenCellView cell={option} compact />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (isWordPayload(question.payload)) {
    const textInput = question.payload.inputMode === "text";

    return (
      <div className="space-y-5">
      <div className="rounded-lg border border-amber-300/20 bg-amber-400/10 px-4 py-8 text-center">
          <p className="text-sm uppercase tracking-[0.28em] text-amber-200/80">Buchstabensalat</p>
          <p className="mt-3 break-words text-4xl font-semibold tracking-[0.18em] text-white sm:text-5xl">{question.prompt}</p>
        </div>

        {textInput ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={textAnswer}
              onChange={(event: any) => onTextAnswerChange(event.target.value.toUpperCase())}
              onKeyDown={(event: any) => {
                if (event.key === "Enter" && textAnswer.trim() && !isAnswered) {
                  chooseAnswer(textAnswer.trim().toUpperCase());
                }
              }}
              disabled={isAnswered}
              autoComplete="off"
              className="min-h-12 flex-1 rounded-lg border border-white/10 bg-black/30 px-4 text-base font-semibold uppercase tracking-[0.08em] text-white outline-none transition placeholder:text-zinc-600 focus:border-sky-300/60 focus:ring-2 focus:ring-sky-300/25 disabled:text-zinc-500"
              placeholder="Antwort eingeben"
            />
            <button
              type="button"
              onClick={(event: any) => chooseAnswer(textAnswer.trim().toUpperCase(), event)}
              disabled={isAnswered || !textAnswer.trim()}
              className="inline-flex min-h-12 touch-manipulation select-none items-center justify-center gap-2 rounded-lg bg-white px-4 font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:pointer-events-none disabled:opacity-40"
            >
              <Send size={17} aria-hidden="true" />
              Pruefen
            </button>
          </div>
        ) : (
          <div data-answer-group className="grid gap-3 sm:grid-cols-2">
            {question.options.map((answer) => (
              <button
                key={answer}
                type="button"
                disabled={isAnswered}
                onClick={(event: any) => chooseAnswer(answer, event)}
                className={getButtonClass(answer, selectedAnswer, question.correctAnswer, isAnswered)}
              >
                {answer}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-emerald-300/20 bg-emerald-400/10 px-4 py-8 text-center">
        <p className="text-sm uppercase tracking-[0.28em] text-emerald-200/80">Operator gesucht</p>
        <p className="mt-3 text-4xl font-semibold text-white sm:text-5xl">{question.prompt}</p>
      </div>

      <div data-answer-group className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {question.options.map((answer) => (
          <button
            key={answer}
            type="button"
            disabled={isAnswered}
            onClick={(event: any) => chooseAnswer(answer, event)}
            className={cx(getButtonClass(answer, selectedAnswer, question.correctAnswer, isAnswered), "text-3xl")}
          >
            {answer}
          </button>
        ))}
      </div>
    </div>
  );
};
