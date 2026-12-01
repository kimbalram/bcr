---
description: "BCR: write a handoff note so work can resume cleanly after /clear, a break, or on another machine"
---

<process>
1. Gather: current command/workflow and step, phase/plan, uncommitted changes
   (`git status --short`), pending manual gates, decisions made in this conversation that
   are not yet in any `.bcr/` file.
2. Write those decisions into the right files first (CONTEXT.md, PROJECT.md decisions,
   STATE.md decisions).
3. Write `.bcr/HANDOFF.md` from `{{BCR_HOME}}/templates/HANDOFF.md` with the exact next
   command.
4. `node {{BCR_HOME}}/bin/bcr-tools.js state set next_action="<next command>"` and
   `state log "/bcr-pause" "<where>"`.
5. Commit `.bcr/` if git is enabled (do not commit unrelated source changes without asking).
6. Tell the user the next command to run after `/clear` or later: `/bcr-resume`.
</process>
