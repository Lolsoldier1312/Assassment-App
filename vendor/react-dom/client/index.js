import { __runtime, Fragment } from "react";

let rootContainer = null;
let rootVNode = null;
let queued = false;

const isEvent = (name) => /^on[A-Z]/.test(name);
const isSvgTag = (tag) => tag === "svg" || tag === "circle" || tag === "rect" || tag === "polygon" || tag === "path" || tag === "line" || tag === "polyline" || tag === "g";

const captureFocus = () => {
  const active = document.activeElement;
  if (!rootContainer || !active || !rootContainer.contains(active)) return null;
  return {
    path: active.getAttribute("data-react-path"),
    start: "selectionStart" in active ? active.selectionStart : null,
    end: "selectionEnd" in active ? active.selectionEnd : null,
  };
};

const restoreFocus = (focusState) => {
  if (!focusState?.path) return;
  const next = rootContainer.querySelector(`[data-react-path="${focusState.path}"]`);
  if (!next) return;
  next.focus();
  if (focusState.start !== null && "setSelectionRange" in next) {
    next.setSelectionRange(focusState.start, focusState.end);
  }
};

const appendChild = (parent, child) => {
  if (Array.isArray(child)) {
    child.forEach((entry) => appendChild(parent, entry));
    return;
  }
  parent.appendChild(child);
};

const toDom = (vnode, path = "0", inSvg = false) => {
  if (vnode === null || vnode === undefined || vnode === false || vnode === true) {
    return document.createTextNode("");
  }

  if (Array.isArray(vnode)) {
    const fragment = document.createDocumentFragment();
    vnode.forEach((child, index) => appendChild(fragment, toDom(child, `${path}.${index}`, inSvg)));
    return fragment;
  }

  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(String(vnode));
  }

  if (vnode.type === Fragment) {
    return toDom(vnode.props?.children ?? [], path, inSvg);
  }

  if (typeof vnode.type === "function") {
    return toDom(__runtime.renderComponent(vnode.type, vnode.props, path), path, inSvg);
  }

  const tag = vnode.type;
  const svg = inSvg || isSvgTag(tag);
  const element = svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  element.setAttribute("data-react-path", path);

  const props = vnode.props || {};
  Object.entries(props).forEach(([name, value]) => {
    if (name === "children" || value === null || value === undefined || value === false) return;
    if (isEvent(name) && typeof value === "function") {
      const eventName = name.slice(2).toLowerCase();
      element.addEventListener(eventName === "change" ? "input" : eventName, value);
      return;
    }
    if (name === "className") {
      element.setAttribute("class", String(value));
      return;
    }
    if (name === "style" && typeof value === "object") {
      Object.assign(element.style, value);
      return;
    }
    if (name === "value" || name === "checked" || name === "disabled") {
      element[name] = value;
      if (value === true) element.setAttribute(name, "");
      return;
    }
    if (name === "autoComplete") {
      element.setAttribute("autocomplete", String(value));
      return;
    }
    if (value === true) {
      element.setAttribute(name, "");
      return;
    }
    element.setAttribute(name, String(value));
  });

  const children = props.children || [];
  children.forEach((child, index) => appendChild(element, toDom(child, `${path}.${index}`, svg)));
  return element;
};

const performRender = () => {
  if (!rootContainer) return;
  queued = false;
  const focusState = captureFocus();
  rootContainer.replaceChildren(toDom(rootVNode));
  __runtime.flushEffects();
  restoreFocus(focusState);
};

const scheduleRender = () => {
  if (queued) return;
  queued = true;
  queueMicrotask(performRender);
};

__runtime.setRenderer(scheduleRender);

export const createRoot = (container) => ({
  render(vnode) {
    rootContainer = container;
    rootVNode = vnode;
    performRender();
  },
});
