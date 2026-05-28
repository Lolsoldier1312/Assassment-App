import { jsx as jsxRuntime } from "../jsx-runtime/index.js";

export { Fragment, jsx, jsxs } from "../jsx-runtime/index.js";
export const jsxDEV = (type, props) => jsxRuntime(type, props);
