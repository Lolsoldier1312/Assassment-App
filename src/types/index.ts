export type TopicId = "operatorMath" | "wordSalad" | "ravenMatrix";

export type TrainingMode = "training" | "test";

export type Level = 1 | 2 | 3 | 4 | 5;

export type TopicStatus = "strong" | "medium" | "weak";

export interface Result {
  questionId: string;
  topic: TopicId;
  level: Level;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  responseTime: number;
  timestamp: string;
}

export interface TopicProgress {
  topicId: TopicId;
  level: Level;
  difficultyProgress: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  currentCorrectStreak: number;
  currentWrongStreak: number;
  averageResponseTime: number;
  lastResults: Result[];
}

export interface UserProgress {
  totalXP: number;
  streak: number;
  lastTrainingDate: string | null;
  globalLevel: number;
  topicProgress: Record<TopicId, TopicProgress>;
  badges: string[];
}

export interface Question {
  id: string;
  topic: TopicId;
  level: Level;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  timeLimit: number;
  createdAt: string;
  payload?: RavenQuestionPayload | WordQuestionPayload | OperatorQuestionPayload;
}

export interface OperatorQuestionPayload {
  expression: string;
  answerType: "operator";
}

export interface WordQuestionPayload {
  scrambled: string;
  targetWord: string;
  inputMode: "multipleChoice" | "text";
}

export type RavenPosition =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "middleLeft"
  | "center"
  | "middleRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight";

export type RavenDotFill = "black" | "white" | "halfTop" | "halfRight" | "halfBottom" | "halfLeft";
export type RavenLineStyle = "solid" | "dashed" | "dotted";
export type RavenElementSize = "sm" | "md" | "lg";
export type RavenSymbolShape = "square" | "triangle" | "diamond" | "arrow";

export type RavenElement =
  | {
      kind: "dot";
      position: RavenPosition;
      fill: RavenDotFill;
      size: RavenElementSize;
    }
  | {
      kind: "line";
      from: RavenPosition;
      to: RavenPosition;
      style: RavenLineStyle;
      weight: "thin" | "medium" | "heavy";
    }
  | {
      kind: "symbol";
      shape: RavenSymbolShape;
      position: RavenPosition;
      rotation: number;
      filled: boolean;
      size: RavenElementSize;
      mirrored: boolean;
    };

export interface RavenFigure {
  elements: RavenElement[];
}

export type RavenCell = RavenFigure;

export interface RavenQuestionPayload {
  matrixSize: 2 | 3;
  cells: Array<RavenCell | null>;
  options: RavenCell[];
  correctOptionId: string;
}

export interface SessionSummary {
  mode: TrainingMode;
  results: Result[];
  questions: Question[];
  beforeLevels: Record<TopicId, Level>;
  afterLevels: Record<TopicId, Level>;
}

export interface TopicMeta {
  id: TopicId;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
}
