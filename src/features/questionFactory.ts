import { generateOperatorQuestion } from "./operatorMath/generator";
import { generateRavenQuestion } from "./ravenMatrix/generator";
import { generateWordQuestion } from "./wordSalad/generator";
import { TOPIC_IDS } from "../data/topics";
import type { Level, Question, TopicId, UserProgress } from "../types";
import { sample, shuffle } from "../utils/random";

export const generateQuestion = (topic: TopicId, level: Level): Question => {
  if (topic === "operatorMath") return generateOperatorQuestion(level);
  if (topic === "wordSalad") return generateWordQuestion(level);
  return generateRavenQuestion(level);
};

export const generateSessionQuestions = (
  topic: TopicId | "mixed",
  progress: UserProgress,
  count: number,
): Question[] => {
  if (topic !== "mixed") {
    return Array.from({ length: count }, () => generateQuestion(topic, progress.topicProgress[topic].level));
  }

  const balancedTopics = Array.from({ length: count }, (_, index) => TOPIC_IDS[index % TOPIC_IDS.length]);
  return shuffle(balancedTopics).map((selectedTopic) => generateQuestion(selectedTopic, progress.topicProgress[selectedTopic].level));
};
