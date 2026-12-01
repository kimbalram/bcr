---
description: "BCR: map an existing BESS codebase (structure, tasks/ISRs, interfaces, safety functions, conventions, tests, concerns)"
argument-hint: "[directories or targets to focus on]"
---

<objective>
Produce `.bcr/codebase/` describing what the existing code actually does, with file:line
evidence, using parallel mapper agents.
</objective>

<context>
Scope: $ARGUMENTS

@{{BCR_HOME}}/workflows/map-codebase.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the map-codebase workflow. Report potential safety issues first.
</process>
