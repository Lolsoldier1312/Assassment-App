const Fragment = Symbol.for("minddrill.fragment");

let currentInstance = null;
let hookIndex = 0;
let scheduleRender = () => {};
const instances = new Map();
const pendingEffects = [];

const normalizeChildren = (children) =>
  children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false && child !== true);

export const createElement = (type, props, ...children) => {
  const providedChildren = children.length > 0 ? children : props && "children" in props ? [props.children] : [];
  return {
    type,
    props: {
      ...(props || {}),
      children: normalizeChildren(providedChildren),
    },
  };
};

const getInstance = (id) => {
  if (!instances.has(id)) {
    instances.set(id, { hooks: [], effects: [] });
  }
  return instances.get(id);
};

const hasChanged = (previous, next) => {
  if (!previous || !next) return true;
  if (previous.length !== next.length) return true;
  return next.some((value, index) => !Object.is(value, previous[index]));
};

export const useState = (initialValue) => {
  if (!currentInstance) throw new Error("useState can only be used inside a component.");
  const instance = currentInstance;
  const index = hookIndex;
  hookIndex += 1;

  if (!(index in instance.hooks)) {
    instance.hooks[index] = typeof initialValue === "function" ? initialValue() : initialValue;
  }

  const setState = (nextValue) => {
    const resolved = typeof nextValue === "function" ? nextValue(instance.hooks[index]) : nextValue;
    if (!Object.is(resolved, instance.hooks[index])) {
      instance.hooks[index] = resolved;
      scheduleRender();
    }
  };

  return [instance.hooks[index], setState];
};

export const useMemo = (factory, deps) => {
  if (!currentInstance) throw new Error("useMemo can only be used inside a component.");
  const instance = currentInstance;
  const index = hookIndex;
  hookIndex += 1;
  const memo = instance.hooks[index];

  if (!memo || hasChanged(memo.deps, deps)) {
    const value = factory();
    instance.hooks[index] = { value, deps };
    return value;
  }

  return memo.value;
};

export const useCallback = (callback, deps) => useMemo(() => callback, deps);

export const useRef = (initialValue) => {
  if (!currentInstance) throw new Error("useRef can only be used inside a component.");
  const instance = currentInstance;
  const index = hookIndex;
  hookIndex += 1;

  if (!(index in instance.hooks)) {
    instance.hooks[index] = { current: initialValue };
  }

  return instance.hooks[index];
};

export const useEffect = (effect, deps) => {
  if (!currentInstance) throw new Error("useEffect can only be used inside a component.");
  const instance = currentInstance;
  const index = hookIndex;
  hookIndex += 1;
  const previous = instance.effects[index];

  if (hasChanged(previous?.deps, deps)) {
    pendingEffects.push(() => {
      if (typeof previous?.cleanup === "function") previous.cleanup();
      const cleanup = effect();
      instance.effects[index] = { deps, cleanup };
    });
  }
};

export const StrictMode = ({ children }) => children;

export const __runtime = {
  Fragment,
  renderComponent(type, props, id) {
    const previousInstance = currentInstance;
    const previousHookIndex = hookIndex;
    currentInstance = getInstance(id);
    hookIndex = 0;
    const output = type(props || {});
    currentInstance = previousInstance;
    hookIndex = previousHookIndex;
    return output;
  },
  setRenderer(renderer) {
    scheduleRender = renderer;
  },
  flushEffects() {
    const effects = pendingEffects.splice(0, pendingEffects.length);
    for (const effect of effects) effect();
  },
};

const React = {
  Fragment,
  StrictMode,
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
};

export { Fragment };
export default React;
