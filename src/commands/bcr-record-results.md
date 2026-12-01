---
description: "BCR: record results of manual tests (HIL, bench, FAT, site) as traceable evidence"
argument-hint: "<phase number> [gate] [results file or pasted text]"
---

<objective>
Turn human test results into evidence rows in `RESULTS.md` and gate records, then
re-evaluate the phase.
</objective>

<context>
Arguments: $ARGUMENTS
</context>

<process>
1. Resolve the phase directory: `node {{BCR_HOME}}/bin/bcr-tools.js phase dir <N>`.
2. Collect results: pasted text, an attached/linked log or report, or edits the user
   already made to `RESULTS.md`. Parse spreadsheets or logs with scripts if needed.
3. For each test case, fill: Result (PASS/FAIL/BLOCKED/WAIVED), software version, rig,
   date, tester, evidence location. **Only record what the user reports.** If version,
   tester or date are missing, ask once; otherwise leave them visibly empty.
4. Every FAIL gets a follow-up row. WAIVED needs a reason and an approver name from the user.
5. Record each gate outcome:
   `node {{BCR_HOME}}/bin/bcr-tools.js gates record <gate> <PASS|FAIL|WAIVED|PENDING> --phase <N> --evidence "<RESULTS.md / report path>" --by "<name>"`
   A gate is PASS only if all its test cases passed (or were waived with approval).
6. `bcr-tools trace build`, then re-run `{{BCR_HOME}}/workflows/verify-phase.md` from
   step 3 (no need to re-run auto gates unless code changed).
7. For FAILs, offer `/bcr-debug` or gap-closure plans.
8. State log; commit `test(bcr): phase <N> <gate> results`.
</process>
