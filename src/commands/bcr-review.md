---
description: "BCR: independent BESS-aware code review of a diff, files or phase (safety behaviour, concurrency, numerics/units/signs, interfaces, standard, trace)"
argument-hint: "[git range | paths | phase <N>]"
---

<objective>
Get a specific, severity-ranked review from a reviewer that did not write the code.
</objective>

<context>
Scope: $ARGUMENTS (default: uncommitted changes, else last commit)

@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
1. Resolve scope: `phase N` → `phase_start_commit..HEAD` from STATE plus the phase's
   files; a git range; or paths. Default: `git diff HEAD` if dirty, else `HEAD~1..HEAD`.
2. If static-analysis output exists for the scope (gate logs), pass its path too.
3. Spawn `bcr-code-reviewer`; output `.bcr/reviews/<YYYY-MM-DD>-<scope-slug>.md`.
   For large scopes, split by target/component and spawn reviewers in parallel.
4. Show counts by severity and the blocking/major findings. Offer to fix: non-safety
   findings via `/bcr-quick`; safety findings via a plan with the authorising IDs.
5. State log.
</process>
