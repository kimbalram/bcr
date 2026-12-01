---
description: "BCR: list, view, create or customise subsystem profiles (BMS, PCS, EMS, PPC, TMS, FSS, gateway, or any custom subsystem)"
argument-hint: "[list | show <name> | new <name> | customise <name>]"
---

<context>
Arguments: $ARGUMENTS (default: list)

@{{BCR_HOME}}/profiles/README.md
</context>

<process>
- `list`: built-in profiles in `{{BCR_HOME}}/profiles/` and project profiles in
  `.bcr/profiles/` (project ones override built-ins with the same name); mark which are
  used in `SYSTEM.md §7`.
- `show <name>`: summarise the profile (project override if present).
- `new <name>`: copy `{{BCR_HOME}}/profiles/_custom-template.md` to
  `.bcr/profiles/<name>.md`; fill it with the user (and from research/codebase if
  available); add it to `GLOSSARY.md §3` and `SYSTEM.md §7`.
- `customise <name>`: copy the built-in profile to `.bcr/profiles/<name>.md` and edit it
  with the user's specifics (terms, functions, timing classes, pitfalls they have seen).
State log after changes.
</process>
