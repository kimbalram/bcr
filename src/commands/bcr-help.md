---
description: "BCR (Battery CodeR): list commands and the recommended workflow"
---

<process>
Show this to the user (keep formatting):

**BCR — Battery CodeR**: spec-driven, safety-aware development for BESS software
(BMS, PCS, EMS, PPC, thermal, fire/gas, gateways — any chemistry, topology or hierarchy).

**Main loop**
| Step | Command |
|---|---|
| Set up project (once) | `/bcr-new-project` (existing code: `/bcr-map-codebase` first) |
| Safety analysis | `/bcr-hazard [scope]` |
| Requirements | `/bcr-requirements [scope]` |
| Interfaces | `/bcr-icd <id> …` |
| Discuss a phase | `/bcr-discuss-phase [N]` |
| Plan it | `/bcr-plan-phase [N]` |
| Build it | `/bcr-execute-phase [N]` |
| Verify it | `/bcr-verify-phase [N]` |
| Manual gates | `/bcr-hil-prep N` → run tests → `/bcr-record-results N` |

**Anytime**
`/bcr-progress` · `/bcr-quick <task>` · `/bcr-debug <symptom>` · `/bcr-review [scope]` ·
`/bcr-trace [mode]` · `/bcr-change-impact <item>` · `/bcr-research <topic>` ·
`/bcr-add-phase <name>` · `/bcr-new-milestone` · `/bcr-release <version>` ·
`/bcr-pause` / `/bcr-resume` · `/bcr-settings` · `/bcr-profile` · `/bcr-doctor`

**Project memory** lives in `.bcr/` (commit it). Nomenclature, sign conventions and units
are defined once in `.bcr/GLOSSARY.md` and used everywhere.

**Safety guardrails**: protected paths in `.bcr/config.json` need a human decision before
edits; agents never change limits, timing, safe states or interlocks without an approved
requirement or change request, and never claim evidence they don't have.

Helper CLI (also usable in CI): `node {{BCR_HOME}}/bin/bcr-tools.js help`
</process>
