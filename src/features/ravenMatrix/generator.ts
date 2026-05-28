import { TARGET_TIMES } from "../../data/topics";
import type {
  Level,
  Question,
  RavenDotFill,
  RavenElement,
  RavenElementSize,
  RavenFigure,
  RavenLineStyle,
  RavenPosition,
  RavenQuestionPayload,
  RavenSymbolShape,
} from "../../types";
import { createId, randomInt, sample, shuffle } from "../../utils/random";

interface RavenTask {
  matrixSize: 2 | 3;
  cells: RavenFigure[];
  correct: RavenFigure;
  distractors: RavenFigure[];
  explanation: string;
}

const OPTION_COUNT = 6;

const POSITIONS: RavenPosition[] = [
  "topLeft",
  "topCenter",
  "topRight",
  "middleLeft",
  "center",
  "middleRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
];

const OUTER_CYCLE: RavenPosition[] = [
  "topLeft",
  "topCenter",
  "topRight",
  "middleRight",
  "bottomRight",
  "bottomCenter",
  "bottomLeft",
  "middleLeft",
];

const CLUSTER_POSITIONS: RavenPosition[] = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
  "center",
  "topCenter",
  "bottomCenter",
  "middleLeft",
  "middleRight",
];

const FILL_SEQUENCE: RavenDotFill[] = ["black", "white", "halfRight", "halfLeft", "halfTop", "halfBottom"];
const LINE_STYLES: RavenLineStyle[] = ["solid", "dashed", "dotted"];
const SYMBOLS: RavenSymbolShape[] = ["arrow", "triangle", "square", "diamond"];

const POSITION_RANK = POSITIONS.reduce(
  (rank, position, index) => ({
    ...rank,
    [position]: index,
  }),
  {} as Record<RavenPosition, number>,
);

const mirrorHorizontal: Record<RavenPosition, RavenPosition> = {
  topLeft: "topRight",
  topCenter: "topCenter",
  topRight: "topLeft",
  middleLeft: "middleRight",
  center: "center",
  middleRight: "middleLeft",
  bottomLeft: "bottomRight",
  bottomCenter: "bottomCenter",
  bottomRight: "bottomLeft",
};

const mirrorVertical: Record<RavenPosition, RavenPosition> = {
  topLeft: "bottomLeft",
  topCenter: "bottomCenter",
  topRight: "bottomRight",
  middleLeft: "middleLeft",
  center: "center",
  middleRight: "middleRight",
  bottomLeft: "topLeft",
  bottomCenter: "topCenter",
  bottomRight: "topRight",
};

const normalizeRotation = (rotation: number) => ((rotation % 360) + 360) % 360;

const cycle = <T,>(items: T[], index: number) => items[((index % items.length) + items.length) % items.length];

const positionIndex = (position: RavenPosition) => OUTER_CYCLE.indexOf(position);

const movePosition = (position: RavenPosition, steps: number) => {
  const index = positionIndex(position);
  if (index === -1) return position;
  return cycle(OUTER_CYCLE, index + steps);
};

const orderedLineEnds = (from: RavenPosition, to: RavenPosition): [RavenPosition, RavenPosition] =>
  POSITION_RANK[from] <= POSITION_RANK[to] ? [from, to] : [to, from];

const serializeElement = (element: RavenElement) => {
  if (element.kind === "dot") {
    return `dot:${element.position}:${element.fill}:${element.size}`;
  }

  if (element.kind === "line") {
    const [from, to] = orderedLineEnds(element.from, element.to);
    return `line:${from}:${to}:${element.style}:${element.weight}`;
  }

  return `symbol:${element.shape}:${element.position}:${normalizeRotation(element.rotation)}:${element.filled}:${element.size}:${element.mirrored}`;
};

export const serializeFigure = (figure: RavenFigure) => figure.elements.map(serializeElement).sort().join("|");

