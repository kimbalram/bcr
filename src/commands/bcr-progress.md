---
description: "BCR: where the project stands — phase status, gates, trace health, pending human actions, and the next command"
---

<process>
1. If `.bcr/config.json` does not exist: say BCR is not initialised and suggest
   `/bcr-new-project` (or `/bcr-map-codebase` first for existing code). Stop.
2. Read `.bcr/STATE.md` and `.bcr/ROADMAP.md`. Run:
   - `node {{BCR_HOME}}/bin/bcr-tools.js phase list`
   - `node {{BCR_HOME}}/bin/bcr-tools.js gates status --phase <current>`
   - `node {{BCR_HOME}}/bin/bcr-tools.js trace build` then `trace check` (summary only)
3. Report in ≤ 20 lines:
   - milestone and phase table (number, name, status)
   - current phase: plans done/total, gates summary
   - trace: errors / critical gaps / warnings counts
   - pending human actions (sign-offs, manual gates, approvals, open questions)
   - **next command** (from STATE `next_action`, corrected if the files say otherwise)
</process>
