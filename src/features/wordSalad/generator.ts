import { TARGET_TIMES } from "../../data/topics";
import { WORD_BANK } from "../../data/words";
import type { Level, Question, WordQuestionPayload } from "../../types";
import { createId, sample, shuffle } from "../../utils/random";

const scrambleWord = (word: string) => {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const scrambled = shuffle(word.split("")).join("");
    if (scrambled !== word) return scrambled;
  }

  return `${word.slice(1)}${word[0]}`;
};

const getPoolForLevel = (level: Level) => WORD_BANK.filter((entry) => entry.level === level);

const buildDistractors = (target: string, level: Level) => {
  const sameLevel = getPoolForLevel(level)
    .map((entry) => entry.word)
    .filter((word) => word !== target);
  const nearby = WORD_BANK.filter((entry) => Math.abs(entry.level - level) <= 1)
    .map((entry) => entry.word)
    .filter((word) => word !== target);

  return shuffle([...sameLevel, ...nearby])
    .filter((word, index, all) => all.indexOf(word) === index)
    .sort((left, right) => Math.abs(left.length - target.length) - Math.abs(right.length - target.length))
    .slice(0, 3);
};

export const generateWordQuestion = (level: Level): Question => {
  const wordEntry = sample(getPoolForLevel(level));
  const distractors = buildDistractors(wordEntry.word, level);
  const options = shuffle([wordEntry.word, ...distractors]);
  const scrambled = scrambleWord(wordEntry.word);
  const payload: WordQuestionPayload = {
    scrambled,
    targetWord: wordEntry.word,
    inputMode: level >= 4 ? "text" : "multipleChoice",
  };

  return {
    id: createId("word"),
    topic: "wordSalad",
    level,
    prompt: scrambled,
    options,
    correctAnswer: wordEntry.word,
    explanation: `${scrambled} laesst sich zu ${wordEntry.word} ordnen.`,
    timeLimit: TARGET_TIMES.wordSalad[level],
    createdAt: new Date().toISOString(),
    payload,
  };
};
