import { TARGET_TIMES } from "../../data/topics";
import type { Level, Question } from "../../types";
import { createId, randomInt, sample, shuffle } from "../../utils/random";

type Operator = "+" | "-" | "*" | "/";

interface Term {
  label: string;
  value: number;
}

interface Candidate {
  expression: string;
  result: number;
  answer: Operator;
  explanation: string;
}

const LEVEL_OPERATORS: Record<Level, Operator[]> = {
  1: ["+", "-"],
  2: ["+", "-", "*"],
  3: ["+", "-", "*", "/"],
  4: ["+", "-", "*", "/"],
  5: ["+", "-", "*", "/"],
};

const ALL_OPERATORS: Operator[] = ["+", "-", "*", "/"];
const recentPrompts = new Map<Level, string[]>();

const applyOperator = (left: number, operator: Operator, right: number): number | null => {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "*") return left * right;
  if (right === 0) return null;
  return left / right;
};

const isWhole = (value: number | null): value is number =>
  value !== null && Number.isFinite(value) && Math.abs(value - Math.round(value)) < 0.000001;

const nearlyEqual = (left: number | null, right: number) =>
  left !== null && Number.isFinite(left) && Math.abs(left - right) < 0.000001;

const displayNumber = (value: number) => (value < 0 ? `(${value})` : `${value}`);

const evalFlat = (numbers: number[], operators: Operator[]) => {
  const values = [...numbers];
  const ops = [...operators];

  for (let index = 0; index < ops.length; index += 1) {
    if (ops[index] !== "*" && ops[index] !== "/") continue;
    const result = applyOperator(values[index], ops[index], values[index + 1]);
    if (result === null) return null;
    values.splice(index, 2, result);
    ops.splice(index, 1);
    index -= 1;
  }

  return ops.reduce<number | null>((current, operator, index) => {
    if (current === null) return null;
    return applyOperator(current, operator, values[index + 1]);
  }, values[0]);
};

const uniqueForOptions = (
  evaluator: (operator: Operator) => number | null,
  expected: number,
  options: Operator[],
) => options.filter((operator) => nearlyEqual(evaluator(operator), expected)).length === 1;

const rememberPrompt = (level: Level, prompt: string) => {
  const prompts = recentPrompts.get(level) ?? [];
  prompts.unshift(prompt);
  recentPrompts.set(level, prompts.slice(0, 80));
};

const wasRecentlyUsed = (level: Level, prompt: string) => (recentPrompts.get(level) ?? []).includes(prompt);

const buildLevel1Candidate = (): Candidate | null => {
  const answer = sample(LEVEL_OPERATORS[1]);
  const left = randomInt(1, 9);
  const right = answer === "-" ? randomInt(1, left) : randomInt(1, 9);
  const result = applyOperator(left, answer, right);
  if (!isWhole(result)) return null;

  const evaluator = (operator: Operator) => applyOperator(left, operator, right);
  if (!uniqueForOptions(evaluator, result, LEVEL_OPERATORS[1])) return null;

  return {
    expression: `${left} ? ${right} = ${result}`,
    result,
    answer,
    explanation: `${left} ${answer} ${right} ergibt ${result}.`,
  };
};

const buildLevel2Candidate = (): Candidate | null => {
  const answer = sample(LEVEL_OPERATORS[2]);
  const left = answer === "*" ? randomInt(3, 14) : randomInt(12, 75);
  const right = answer === "*" ? randomInt(2, 12) : randomInt(8, 45);
  const result = applyOperator(left, answer, right);
  if (!isWhole(result)) return null;

  const evaluator = (operator: Operator) => applyOperator(left, operator, right);
  if (!uniqueForOptions(evaluator, result, LEVEL_OPERATORS[2])) return null;

  return {
    expression: `${left} ? ${right} = ${result}`,
    result,
    answer,
    explanation: `${left} ${answer} ${right} ergibt ${result}.`,
  };
};

