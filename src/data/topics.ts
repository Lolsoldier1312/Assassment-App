import type { TopicId, TopicMeta } from "../types";

export const TOPICS: Record<TopicId, TopicMeta> = {
  operatorMath: {
    id: "operatorMath",
    title: "Operatoren-Mathe",
    shortTitle: "Operatoren",
    description: "Fehlende Rechenoperatoren unter Zeitdruck bestimmen.",
    accent: "emerald",
  },
  wordSalad: {
    id: "wordSalad",
    title: "Buchstabensalat",
    shortTitle: "Wortlogik",
    description: "Deutsche Begriffe aus gemischten Buchstaben erkennen.",
    accent: "amber",
  },
  ravenMatrix: {
    id: "ravenMatrix",
    title: "Raven-Matrizen",
    shortTitle: "Muster",
    description: "Logische Bildreihen und Matrixregeln fortsetzen.",
    accent: "violet",
  },
};

export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export const TARGET_TIMES: Record<TopicId, Record<1 | 2 | 3 | 4 | 5, number>> = {
  operatorMath: {
    1: 12,
    2: 15,
    3: 20,
    4: 25,
    5: 35,
  },
  wordSalad: {
    1: 10,
    2: 15,
    3: 22,
    4: 30,
    5: 40,
  },
  ravenMatrix: {
    1: 20,
    2: 30,
    3: 45,
    4: 60,
    5: 90,
  },
};