const figure = (...elements: RavenElement[]): RavenFigure => {
  const uniqueElements = new Map<string, RavenElement>();

  elements.forEach((element) => {
    uniqueElements.set(serializeElement(element), element);
  });

  return {
    elements: Array.from(uniqueElements.values()).sort((left, right) =>
      serializeElement(left).localeCompare(serializeElement(right)),
    ),
  };
};

const dot = (position: RavenPosition, fill: RavenDotFill = "black", size: RavenElementSize = "md"): RavenElement => ({
  kind: "dot",
  position,
  fill,
  size,
});

const line = (
  from: RavenPosition,
  to: RavenPosition,
  style: RavenLineStyle = "solid",
  weight: "thin" | "medium" | "heavy" = "medium",
): RavenElement => ({
  kind: "line",
  from,
  to,
  style,
  weight,
});

const symbol = (
  shape: RavenSymbolShape,
  position: RavenPosition,
  rotation = 0,
  filled = true,
  size: RavenElementSize = "md",
  mirrored = false,
): RavenElement => ({
  kind: "symbol",
  shape,
  position,
  rotation: normalizeRotation(rotation),
  filled,
  size,
  mirrored,
});

const dotsByCount = (count: number, fill: RavenDotFill = "black", size: RavenElementSize = "sm", offset = 0) =>
  Array.from({ length: Math.max(0, Math.min(count, CLUSTER_POSITIONS.length)) }, (_, index) =>
    dot(cycle(CLUSTER_POSITIONS, index + offset), fill, size),
  );

const mixedDots = (blackCount: number, whiteCount: number, offset = 0) => {
  const blackPositions = Array.from({ length: blackCount }, (_, index) => cycle(CLUSTER_POSITIONS, index + offset));
  const whitePositions = CLUSTER_POSITIONS.filter((position) => !blackPositions.includes(position)).slice(0, whiteCount);
  return [
    ...blackPositions.map((position) => dot(position, "black", "sm")),
    ...whitePositions.map((position) => dot(position, "white", "sm")),
  ];
};

const mapPositions = (source: RavenFigure, mapper: (position: RavenPosition) => RavenPosition) =>
  figure(
    ...source.elements.map((element) => {
      if (element.kind === "dot") return { ...element, position: mapper(element.position) };
      if (element.kind === "symbol") return { ...element, position: mapper(element.position) };
      return { ...element, from: mapper(element.from), to: mapper(element.to) };
    }),
  );

const mapFirstDot = (source: RavenFigure, mapper: (element: Extract<RavenElement, { kind: "dot" }>) => RavenElement) => {
  let changed = false;
  return figure(
    ...source.elements.map((element) => {
      if (!changed && element.kind === "dot") {
        changed = true;
        return mapper(element);
      }
      return element;
    }),
  );
};

const mapFirstLine = (source: RavenFigure, mapper: (element: Extract<RavenElement, { kind: "line" }>) => RavenElement) => {
  let changed = false;
  return figure(
    ...source.elements.map((element) => {
      if (!changed && element.kind === "line") {
        changed = true;
        return mapper(element);
      }
      return element;
    }),
  );
};

const mapFirstSymbol = (source: RavenFigure, mapper: (element: Extract<RavenElement, { kind: "symbol" }>) => RavenElement) => {
  let changed = false;
  return figure(
    ...source.elements.map((element) => {
      if (!changed && element.kind === "symbol") {
        changed = true;
        return mapper(element);
      }
      return element;
    }),
  );
};

const addExtraDot = (source: RavenFigure) => {
  const usedPositions = new Set(
    source.elements.flatMap((element) => (element.kind === "dot" || element.kind === "symbol" ? [element.position] : [])),
  );
  const position = POSITIONS.find((candidate) => !usedPositions.has(candidate)) ?? "center";
  return figure(...source.elements, dot(position, "black", "sm"));
};

