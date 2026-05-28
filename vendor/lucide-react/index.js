import { createElement } from "react";

const defaultAttrs = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
};

const path = (d) => createElement("path", { d });
const circle = (cx, cy, r) => createElement("circle", { cx, cy, r });
const line = (x1, y1, x2, y2) => createElement("line", { x1, y1, x2, y2 });
const rect = (x, y, width, height, rx = 2) => createElement("rect", { x, y, width, height, rx });

const makeIcon = (nodes) => {
  const Icon = ({ size = 24, color = "currentColor", strokeWidth = 2, children, ...props } = {}) =>
    createElement(
      "svg",
      {
        ...defaultAttrs,
        width: size,
        height: size,
        stroke: color,
        "stroke-width": strokeWidth,
        ...props,
      },
      ...nodes,
      ...(Array.isArray(children) ? children : children ? [children] : []),
    );
  return Icon;
};

export const ArrowLeft = makeIcon([line(19, 12, 5, 12), path("m12 19-7-7 7-7")]);
export const ArrowRight = makeIcon([line(5, 12, 19, 12), path("m12 5 7 7-7 7")]);
export const Award = makeIcon([circle(12, 8, 5), path("m8.5 12.5-1.5 8 5-3 5 3-1.5-8")]);
export const BarChart3 = makeIcon([path("M3 3v18h18"), rect(7, 12, 3, 5, 1), rect(12, 8, 3, 9, 1), rect(17, 5, 3, 12, 1)]);
export const Brain = makeIcon([path("M9 3a4 4 0 0 0-4 4v1a4 4 0 0 0 0 8v1a4 4 0 0 0 7 2 4 4 0 0 0 7-2v-1a4 4 0 0 0 0-8V7a4 4 0 0 0-7-2 4 4 0 0 0-3-2Z"), path("M12 5v14"), path("M8 9h4"), path("M12 15h4")]);
export const BrainCircuit = makeIcon([path("M9 3a4 4 0 0 0-4 4v1a4 4 0 0 0 0 8v1a4 4 0 0 0 7 2 4 4 0 0 0 7-2v-1a4 4 0 0 0 0-8V7a4 4 0 0 0-7-2 4 4 0 0 0-3-2Z"), path("M12 8h4v3"), circle(18, 11, 1), path("M12 16H8v-3"), circle(6, 13, 1)]);
export const Calculator = makeIcon([rect(4, 2, 16, 20, 2), rect(7, 5, 10, 4, 1), line(8, 13, 8, 13), line(12, 13, 12, 13), line(16, 13, 16, 13), line(8, 17, 8, 17), line(12, 17, 12, 17), line(16, 17, 16, 17)]);
export const CheckCircle2 = makeIcon([circle(12, 12, 10), path("m8 12 3 3 5-6")]);
export const Clock = makeIcon([circle(12, 12, 10), path("M12 6v6l4 2")]);
export const Eye = makeIcon([path("M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"), circle(12, 12, 3)]);
export const Flame = makeIcon([path("M8 14c-1-4 2-6 4-11 1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 3-5")]);
export const Grid2X2 = makeIcon([rect(3, 3, 7, 7), rect(14, 3, 7, 7), rect(3, 14, 7, 7), rect(14, 14, 7, 7)]);
export const Home = makeIcon([path("m3 11 9-8 9 8"), path("M5 10v10h14V10"), path("M9 20v-6h6v6")]);
export const ListChecks = makeIcon([path("m3 7 2 2 4-4"), line(12, 7, 21, 7), path("m3 17 2 2 4-4"), line(12, 17, 21, 17)]);
export const Play = makeIcon([path("M8 5v14l11-7Z")]);
export const RotateCcw = makeIcon([path("M3 12a9 9 0 1 0 3-6.7"), path("M3 3v6h6")]);
export const Send = makeIcon([path("m22 2-7 20-4-9-9-4 20-7Z"), path("M22 2 11 13")]);
export const ShieldCheck = makeIcon([path("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"), path("m9 12 2 2 4-5")]);
export const Shuffle = makeIcon([path("M16 3h5v5"), path("M4 20l17-17"), path("M21 16v5h-5"), path("M15 15l6 6"), path("M4 4l5 5")]);
export const Target = makeIcon([circle(12, 12, 10), circle(12, 12, 6), circle(12, 12, 2)]);
export const Trophy = makeIcon([path("M8 21h8"), path("M12 17v4"), path("M7 4h10v5a5 5 0 0 1-10 0V4Z"), path("M5 6H3a4 4 0 0 0 4 4"), path("M19 6h2a4 4 0 0 1-4 4")]);
export const XCircle = makeIcon([circle(12, 12, 10), path("m15 9-6 6"), path("m9 9 6 6")]);
export const Zap = makeIcon([path("M13 2 3 14h8l-1 8 11-14h-8l1-6Z")]);
