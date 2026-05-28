export interface BaseNode {
  type: string;
  [key: string]: unknown;
}

export type Node = BaseNode;
export type Program = BaseNode;
