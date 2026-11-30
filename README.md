# NG Agentic Skills

A library of **agent skills** for Angular work – focused, reusable capabilities an AI agent can invoke
for generating a new app, signal forms, data access, SignalStore state, migrations, refactoring,
accessibility, performance and security reviews, prototyping, unit and e2e tests, and verifying a
feature in the browser – plus skills for the agentic process itself: skill authoring, brainstorming
and grilling, plan execution, test-driven development, bug diagnosis, code review, prose de-slopping,
handover, git stack rewrites, and the delivery path from a GitHub issue through a review council to a
babysat pull request.

Companion repo for the talk **AGENTS.md Is Not Enough: Build Skills, Don't Download Them** and the
[Agentic Engineering blog post series](https://www.angulararchitects.io/blog/best-llms-for-angular/).

[Slides](https://speakerdeck.com/lx_t/agents-dot-md-is-not-enough-build-skills-dont-download-them) ·
[Blog post](https://www.angulararchitects.io/blog/ae-skills-for-angular/) ·
[Full skill directory](05-INSTRUCTIONS-AND-SKILLS.md#skills) ·
[Skill maintenance](SKILL-MAINTENANCE.md)

## The skills

Skills live under `.agents/skills/`. Each skill is a folder with a `SKILL.md` plus optional
`references/`, `scripts/`, or `assets/` support files loaded just in time. They are split into
**custom** skills authored here (MIT-licensed) and **third-party** skills adapted from public sources
with their origins and local adaptations recorded in `skill-sources.json`.

See [`05-INSTRUCTIONS-AND-SKILLS.md`](05-INSTRUCTIONS-AND-SKILLS.md#skills) for the full directory –
every skill with a one-line description, grouped into custom and third-party – and
[`SKILL-MAINTENANCE.md`](SKILL-MAINTENANCE.md) for how skills are added, updated and retired.

![Agentic Engineering workshop overview](AE-workshop-overview.png)

This sketch outlines the Agentic Engineering workshop arc: one model per role, a harness that loads the repository's rules, an orchestrator app that keeps parallel threads apart, a verification layer the agent checks its own work against, and the instructions and skills that tell it what good looks like – then prompting and reviewing, the two bookends of every agentic loop, AI-supported workflows with a human in the loop or fully autonomous, targeted Angular refactoring, and the adoption: what agentic engineering costs, how it scales to teams and monorepos, and where it is heading. The skills in this repo belong to chapter 5, Instructions and skills.

## Workspace setup

This repository is the `instructions-skills` checkpoint of the [ng-agentic](https://github.com/L-X-T/ng-agentic)
workshop without the labs and chapter guides. The step-by-step setup – Angular CLI, Husky, ESLint and
lint-staged, the opinionated `AGENTS.md`, MCP servers and per-agent files, feedback loops and
recommended companion apps – is documented in the [ng-agentic README](https://github.com/L-X-T/ng-agentic#readme)
and not repeated here. Two parts are worth a note because the files live in this repo too:

## Angular Coding Style Guide

Find our [Angular Coding Style Guide](style-guide/style-guide.md) in the `style-guide` folder.

It contains general guidelines for writing clean and maintainable code in Angular projects, as well as specific style guides for different file types such as Git commits, HTML templates, NPM packages, SCSS styling files, and TypeScript files.

Anyone who copies and pastes this style guide should replace the `lxt-` class-name prefix with a prefix that is meaningful for her or his own app.

## Opinionated Agent Instructions

This commit replaces the generic Angular guidance file with two files. [`CODING_STANDARDS.md`](CODING_STANDARDS.md) is the working agreement for people and agents alike: the style guide map, tooling, Git and pull requests, the implementation rules of this codebase and the checks every change passes. [`AGENTS.md`](AGENTS.md) shrinks to what only concerns AI agents: what they may do on their own in Git, with pull requests and with dev servers, and how they treat user edits. Personal settings stay out of both, in a git-ignored `AGENTS.local.md`.

Two things to keep in mind when adopting these instructions:

- **They are tuned for a specific model generation.** These instructions were developed and tested against Opus 4.5 to Opus 4.8 and GPT-5.2 to GPT-5.5. Now that the next, more intelligent generation has arrived – Fable 5.2, Opus 5.5, GPT-6.2 Astra, GPT-6.2 Sol, Gemini 4 Neon – that reevaluation is due: check whether the detailed instructions on Angular and TypeScript best practices are still necessary to get high-quality code output, or whether the newer models already internalize them. Treat this as a constantly evolving instruction set, not a finished artifact.
- **Less can be more.** Parts of the community argue that shorter instruction files outperform long ones, because every rule competes for the model's attention. So don't copy this file verbatim – play around with the instructions, measure what actually changes your output quality, and fine-tune them for your own projects and workflows.

## Synced from ng-agentic

- The skills come from the tip of the [ng-agentic](https://github.com/L-X-T/ng-agentic) workshop, the base files from its `instructions-skills` checkpoint.
- Left out: the labs, the chapter guides 1 to 4 and 6 to 8, and the workshop's verification contract (`VERIFICATION.md`, `pnpm workshop:check`).
- `CODING_STANDARDS.md` drops the full-check bullet, and the lab mention in `AGENTS.md` links to the workshop.
- Four links in `05-INSTRUCTIONS-AND-SKILLS.md` point to the workshop on GitHub, because their targets are not in this repo.
- `02-SKILLS.md` is only a pointer to the catalogue, so old links keep working.
- The app template of `ng-app-generator` is generated in ng-agentic by scripts that are not part of this repo – here it is a copy, do not edit it by hand.
