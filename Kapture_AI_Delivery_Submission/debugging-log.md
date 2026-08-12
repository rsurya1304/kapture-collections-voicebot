# Debugging Log

## Problem

`npm install` exceeded the initial command timeout.

## Cause

Dependency resolution and install took longer than the command timeout. The install continued and completed shortly after.

## Investigation

Checked for `package-lock.json`, `node_modules`, and active Node/npm processes.

## Fix

Confirmed install completion and validated dependencies with `npm ls --depth=0`.

## Verification

`package-lock.json` exists and dependencies are installed.

## Lesson

Use a longer timeout for first-time dependency installation on Windows.

---

## Problem

TypeScript build failed in `src/utils/logger.ts`.

## Cause

The redaction helper returned `unknown`, which TypeScript would not spread into an object.

## Investigation

Ran `npm run build` and inspected the compiler error.

## Fix

Cast the redacted payload to the structured log payload type before spreading.

## Verification

`npm run build` passed.

## Lesson

Security helpers should preserve useful static types instead of losing them to `unknown`.

---

## Problem

Jest tests failed to compile because Jest globals were not visible to ts-jest.

## Cause

The TypeScript config only included Node types.

## Investigation

Ran `npm test` and saw missing `describe`, `it`, `expect`, and `beforeEach` globals.

## Fix

Added `jest` to `compilerOptions.types` and tightened one test parameter type.

## Verification

`npm test` passed: 7 suites, 29 tests.

## Lesson

Test runner type context should be included when using ts-jest with strict TypeScript.
