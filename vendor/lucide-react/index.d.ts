export interface LucideProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  className?: string;
  title?: string;
  "aria-hidden"?: string | boolean;
  [key: string]: unknown;
}

export type LucideIcon = (props: LucideProps) => any;

export const ArrowLeft: LucideIcon;
export const ArrowRight: LucideIcon;
export const Award: LucideIcon;
export const BarChart3: LucideIcon;
export const Brain: LucideIcon;
export const BrainCircuit: LucideIcon;
export const Calculator: LucideIcon;
export const CheckCircle2: LucideIcon;
export const Clock: LucideIcon;
export const Eye: LucideIcon;
export const Flame: LucideIcon;
export const Grid2X2: LucideIcon;
export const Home: LucideIcon;
export const ListChecks: LucideIcon;
export const Play: LucideIcon;
export const RotateCcw: LucideIcon;
export const Send: LucideIcon;
export const ShieldCheck: LucideIcon;
export const Shuffle: LucideIcon;
export const Target: LucideIcon;
export const Trophy: LucideIcon;
export const XCircle: LucideIcon;
export const Zap: LucideIcon;