const removeLastDot = (source: RavenFigure) => {
  const reversedIndex = [...source.elements].reverse().findIndex((element) => element.kind === "dot");
  if (reversedIndex === -1) return source;
  const indexToRemove = source.elements.length - 1 - reversedIndex;
  return figure(...source.elements.filter((_, index) => index !== indexToRemove));
};

const genericDistractors = (correct: RavenFigure): RavenFigure[] => [
  mapPositions(correct, (position) => movePosition(position, 1)),
  mapPositions(correct, (position) => movePosition(position, -1)),
  mapPositions(correct, (position) => mirrorHorizontal[position]),
  mapPositions(correct, (position) => mirrorVertical[position]),
  mapFirstDot(correct, (element) => ({ ...element, fill: cycle(FILL_SEQUENCE, FILL_SEQUENCE.indexOf(element.fill) + 1) })),
  mapFirstDot(correct, (element) => ({ ...element, fill: cycle(FILL_SEQUENCE, FILL_SEQUENCE.indexOf(element.fill) - 1) })),
  mapFirstLine(correct, (element) => ({ ...element, style: cycle(LINE_STYLES, LINE_STYLES.indexOf(element.style) + 1) })),
  mapFirstLine(correct, (element) => ({ ...element, style: cycle(LINE_STYLES, LINE_STYLES.indexOf(element.style) - 1) })),
  mapFirstSymbol(correct, (element) => ({ ...element, rotation: normalizeRotation(element.rotation + 90) })),
  mapFirstSymbol(correct, (element) => ({ ...element, rotation: normalizeRotation(element.rotation + 180) })),
  mapFirstSymbol(correct, (element) => ({ ...element, filled: !element.filled })),
  addExtraDot(correct),
  removeLastDot(correct),
];

const validateOptions = (options: RavenFigure[], correct: RavenFigure) => {
  const correctSignature = serializeFigure(correct);
  const signatures = options.map(serializeFigure);
  return new Set(signatures).size === options.length && signatures.filter((signature) => signature === correctSignature).length === 1;
};

export const validateRavenPayload = (payload: RavenQuestionPayload) => {
  const correctIndex = Number(payload.correctOptionId.replace("option-", ""));
  const correct = payload.options[correctIndex];
  return Boolean(correct) && validateOptions(payload.options, correct);
};

const buildOptions = (correct: RavenFigure, distractors: RavenFigure[]) => {
  const correctSignature = serializeFigure(correct);
  const optionMap = new Map<string, RavenFigure>([[correctSignature, correct]]);
  const pool = shuffle([...distractors, ...genericDistractors(correct)]);

  pool.forEach((candidate) => {
    const candidateSignature = serializeFigure(candidate);
    if (candidateSignature !== correctSignature && optionMap.size < OPTION_COUNT) {
      optionMap.set(candidateSignature, candidate);
    }
  });

  let guard = 0;
  while (optionMap.size < OPTION_COUNT && guard < 80) {
    const fallback = figure(
      line("middleLeft", "middleRight", cycle(LINE_STYLES, guard), guard % 3 === 0 ? "thin" : "medium"),
      symbol(cycle(SYMBOLS, guard), cycle(POSITIONS, guard + 2), guard * 90, guard % 2 === 0, "sm", guard % 3 === 0),
      dot(cycle(POSITIONS, guard + 5), cycle(FILL_SEQUENCE, guard), "sm"),
    );
    const fallbackSignature = serializeFigure(fallback);
    if (fallbackSignature !== correctSignature) {
      optionMap.set(fallbackSignature, fallback);
    }
    guard += 1;
  }

  const options = shuffle(Array.from(optionMap.values()));

  if (options.length !== OPTION_COUNT || !validateOptions(options, correct)) {
    throw new Error("Invalid Raven options generated.");
  }

  return {
    options,
    correctOptionId: `option-${options.findIndex((option) => serializeFigure(option) === correctSignature)}`,
  };
};

