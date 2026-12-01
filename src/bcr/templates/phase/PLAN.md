---
phase: <N>
plan: <PP>
title: "<short title>"
wave: 1
depends_on: []
targets: []
ids: []
files_modified: []
safety_related: false
touches_protected: false
status: planned
---

# Plan <N>-<PP>: <title>

## Objective

<What this plan delivers and why, in 2–4 sentences.>

## Context to read

- `.bcr/phases/<NN-slug>/CONTEXT.md`
- `.bcr/phases/<NN-slug>/RESEARCH.md`
- <specific source files, ICD files, requirement sections>

## Constraints

- Coding standard and rules: `{{BCR_HOME}}/references/embedded-coding-rules.md` + TARGETS.md
- Safety rules: `{{BCR_HOME}}/references/safety-principles.md`
- <plan-specific constraints: budgets, interfaces that must not change, parameters>

## Tasks

### Task 1: <title>
- Files: <paths>
- IDs: <REQ/SR/IF IDs implemented or verified>
- Action: <precise description of the change; names, behaviour, edge cases>
- Tests: <tests to add/update, tagged @verifies>
- Verify: <command(s) to run and expected result>
- Done when: <observable criteria>

### Task 2: <title>
- …

## Plan-level verification

- <commands / gates to run after all tasks>
- Trace: every ID in `ids` has an `@req` tag in code and an `@verifies` tag in tests,
  unless its allocation or verification method says otherwise.

## Checkpoints

<Only if needed. ⏸ = pause for user in guided mode. 🛑 = always stop for a human.>

## Out of scope

- <things the executor must not do in this plan>
