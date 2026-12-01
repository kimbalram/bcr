---
description: "BCR: add a phase to the roadmap (append, or insert after an existing phase as N.1)"
argument-hint: "<phase name> [--after <N>] [--ids ID,ID]"
---

<context>
Arguments: $ARGUMENTS
</context>

<process>
1. Determine the number: append → `node {{BCR_HOME}}/bin/bcr-tools.js phase next-number`;
   `--after N` → next free decimal (N.1, N.2 …) shown by `bcr-tools phase list`.
2. Ask (or take from arguments) the goal, requirement IDs, targets, success criteria,
   required gates. Requirements must exist in `REQUIREMENTS.md`; offer `/bcr-requirements`
   for new ones.
3. Add the phase to `.bcr/ROADMAP.md` (table row and section) in the right position.
4. `bcr-tools phase create <number> "<name>"`.
5. State log; commit `docs(bcr): add phase <number>`.
</process>