const makePayload = (task: RavenTask): RavenQuestionPayload => {
  const { options, correctOptionId } = buildOptions(task.correct, task.distractors);

  const payload: RavenQuestionPayload = {
    matrixSize: task.matrixSize,
    cells: task.cells.map((entry, index) => (index === task.cells.length - 1 ? null : entry)),
    options,
    correctOptionId,
  };

  if (!validateRavenPayload(payload)) {
    throw new Error("Generated Raven payload failed validation.");
  }

  return payload;
};

const positionFigure = (position: RavenPosition, fill: RavenDotFill = "black") =>
  figure(line("middleLeft", "middleRight", "solid", "thin"), dot(position, fill, "lg"), symbol("square", "center", 0, false, "sm"));

const quantityFigure = (count: number, style: RavenLineStyle = "solid", offset = 0, fill: RavenDotFill = "black") =>
  figure(line("topLeft", "bottomRight", style, "thin"), ...dotsByCount(count, fill, "md", offset));

const buildPositionTask = (): RavenTask => {
  const base = sample(OUTER_CYCLE);
  const rowStep = sample([2, 3]);
  const colStep = sample([1, 2]);
  const resolve = (row: number, col: number) => movePosition(base, row * rowStep + col * colStep);
  const cells = [positionFigure(resolve(0, 0)), positionFigure(resolve(0, 1)), positionFigure(resolve(1, 0)), positionFigure(resolve(1, 1))];
  const correctPosition = resolve(1, 1);

  return {
    matrixSize: 2,
    cells,
    correct: cells[3],
    explanation: "Der markierte Punkt wandert mit konstantem Schritt durch die Feldpositionen.",
    distractors: [
      positionFigure(resolve(1, 0)),
      positionFigure(resolve(0, 1)),
      positionFigure(movePosition(correctPosition, 1)),
      positionFigure(mirrorHorizontal[correctPosition]),
      positionFigure(correctPosition, "white"),
      addExtraDot(positionFigure(correctPosition)),
    ],
  };
};

const buildQuantityTask = (): RavenTask => {
  const base = randomInt(1, 2);
  const resolve = (row: number, col: number) => base + row + col;
  const cells = [quantityFigure(resolve(0, 0)), quantityFigure(resolve(0, 1)), quantityFigure(resolve(1, 0)), quantityFigure(resolve(1, 1))];
  const correctCount = resolve(1, 1);

  return {
    matrixSize: 2,
    cells,
    correct: cells[3],
    explanation: "Die Anzahl der schwarzen Punkte steigt in Zeile und Spalte jeweils um einen Schritt.",
    distractors: [
      quantityFigure(Math.max(1, correctCount - 1)),
      quantityFigure(correctCount + 1),
      quantityFigure(correctCount, "dotted"),
      quantityFigure(correctCount, "solid", 1),
      quantityFigure(correctCount, "solid", 0, "white"),
      removeLastDot(quantityFigure(correctCount)),
    ],
  };
};