const buildLevel3Candidate = (): Candidate | null => {
  const answer = sample(ALL_OPERATORS);
  const knownOperator = sample(["+", "-", "*"] as Operator[]);
  const variant = randomInt(1, 2);
  let expression = "";
  let evaluator: (operator: Operator) => number | null;

  if (variant === 1) {
    let a = randomInt(4, 36);
    let b = randomInt(2, 12);
    const c = randomInt(2, 12);
    if (answer === "/") {
      b = randomInt(2, 9);
      a = b * randomInt(2, 10);
    }
    evaluator = (operator) => {
      const inner = applyOperator(a, operator, b);
      return inner === null ? null : applyOperator(inner, knownOperator, c);
    };
    expression = `(${a} ? ${b}) ${knownOperator} ${c}`;
  } else {
    const a = randomInt(4, 36);
    let b = randomInt(4, 30);
    let c = randomInt(2, 10);
    if (answer === "/") {
      c = randomInt(2, 8);
      b = c * randomInt(2, 9);
    }
    evaluator = (operator) => {
      const inner = applyOperator(b, operator, c);
      return inner === null ? null : applyOperator(a, knownOperator, inner);
    };
    expression = `${a} ${knownOperator} (${b} ? ${c})`;
  }

  const result = evaluator(answer);
  if (!isWhole(result)) return null;
  if (!uniqueForOptions(evaluator, result, ALL_OPERATORS)) return null;

  return {
    expression: `${expression} = ${result}`,
    result,
    answer,
    explanation: `Mit ${answer} ergibt der Klammerterm den gesuchten Gesamtwert ${result}.`,
  };
};

const buildLevel4Candidate = (): Candidate | null => {
  const answer = sample(ALL_OPERATORS);
  const variant = randomInt(1, 2);
  let expression = "";
  let evaluator: (operator: Operator) => number | null;

  if (variant === 1) {
    const numbers = [randomInt(-30, 85), randomInt(6, 28), randomInt(3, 18), randomInt(2, 14)];
    const knownLeft = sample(ALL_OPERATORS);
    const knownRight = sample(["+", "-", "*"] as Operator[]);
    evaluator = (operator) => evalFlat(numbers, [knownLeft, operator, knownRight]);
    expression = `${displayNumber(numbers[0])} ${knownLeft} ${displayNumber(numbers[1])} ? ${displayNumber(numbers[2])} ${knownRight} ${displayNumber(numbers[3])}`;
  } else {
    const a = randomInt(-40, 80);
    const b = randomInt(4, 25);
    const c = randomInt(8, 55);
    const d = randomInt(2, 12);
    const e = randomInt(-18, 24);
    const leftOperator = sample(["+", "-", "*"] as Operator[]);
    const rightOperator = sample(["+", "-", "*"] as Operator[]);
    evaluator = (operator) => {
      const left = applyOperator(a, leftOperator, b);
      const right = applyOperator(c, rightOperator, d);
      if (left === null || right === null) return null;
      const joined = applyOperator(left, operator, right);
      return joined === null ? null : applyOperator(joined, e >= 0 ? "+" : "-", Math.abs(e));
    };
    expression = `(${displayNumber(a)} ${leftOperator} ${displayNumber(b)}) ? (${displayNumber(c)} ${rightOperator} ${displayNumber(d)}) ${e >= 0 ? "+" : "-"} ${Math.abs(e)}`;
  }

  const result = evaluator(answer);
  if (!isWhole(result)) return null;
  if (!uniqueForOptions(evaluator, result, ALL_OPERATORS)) return null;

  return {
    expression: `${expression} = ${result}`,
    result,
    answer,
    explanation: `Nach Klammern und Punkt-vor-Strich ist nur ${answer} mathematisch passend.`,
  };
};

const powerTerm = (): Term => {
  const base = randomInt(2, 8);
  const exponent = sample([2, 3]);
  return { label: `${base}^${exponent}`, value: base ** exponent };
};

