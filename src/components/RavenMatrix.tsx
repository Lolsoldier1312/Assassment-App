import type { RavenCell, RavenElement, RavenElementSize, RavenPosition, RavenQuestionPayload } from "../types";
import { cx } from "../utils/classNames";

interface RavenMatrixGridProps {
  payload: RavenQuestionPayload;
  compact?: boolean;
}

interface RavenCellViewProps {
  cell: RavenCell | null;
  compact?: boolean;
  className?: string;
}

const positionMap: Record<RavenPosition, [number, number]> = {
  topLeft: [26, 26],
  topCenter: [50, 24],
  topRight: [74, 26],
  middleLeft: [24, 50],
  center: [50, 50],
  middleRight: [76, 50],
  bottomLeft: [26, 74],
  bottomCenter: [50, 76],
  bottomRight: [74, 74],
};

const sizeMap: Record<RavenElementSize, number> = {
  sm: 9,
  md: 13,
  lg: 17,
};

const compactSizeMap: Record<RavenElementSize, number> = {
  sm: 7,
  md: 10,
  lg: 13,
};

const lineWeight = {
  thin: 2.4,
  medium: 3.4,
  heavy: 4.6,
};

const dashStyle = {
  solid: "",
  dashed: "8 5",
  dotted: "1 6",
};

const halfPath = (fill: RavenElement & { kind: "dot" }, x: number, y: number, r: number) => {
  if (fill.fill === "halfTop") return `M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y} L ${x} ${y} Z`;
  if (fill.fill === "halfBottom") return `M ${x - r} ${y} A ${r} ${r} 0 0 0 ${x + r} ${y} L ${x} ${y} Z`;
  if (fill.fill === "halfLeft") return `M ${x} ${y - r} A ${r} ${r} 0 0 0 ${x} ${y + r} L ${x} ${y} Z`;
  return `M ${x} ${y - r} A ${r} ${r} 0 0 1 ${x} ${y + r} L ${x} ${y} Z`;
};

const DotElement = ({ element, compact }: { element: RavenElement & { kind: "dot" }; compact?: boolean }) => {
  const [x, y] = positionMap[element.position];
  const r = (compact ? compactSizeMap : sizeMap)[element.size] * 0.48;

  if (element.fill === "black") {
    return <circle cx={x} cy={y} r={r} fill="#111111" stroke="#111111" strokeWidth="2" />;
  }

  if (element.fill === "white") {
    return <circle cx={x} cy={y} r={r} fill="#ffffff" stroke="#111111" strokeWidth="2.2" />;
  }

  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#ffffff" stroke="#111111" strokeWidth="2.2" />
      <path d={halfPath(element, x, y, r)} fill="#111111" stroke="none" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#111111" strokeWidth="2.2" />
    </g>
  );
};

const LineElement = ({ element }: { element: RavenElement & { kind: "line" } }) => {
  const [x1, y1] = positionMap[element.from];
  const [x2, y2] = positionMap[element.to];

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="#111111"
      strokeWidth={lineWeight[element.weight]}
      strokeLinecap="round"
      style={{ strokeDasharray: dashStyle[element.style] }}
    />
  );
};

const SymbolElement = ({ element, compact }: { element: RavenElement & { kind: "symbol" }; compact?: boolean }) => {
  const [x, y] = positionMap[element.position];
  const size = (compact ? compactSizeMap : sizeMap)[element.size];
  const transform = `translate(${x} ${y}) rotate(${element.rotation}) scale(${element.mirrored ? -1 : 1} 1)`;
  const fill = element.filled ? "#111111" : "#ffffff";

  if (element.shape === "square") {
    return (
      <rect
        x={-size * 0.5}
        y={-size * 0.5}
        width={size}
        height={size}
        fill={fill}
        stroke="#111111"
        strokeWidth="2"
        transform={transform}
      />
    );
  }

  if (element.shape === "triangle") {
    return (
      <polygon
        points={`0,${-size * 0.68} ${size * 0.62},${size * 0.54} ${-size * 0.62},${size * 0.54}`}
        fill={fill}
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="round"
        transform={transform}
      />
    );
  }

  if (element.shape === "diamond") {
    return (
      <polygon
        points={`0,${-size * 0.7} ${size * 0.7},0 0,${size * 0.7} ${-size * 0.7},0`}
        fill={fill}
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="round"
        transform={transform}
      />
    );
  }

  return (
    <g transform={transform}>
      <line x1={-size * 0.75} y1="0" x2={size * 0.34} y2="0" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      <polygon
        points={`${size * 0.32},${-size * 0.38} ${size * 0.85},0 ${size * 0.32},${size * 0.38}`}
        fill={fill}
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  );
};

const renderElement = (element: RavenElement, index: number, compact?: boolean) => {
  if (element.kind === "dot") return <DotElement key={`dot-${index}`} element={element} compact={compact} />;
  if (element.kind === "line") return <LineElement key={`line-${index}`} element={element} />;
  return <SymbolElement key={`symbol-${index}`} element={element} compact={compact} />;
};

export const RavenCellView = ({ cell, compact = false, className }: RavenCellViewProps) => {
  if (!cell) {
    return (
      <div
        className={cx(
          "grid aspect-square place-items-center rounded-md border-2 border-dashed border-zinc-900 bg-white text-2xl font-semibold text-zinc-950",
          className,
        )}
      >
        ?
      </div>
    );
  }

  return (
    <div className={cx("aspect-square rounded-md border border-zinc-950/40 bg-white p-1 shadow-sm", className)}>
      <svg viewBox="0 0 100 100" role="img" aria-label="Musterfeld" className="h-full w-full">
        <rect x="4" y="4" width="92" height="92" rx="4" fill="#ffffff" stroke="#111111" strokeWidth="2" />
        {cell.elements.map((element, index) => renderElement(element, index, compact))}
      </svg>
    </div>
  );
};

export const RavenMatrixGrid = ({ payload, compact = false }: RavenMatrixGridProps) => (
  <div
    data-raven-matrix="true"
    className={cx(
      "mx-auto grid aspect-square w-full gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 p-2",
      compact ? "max-w-[320px] sm:max-w-[340px]" : "max-w-[520px]",
      payload.matrixSize === 2 ? "grid-cols-2" : "grid-cols-3",
    )}
  >
    {payload.cells.map((cell, index) => (
      <RavenCellView key={`${index}-${cell ? cell.elements.length : "missing"}`} cell={cell} compact={compact} />
    ))}
  </div>
);