const buildPositionFillTask = (): RavenTask => {
  const base = sample(OUTER_CYCLE);
  const fillOffset = randomInt(0, FILL_SEQUENCE.length - 1);
  const resolvePosition = (row: number, col: number) => movePosition(base, row * 2 + col);
  const resolveFill = (row: number, col: number) => cycle(FILL_SEQUENCE, fillOffset + row + col);
  const make = (row: number, col: number) =>
    figure(line("topCenter", "bottomCenter", "dashed", "thin"), dot(resolvePosition(row, col), resolveFill(row, col), "lg"), symbol("diamond", "center", 0, false, "sm"));
  const cells = Array.from({ length: 9 }, (_, index) => make(Math.floor(index / 3), index % 3));
  const correctPosition = resolvePosition(2, 2);
  const correctFill = resolveFill(2, 2);

  return {
    matrixSize: 3,
    cells,
    correct: cells[8],
    explanation: "Die Position verschiebt sich systematisch, waehrend die Punktfuellung parallel weiterlaeuft.",
    distractors: [
      figure(line("topCenter", "bottomCenter", "dashed", "thin"), dot(correctPosition, cycle(FILL_SEQUENCE, FILL_SEQUENCE.indexOf(correctFill) + 1), "lg"), symbol("diamond", "center", 0, false, "sm")),
      figure(line("topCenter", "bottomCenter", "dashed", "thin"), dot(movePosition(correctPosition, -1), correctFill, "lg"), symbol("diamond", "center", 0, false, "sm")),
      figure(line("topCenter", "bottomCenter", "dashed", "thin"), dot(movePosition(correctPosition, 1), correctFill, "lg"), symbol("diamond", "center", 0, false, "sm")),
      figure(line("topCenter", "bottomCenter", "dashed", "thin"), dot(mirrorHorizontal[correctPosition], correctFill, "lg"), symbol("diamond", "center", 0, false, "sm")),
      addExtraDot(cells[8]),
    ],
  };
};

const buildRotationTask = (): RavenTask => {
  const rotationBase = randomInt(0, 3) * 90;
  const positionBase = sample(OUTER_CYCLE);
  const make = (row: number, col: number) => {
    const rotation = rotationBase + (row + col) * 90;
    const sideDot = movePosition(positionBase, row * 2 + col);
    return figure(line("middleLeft", "middleRight", "solid", "thin"), symbol("arrow", "center", rotation, true, "lg"), dot(sideDot, row % 2 === 0 ? "black" : "white", "sm"));
  };
  const cells = Array.from({ length: 9 }, (_, index) => make(Math.floor(index / 3), index % 3));

  return {
    matrixSize: 3,
    cells,
    correct: cells[8],
    explanation: "Der Pfeil rotiert pro Schritt, der kleine Punkt folgt einer zweiten Positionsregel.",
    distractors: [
      mapFirstSymbol(cells[8], (element) => ({ ...element, rotation: normalizeRotation(element.rotation - 90) })),
      mapFirstSymbol(cells[8], (element) => ({ ...element, rotation: normalizeRotation(element.rotation + 90) })),
      mapFirstDot(cells[8], (element) => ({ ...element, position: movePosition(element.position, -1) })),
      mapFirstDot(cells[8], (element) => ({ ...element, fill: element.fill === "black" ? "white" : "black" })),
      mapPositions(cells[8], (position) => mirrorHorizontal[position]),
    ],
  };
};

const buildCountLineTask = (): RavenTask => {
  const offset = randomInt(0, 2);
  const make = (row: number, col: number) => {
    const count = 1 + ((row + col + offset) % 5);
    const style = cycle(LINE_STYLES, row + col + offset);
    return figure(line("middleLeft", "middleRight", style, "medium"), ...mixedDots(count, row, col));
  };
  const cells = Array.from({ length: 9 }, (_, index) => make(Math.floor(index / 3), index % 3));
  const correctCount = 1 + ((2 + 2 + offset) % 5);
  const correctStyle = cycle(LINE_STYLES, 2 + 2 + offset);

  return {
    matrixSize: 3,
    cells,
    correct: cells[8],
    explanation: "Punktanzahl und Linienart veraendern sich gemeinsam nach Zeilen- und Spaltenposition.",
    distractors: [
      figure(line("middleLeft", "middleRight", cycle(LINE_STYLES, LINE_STYLES.indexOf(correctStyle) + 1), "medium"), ...mixedDots(correctCount, 2, 2)),
      figure(line("middleLeft", "middleRight", correctStyle, "medium"), ...mixedDots(Math.max(1, correctCount - 1), 2, 2)),
      figure(line("middleLeft", "middleRight", correctStyle, "medium"), ...mixedDots(correctCount + 1, 2, 2)),
      figure(line("middleLeft", "middleRight", correctStyle, "medium"), ...mixedDots(correctCount, 2, 3)),
      addExtraDot(cells[8]),
    ],
  };
};

