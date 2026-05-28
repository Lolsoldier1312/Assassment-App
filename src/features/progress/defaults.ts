import { TOPIC_IDS } from "../../data/topics";
import type { TopicId, TopicProgress, UserProgress } from "../../types";

export const createDefaultTopicProgress = (topicId: TopicId): TopicProgress => ({
  topicId,
  level: 1,
  difficultyProgress: 0,
  totalQuestions: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  currentCorrectStreak: 0,
  currentWrongStreak: 0,
  averageResponseTime: 0,
  lastResults: [],
});

export const createDefaultProgress = (): UserProgress => ({
  totalXP: 0,
  streak: 0,
  lastTrainingDate: null,
  globalLevel: 1,
  topicProgress: TOPIC_IDS.reduce(
    (progress, topicId) => ({
      ...progress,
      [topicId]: createDefaultTopicProgress(topicId),
    }),
    {} as UserProgress["topicProgress"],
  ),
  badges: [],
});
