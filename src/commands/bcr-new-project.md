---
description: "BCR: initialise a BESS software project — scope, nomenclature, architecture, targets, compliance, gates, requirements, roadmap"
argument-hint: "[short project description]"
---

<objective>
Set up `.bcr/` for a new or existing BESS software project so every later command has
durable context: PROJECT, GLOSSARY, SYSTEM, TARGETS, STANDARDS, SAFETY (optional now),
REQUIREMENTS, ROADMAP, STATE and config.json.
</objective>

<context>
User input: $ARGUMENTS

@{{BCR_HOME}}/workflows/new-project.md
@{{BCR_HOME}}/references/questioning.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the new-project workflow end to end. Keep every checkpoint (⏸ / 🛑). Never assume
nomenclature, hierarchy depth, chemistry, topology, toolchain or standards — ask or read.
</process>
