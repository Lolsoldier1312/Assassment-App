import { TARGET_TIMES, TOPIC_IDS } from "../../data/topics";
import type { Level, Result, TopicId, TopicProgress, TopicStatus, UserProgress } from "../../types";
import { clamp } from "../../utils/random";
import { createDefaultProgress } from "./defaults";

const MAX_RECENT_RESULTS = 24;
const LEVEL_MIN = 1;
const LEVEL_MAX = 5;

interface ProgressOptions {
  awardSessionBonus?: boolean;
  logLevelChanges?: boolean;
  maxOneLevelChangePerTopic?: boolean;
  updateStreak?: boolean;
}

const asLevel = (value: number): Level => clamp(Math.round(value), LEVEL_MIN, LEVEL_MAX) as Level;

const dateOnly = (date: Date) => date.toISOString().slice(0, 10);

const isYesterday = (lastDate: string, today: string) => {
  const previous = new Date(`${lastDate}T00:00:00`);
  const current = new Date(`${today}T00:00:00`);
  return current.getTime() - previous.getTime() === 24 * 60 * 60 * 1000;
};

const addBadge = (badges: Set<string>, badge: string) => {
  badges.add(badge);
};

const logLevelChange = (topicId: TopicId, from: Level, to: Level, reason: string, progress: number) => {
  console.info("[MindDrill] Adaptive level change", {
    topicId,
    from,
    to,
    reason,
    difficultyProgress: progress,
  });
};

const calculateTopicAfterResult = (
  topic: TopicProgress,
  result: Result,
  allowLevelChange: boolean,
  logChanges: boolean,
): TopicProgress => {
  const targetTime = TARGET_TIMES[result.topic][topic.level];
  const isFast = result.isCorrect && result.responseTime <= targetTime * 0.65;
  const isVerySlow = result.responseTime > targetTime * 1.35;
  const totalQuestions = topic.totalQuestions + 1;
  const correctAnswers = topic.correctAnswers + (result.isCorrect ? 1 : 0);
  const wrongAnswers = topic.wrongAnswers + (result.isCorrect ? 0 : 1);
  const averageResponseTime =
    topic.averageResponseTime === 0
      ? result.responseTime
      : (topic.averageResponseTime * topic.totalQuestions + result.responseTime) / totalQuestions;

  let difficultyProgress = topic.difficultyProgress;
  if (result.isCorrect) difficultyProgress += isFast ? 15 : 10;
  if (!result.isCorrect) difficultyProgress -= 12;
  if (isVerySlow) difficultyProgress -= 5;
  difficultyProgress = clamp(difficultyProgress, 0, 100);

  let level = topic.level;
  let changeReason = "";
  const recentResults = [result, ...topic.lastResults].slice(0, MAX_RECENT_RESULTS);
  const lastEight = recentResults.slice(0, 8);
  const recentAccuracy = lastEight.length
    ? lastEight.filter((entry) => entry.isCorrect).length / lastEight.length
    : 0;
  const recentAverageTime =
    lastEight.reduce((sum, entry) => sum + entry.responseTime, 0) / Math.max(1, lastEight.length);
  const currentCorrectStreak = result.isCorrect ? topic.currentCorrectStreak + 1 : 0;
  const currentWrongStreak = result.isCorrect ? 0 : topic.currentWrongStreak + 1;
  const hasEightResults = lastEight.length >= 8;

  if (allowLevelChange && difficultyProgress >= 100 && level < LEVEL_MAX) {
    level = asLevel(level + 1);
    changeReason = "difficultyProgress reached 100";
    difficultyProgress = 0;
  }

  if (!changeReason && allowLevelChange && hasEightResults && recentAccuracy >= 0.8 && recentAverageTime < targetTime && level < LEVEL_MAX) {
    level = asLevel(level + 1);
    changeReason = "recent accuracy and speed above target";
    difficultyProgress = 0;
  }

  if (!changeReason && allowLevelChange && ((hasEightResults && recentAccuracy < 0.5) || currentWrongStreak >= 3)) {
    if (level > LEVEL_MIN) {
      level = asLevel(level - 1);
      changeReason = currentWrongStreak >= 3 ? "three wrong answers in a row" : "recent accuracy below 50 percent";
      difficultyProgress = 0;
    }
  }

  if (!changeReason && allowLevelChange && difficultyProgress <= 0 && hasEightResults && recentAccuracy < 0.55 && level > LEVEL_MIN) {
    level = asLevel(level - 1);
    changeReason = "difficultyProgress at zero with weak recent performance";
    difficultyProgress = 0;
  }

  if (logChanges && changeReason && level !== topic.level) {
    logLevelChange(topic.topicId, topic.level, level, changeReason, difficultyProgress);
  }

  return {
    ...topic,
    level,
    difficultyProgress,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    currentCorrectStreak,
    currentWrongStreak,
    averageResponseTime,
    lastResults: recentResults,
  };
};

