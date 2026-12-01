---
description: "BCR: restore context from STATE.md and HANDOFF.md and continue where work stopped"
---

<process>
1. Read `.bcr/STATE.md`, `.bcr/HANDOFF.md` (if present), and the current phase's files
   (plan statuses, summaries, VERIFICATION.md).
2. Check reality against the notes: `git status --short`, `git log --oneline -10`,
   plan frontmatter statuses. Point out any mismatch.
3. Summarise in ≤ 10 lines where things stand and what is next.
4. ⏸ Ask whether to continue with the next action; on yes, run that command's workflow.
5. After resuming, rename `HANDOFF.md` to `.bcr/logs/HANDOFF-<date>.md` so it is not
   mistaken for current state later.
</process>
