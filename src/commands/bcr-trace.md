---
description: "BCR: build and audit traceability (hazard → requirement → code → test → evidence); export DVP view"
argument-hint: "[build | check | audit | impact <ID|path> | dvp] [--phase N]"
---

<objective>
Show where the trace chain is complete and where it is broken.
</objective>

<context>
Arguments: $ARGUMENTS (default: audit)

@{{BCR_HOME}}/references/traceability.md
</context>

<process>
- `build`: `node {{BCR_HOME}}/bin/bcr-tools.js trace build` and summarise counts.
- `check`: `bcr-tools trace check [--phase N]`; list errors, critical gaps, warnings.
- `impact <x>`: `bcr-tools trace impact <x>`; present upstream and downstream items.
- `dvp`: `bcr-tools dvp export`; tell the user where the CSV is.
- `audit` (default): build, check, then spawn `bcr-trace-auditor` (output
  `.bcr/TRACE-AUDIT.md`) for the meaning check; present counts and top actions.
State log after any mode except impact.
</process>
