# How BCR asks questions

The aim is to capture enough to plan safely without interrogating the user.

## Principles

1. **Read before asking.** Look at the repository, existing docs, `.bcr/` files,
   datasheets or specs the user attached. Ask only what you cannot find.
2. **Start open, then narrow.** First: "What are you building and for what system?"
   Then fill gaps from the checklist below.
3. **Batch questions.** Use the AskUserQuestion tool (up to 4 multiple-choice questions at
   a time, the user can always type their own answer) when the session has it; otherwise
   ask a short numbered list.
4. **Offer sensible options** drawn from the domain primer, always with "other".
5. **Accept "not decided yet".** Record it as an open question (`ASM-*` or "Open
   questions" section) and move on. Do not invent answers.
6. **Never assume nomenclature.** Ask what the project calls each level and controller.
7. **Confirm the dangerous ones explicitly**: sign conventions, units, safe states, which
   code is safety-related, who signs off.

## Checklist for a new project

**Scope**
- What software is being built (which subsystems, which controller nodes)? What is
  out of scope or supplied by others?
- Greenfield, extending an existing codebase, porting, or integrating third-party parts?
- Application and market (front-of-meter, behind-the-meter, microgrid, hybrid, other).

**System**
- Chemistry and storage-element type; topology and coupling.
- Grouping levels and what the project calls each one; what controllers exist at each.
- Controller nodes, their hardware, and how they talk (interfaces list).
- Defined safe states for each subsystem.
- Sign conventions, units, SOC/SOH definitions.

**Targets and toolchain**
- Per build target: processor, OS/RTOS/bare metal/PLC, language, compiler/IDE,
  build system, coding standard, static analysis tool, unit test framework.
- Budgets: flash/RAM, CPU load, task periods, worst-case response times.
- Model-based design in use? Which tools and how can they be run?

**Compliance and safety**
- Markets/regions; applicable standards and grid codes known so far.
- Integrity scheme (functional-safety target, UL software standard, none yet).
- Existing hazard analysis or FMEA? Where?
- Who reviews and signs off safety items?

**Verification capability**
- Which gates exist today: host tests, static analysis, models, HIL rig, bench rig,
  FAT procedure, site commissioning? Which can BCR run by command?
- Any external DVP/test-management system to export to?

**Working style**
- Interaction: guided (confirm at each step) or autonomous (decide and flag).
- Depth: lean, standard or rigorous.
- Git conventions; branch strategy; CI system.