const buildTripleTransformTask = (): RavenTask => {
  const rotationBase = randomInt(0, 3) * 90;
  const make = (row: number, col: number) => {
    const rotation = rotationBase + row * 180 + col * 90;
    const count = 1 + ((row + col) % 4);
    const style = cycle(LINE_STYLES, row * 2 + col);
    const fill = cycle(FILL_SEQUENCE, row + col);
    return figure(line("topLeft", "bottomRight", style, "thin"), symbol("arrow", "center", rotation, true, "md"), ...dotsByCount(count, fill, "sm", row));
  };
  const cells = Array.from({ length: 9 }, (_, index) => make(Math.floor(index / 3), index % 3));

  return {
    matrixSize: 3,
    cells,
    correct: cells[8],
    explanation: "Rotation, Punktanzahl und Linienart werden gleichzeitig fortgesetzt.",
    distractors: [
      mapFirstSymbol(cells[8], (element) => ({ ...element, rotation: normalizeRotation(element.rotation - 90) })),
      mapFirstLine(cells[8], (element) => ({ ...element, style: cycle(LINE_STYLES, LINE_STYLES.indexOf(element.style) + 1) })),
      mapFirstDot(cells[8], (element) => ({ ...element, fill: cycle(FILL_SEQUENCE, FILL_SEQUENCE.indexOf(element.fill) + 1) })),
      addExtraDot(cells[8]),
      removeLastDot(cells[8]),
      mapPositions(cells[8], (position) => mirrorVertical[position]),
    ],
  };
};

const overlayDots = (left: RavenPosition[], right: RavenPosition[]) => {
  const allPositions = Array.from(new Set([...left, ...right]));
  return allPositions.map((position) => dot(position, left.includes(position) && right.includes(position) ? "white" : "black", "sm"));
};

const overlaySourceFigure = (positions: RavenPosition[], style: RavenLineStyle, rotation: number) =>
  figure(line("topCenter", "bottomCenter", style, "thin"), symbol("triangle", "center", rotation, false, "sm"), ...positions.map((position) => dot(position, "black", "sm")));

const overlayResultFigure = (left: RavenPosition[], right: RavenPosition[], style: RavenLineStyle, rotation: number) =>
  figure(line("topCenter", "bottomCenter", style, "thin"), symbol("triangle", "center", rotation, false, "sm"), ...overlayDots(left, right));

const shiftedPattern = (start: number, length: number) => Array.from({ length }, (_, index) => cycle(OUTER_CYCLE, start + index * 2));

const buildOverlayTask = (): RavenTask => {
  const start = randomInt(0, OUTER_CYCLE.length - 1);
  const rows = Array.from({ length: 3 }, (_, row) => {
    const left = shiftedPattern(start + row, 3);
    const right = shiftedPattern(start + row + 2, 3);
    const style = cycle(LINE_STYLES, row);
    const rotation = row * 90;
    return [
      overlaySourceFigure(left, style, rotation),
      overlaySourceFigure(right, style, rotation),
      overlayResultFigure(left, right, style, rotation),
      left,
      right,
      style,
      rotation,
    ] as const;
  });
  const cells = rows.flatMap((row) => [row[0], row[1], row[2]]);
  const [, , correct, left, right, style, rotation] = rows[2];

  return {
    matrixSize: 3,
    cells,
    correct,
    explanation: "In jeder Zeile werden die ersten beiden Figuren ueberlagert; gemeinsame Punkte werden invertiert.",
    distractors: [
      figure(line("topCenter", "bottomCenter", style, "thin"), symbol("triangle", "center", rotation, false, "sm"), ...Array.from(new Set([...left, ...right])).map((position) => dot(position, "black", "sm"))),
      overlaySourceFigure(left, style, rotation),
      overlaySourceFigure(right, style, rotation),
      overlayResultFigure(left, right.slice(0, 2), style, rotation),
      overlayResultFigure(left, right, cycle(LINE_STYLES, LINE_STYLES.indexOf(style) + 1), rotation),
      overlayResultFigure(left, right, style, rotation + 90),
    ],
  };
};

