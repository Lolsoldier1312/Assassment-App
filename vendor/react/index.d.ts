export type ReactNode = any;
export type CSSProperties = Record<string, string | number>;

export interface FunctionComponent<P = Record<string, unknown>> {
  (props: P & { children?: ReactNode }): ReactNode;
}

export type FC<P = Record<string, unknown>> = FunctionComponent<P>;

export function createElement(type: any, props?: any, ...children: any[]): any;
export function useState<S>(initialValue: S | (() => S)): [S, (value: S | ((previous: S) => S)) => void];
export function useMemo<T>(factory: () => T, deps?: unknown[]): T;
export function useCallback<T extends (...args: any[]) => any>(callback: T, deps?: unknown[]): T;
export function useRef<T>(initialValue: T): { current: T };
export function useEffect(effect: () => void | (() => void), deps?: unknown[]): void;

export const Fragment: unique symbol;
export const StrictMode: FunctionComponent;

declare const React: {
  Fragment: typeof Fragment;
  StrictMode: typeof StrictMode;
  createElement: typeof createElement;
  useState: typeof useState;
  useMemo: typeof useMemo;
  useCallback: typeof useCallback;
  useRef: typeof useRef;
  useEffect: typeof useEffect;
};

export default React;
