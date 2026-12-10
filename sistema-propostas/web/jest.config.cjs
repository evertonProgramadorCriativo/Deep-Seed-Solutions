module.exports = {
  clearMocks: true,
  roots: ["<rootDir>/tests"],
  moduleNameMapper: {
    "\\.css$": "<rootDir>/tests/styleMock.cjs",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      { tsconfig: "<rootDir>/tsconfig.jest.json" },
    ],
  },
};