const linePaths: Array<[RavenPosition, RavenPosition]> = [
  ["topLeft", "topRight"],
  ["topRight", "bottomRight"],
  ["bottomRight", "bottomLeft"],
  ["bottomLeft", "topLeft"],
  ["topLeft", "bottomRight"],
  ["topRight", "bottomLeft"],
];

const buildSequenceTask = (): RavenTask => {
  const start = randomInt(0, OUTER_CYCLE.length - 1);
  const make = (row: number, col: number) => {
    const path = cycle(linePaths, start + row + col);
    const position = cycle(OUTER_CYCLE, start + row * 3 + col);
    const style = cycle(LINE_STYLES, row + col);
    return figure(
      line(path[0], path[1], style, "medium"),
      symbol(row % 2 === 0 ? "square" : "diamond", position, 0, (row + col) % 2 === 0, "sm"),
      dot("center", cycle(FILL_SEQUENCE, row * 2 + col), "sm"),
    );
  };
  const cells = Array.from({ length: 9 }, (_, index) => make(Math.floor(index / 3), index % 3));

  return {
    matrixSize: 3,
    cells,
    correct: cells[8],
    explanation: "Linienpfad, Symbolposition und Innenpunkt laufen in einer festen Reihenfolge weiter.",
    distractors: [
      mapFirstLine(cells[8], (element) => {
        const currentPathIndex = linePaths.findIndex(([from, to]) => serializeElement(line(from, to)) === serializeElement(line(element.from, element.to)));
        const path = cycle(linePaths, currentPathIndex + 1);
        return { ...element, from: path[0], to: path[1] };
      }),
      mapFirstLine(cells[8], (element) => ({ ...element, style: cycle(LINE_STYLES, LINE_STYLES.indexOf(element.style) + 1) })),
      mapFirstSymbol(cells[8], (element) => ({ ...element, position: movePosition(element.position, -1) })),
      mapFirstSymbol(cells[8], (element) => ({ ...element, filled: !element.filled })),
      mapFirstDot(cells[8], (element) => ({ ...element, fill: cycle(FILL_SEQUENCE, FILL_SEQUENCE.indexOf(element.fill) + 1) })),
      mapPositions(cells[8], (position) => mirrorHorizontal[position]),
    ],
  };
};

const taskBuilders: Record<Level, Array<() => RavenTask>> = {
  1: [buildPositionTask, buildQuantityTask],
  2: [buildPositionFillTask, buildRotationTask],
  3: [buildPositionFillTask, buildCountLineTask, buildRotationTask],
  4: [buildTripleTransformTask, buildOverlayTask, buildSequenceTask],
  5: [buildTripleTransformTask, buildOverlayTask, buildSequenceTask],
};

export const generateRavenQuestion = (level: Level): Question => {
  const builders = taskBuilders[level];

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const task = sample(builders)();

    try {
      const payload = makePayload(task);
      return {
        id: createId("raven"),
        topic: "ravenMatrix",
        level,
        prompt: "Welche Figur vervollstaendigt die Matrix?",
        options: payload.options.map((_, index) => `option-${index}`),
        correctAnswer: payload.correctOptionId,
        explanation: task.explanation,
        timeLimit: TARGET_TIMES.ravenMatrix[level],
        createdAt: new Date().toISOString(),
        payload,
      };
    } catch {
      // Retry with a fresh rule instance if validation rejects duplicate visual options.
    }
  }

  throw new Error(`Could not generate a valid Raven matrix for level ${level}.`);
};
