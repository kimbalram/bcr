---
description: "BCR: execute a phase's plans in parallel waves with fresh executor agents, atomic commits and safety checkpoints"
argument-hint: "[phase number]"
---

<objective>
Implement every pending plan of the phase, then smoke-test with the fast gates.
</objective>

<context>
Phase: $ARGUMENTS (default: current phase from STATE.md)

@{{BCR_HOME}}/workflows/execute-phase.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the execute-phase workflow. Stop at every 🛑 checkpoint. Never run
`bcr-tools approve` yourself.
</process>
