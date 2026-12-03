# Testing Style Guide

Last updated on 2026-11-30.

This document contains guidelines for testing _Angular_ apps with **Vitest** (unit) and **Playwright** (e2e).

## Unit tests (Vitest)

### Must do

- name unit specs `*.spec.ts`, co-located with the unit under test
- use `TestBed`; keep setup minimal
- test public behavior, not private implementation details
- restore global changes after each test – mocks, fake timers, stubbed globals, `process.env['TZ']`; the test files share one process

### Should do

- assert signals/`computed()` via their public outputs
- for OnPush, assert after `fixture.detectChanges()`
- mock dependencies via `TestBed` providers
- keep tests fast, isolated, deterministic (no real HTTP, no real timers)
- one behavior per `it`; descriptive `describe` / `it` names
- test the edge cases that are slow to reach through a browser: empty and missing values, boundaries, hostile input for everything that ends up in `innerHTML`, time zones and leap years for date logic

## E2E tests (Playwright)

### Must do

- locate elements by role / label / text or stable test IDs, not brittle CSS or XPath
  - use `data-testid` as the one test-ID attribute across the workspace (Playwright's `getByTestId()` default); never `data-cy`
- assert with web-first `expect` (auto-waiting); avoid fixed `waitForTimeout`

### Should do

- keep tests independent; reset state between tests
- run accessibility checks with `@axe-core/playwright` on key views (see a11y guide)
- use fixtures, page objects or shared helpers for repeated flows
- fix flaky tests in the test first; treat production changes as the last resort. Wait on user-visible state, ARIA state and component readiness rather than animation internals, unless the failure exposes a real app bug

## Don't

- don't test behavior owned exclusively by a framework or third-party library; test the component integration and keep unavoidable third-party selectors behind shared helpers
- don't chase coverage; write only tests that add value
- don't rely on test execution order
- don't leave `.only` / `.skip` committed

## Resources

- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)
- [Angular testing guide](https://angular.dev/guide/testing)

## Back to index

- [Angular Coding Style Guide](style-guide.md)
