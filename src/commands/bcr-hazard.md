---
description: "BCR: hazard and safety analysis — propose hazards, safety goals, safety requirements, protection layers and limit parameters for approval"
argument-hint: "[system | <subsystem> | <function> | phase <N> | CR-<n>]"
---

<objective>
Create or extend `.bcr/SAFETY.md` with proposed items in project terms. Humans approve.
</objective>

<context>
Scope: $ARGUMENTS (default: system)

@{{BCR_HOME}}/workflows/hazard.md
@{{BCR_HOME}}/references/safety-principles.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the hazard workflow. Never mark any safety item approved without an explicit
decision from the safety owner in this conversation.
</process>
