import "@testing-library/jest-dom";

type TextEncodingConstructors = Pick<
  typeof globalThis,
  "TextDecoder" | "TextEncoder"
>;

declare const require: (moduleName: string) => TextEncodingConstructors;

Object.assign(globalThis, require("util"));