export const getTopicAccuracy = (topic: TopicProgress) =>
  topic.totalQuestions === 0 ? 0 : topic.correctAnswers / topic.totalQuestions;

export const getTopicStatus = (topic: TopicProgress): TopicStatus => {
  if (topic.totalQuestions < 4) return "medium";
  const accuracy = getTopicAccuracy(topic);
  if (accuracy >= 0.75) return "strong";
  if (accuracy >= 0.5) return "medium";
  return "weak";
};

export const getProgressSnapshotLevels = (progress: UserProgress): Record<TopicId, Level> =>
  TOPIC_IDS.reduce(
    (levels, topicId) => ({
      ...levels,
      [topicId]: progress.topicProgress[topicId].level,
    }),
    {} as Record<TopicId, Level>,
  );

export const applyResultsToProgress = (
  currentProgress: UserProgress,
  results: Result[],
  options: ProgressOptions = {},
): UserProgress => {
  const {
    awardSessionBonus = true,
    logLevelChanges = true,
    maxOneLevelChangePerTopic = true,
    updateStreak = true,
  } = options;
  const progress = structuredClone(currentProgress);
  const badges = new Set(progress.badges);
  const levelChangedTopics = new Set<TopicId>();
  let xpGain = 0;

  for (const result of results) {
    const topicProgress = progress.topicProgress[result.topic];
    const allowLevelChange = !maxOneLevelChangePerTopic || !levelChangedTopics.has(result.topic);
    const nextTopicProgress = calculateTopicAfterResult(topicProgress, result, allowLevelChange, logLevelChanges);
    if (nextTopicProgress.level !== topicProgress.level) {
      levelChangedTopics.add(result.topic);
    }
    progress.topicProgress[result.topic] = nextTopicProgress;

    if (result.isCorrect) {
      xpGain += 10;
      if (result.responseTime <= TARGET_TIMES[result.topic][result.level] * 0.65) xpGain += 5;
    }
  }

  if (awardSessionBonus && results.length > 0) {
    xpGain += 25;
    if (results.every((result) => result.isCorrect)) xpGain += 50;
  }

  const today = dateOnly(new Date());
  if (updateStreak && results.length > 0 && progress.lastTrainingDate !== today) {
    progress.streak = progress.lastTrainingDate && isYesterday(progress.lastTrainingDate, today) ? progress.streak + 1 : 1;
    progress.lastTrainingDate = today;
  }

  progress.totalXP += xpGain;
  progress.globalLevel = Math.max(1, Math.floor(progress.totalXP / 250) + 1);

  const allRecent = TOPIC_IDS.flatMap((topicId) => progress.topicProgress[topicId].lastResults);
  const longestCurrentCorrectStreak = Math.max(
    ...TOPIC_IDS.map((topicId) => progress.topicProgress[topicId].currentCorrectStreak),
  );
  const fastCorrect = allRecent.filter(
    (result) => result.isCorrect && result.responseTime <= TARGET_TIMES[result.topic][result.level] * 0.5,
  ).length;

  if (longestCurrentCorrectStreak >= 10) addBadge(badges, "10 richtig in Folge");
  if (progress.streak >= 3) addBadge(badges, "3 Tage trainiert");
  if (fastCorrect >= 5) addBadge(badges, "Blitzschnell");
  if (progress.topicProgress.ravenMatrix.level >= 4) addBadge(badges, "Raven-Profi");
  if (progress.topicProgress.operatorMath.level >= 4) addBadge(badges, "Operatoren-Meister");

  progress.badges = Array.from(badges);
  return progress;
};

export const sanitizeProgress = (value: unknown): UserProgress => {
  const fallback = createDefaultProgress();
  if (!value || typeof value !== "object") return fallback;

  const parsed = value as Partial<UserProgress>;
  return {
    ...fallback,
    ...parsed,
    topicProgress: {
      operatorMath: { ...fallback.topicProgress.operatorMath, ...parsed.topicProgress?.operatorMath },
      wordSalad: { ...fallback.topicProgress.wordSalad, ...parsed.topicProgress?.wordSalad },
      ravenMatrix: { ...fallback.topicProgress.ravenMatrix, ...parsed.topicProgress?.ravenMatrix },
    },
    badges: Array.isArray(parsed.badges) ? parsed.badges : [],
  };
};