const fractionTerm = (): Term => {
  const denominator = randomInt(2, 9);
  const value = randomInt(3, 18);
  return { label: `${denominator * value}/${denominator}`, value };
};

const percentTerm = (): Term => {
  const percent = sample([10, 20, 25, 30, 40, 50, 75]);
  const base = sample([40, 60, 80, 100, 120, 160, 200, 240]);
  return { label: `${percent}% von ${base}`, value: (percent / 100) * base };
};

const simpleTerm = (): Term => {
  const value = randomInt(4, 32);
  return { label: `${value}`, value };
};

const buildCompositeTerm = (): Term | null => {
  const first = sample([powerTerm, fractionTerm, percentTerm])();
  const second = sample([fractionTerm, percentTerm, simpleTerm])();
  const operator = sample(["+", "-"] as Operator[]);
  const value = applyOperator(first.value, operator, second.value);
  if (!isWhole(value)) return null;
  return {
    label: `(${first.label} ${operator} ${second.label})`,
    value,
  };
};

const buildLevel5Candidate = (): Candidate | null => {
  const left = buildCompositeTerm();
  const right = buildCompositeTerm();
  if (!left || !right) return null;

  const answer = sample(ALL_OPERATORS);
  const tail = sample([powerTerm, fractionTerm, percentTerm, simpleTerm])();
  const tailOperator = sample(["+", "-"] as Operator[]);
  const evaluator = (operator: Operator) => {
    const joined = applyOperator(left.value, operator, right.value);
    return joined === null ? null : applyOperator(joined, tailOperator, tail.value);
  };
  const result = evaluator(answer);
  if (!isWhole(result)) return null;
  if (!uniqueForOptions(evaluator, result, ALL_OPERATORS)) return null;

  return {
    expression: `${left.label} ? ${right.label} ${tailOperator} ${tail.label} = ${result}`,
    result,
    answer,
    explanation: `${left.label} = ${left.value}, ${right.label} = ${right.value}, danach passt nur ${answer}.`,
  };
};

const buildCandidate = (level: Level): Candidate | null => {
  if (level === 1) return buildLevel1Candidate();
  if (level === 2) return buildLevel2Candidate();
  if (level === 3) return buildLevel3Candidate();
  if (level === 4) return buildLevel4Candidate();
  return buildLevel5Candidate();
};

export const generateOperatorQuestion = (level: Level): Question => {
  for (let attempt = 0; attempt < 600; attempt += 1) {
    const candidate = buildCandidate(level);
    if (!candidate || wasRecentlyUsed(level, candidate.expression)) continue;

    rememberPrompt(level, candidate.expression);
    const options = shuffle(LEVEL_OPERATORS[level]);
    return {
      id: createId("op"),
      topic: "operatorMath",
      level,
      prompt: candidate.expression,
      options,
      correctAnswer: candidate.answer,
      explanation: candidate.explanation,
      timeLimit: TARGET_TIMES.operatorMath[level],
      createdAt: new Date().toISOString(),
      payload: {
        expression: candidate.expression,
        answerType: "operator",
      },
    };
  }

  const fallbackExpression = level === 1 ? "4 ? 2 = 6" : level === 2 ? "12 ? 4 = 48" : "(18 ? 3) + 4 = 10";
  const fallbackAnswer = level === 1 ? "+" : level === 2 ? "*" : "/";

  return {
    id: createId("op"),
    topic: "operatorMath",
    level,
    prompt: fallbackExpression,
    options: LEVEL_OPERATORS[level],
    correctAnswer: fallbackAnswer,
    explanation: `Mit ${fallbackAnswer} ist die Gleichung korrekt.`,
    timeLimit: TARGET_TIMES.operatorMath[level],
    createdAt: new Date().toISOString(),
    payload: {
      expression: fallbackExpression,
      answerType: "operator",
    },
  };
};
