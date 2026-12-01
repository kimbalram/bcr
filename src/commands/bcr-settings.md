---
description: "BCR: view or change project settings — interaction mode, depth, gates and commands, protected paths, targets, trace rules, git"
argument-hint: "[setting=value …]"
---

<context>
Arguments: $ARGUMENTS
</context>

<process>
1. Show the current settings from `.bcr/config.json` in a compact table grouped by
   workflow, git, targets, gates, safety, trace, fast_check.
2. With arguments, apply them; without, ask what to change (AskUserQuestion where available).
3. Validate: `node {{BCR_HOME}}/bin/bcr-tools.js config validate`.
4. Editing `.bcr/config.json` is guarded by the BCR hook: the user will be asked to
   approve the edit. Explain the change before making it. 🛑 Removing protected paths,
   switching `safety.protection_mode` to `off`, or making a required gate optional needs
   an explicit reason from the user; record it in STATE.md decisions.
5. If gate commands were added, offer a dry run:
   `bcr-tools gates run --only <ids>`.
6. State log.
</process>
