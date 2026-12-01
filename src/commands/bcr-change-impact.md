---
description: "BCR: analyse the impact of changing a requirement, interface signal, limit parameter, hardware or file; raise a change request"
argument-hint: "<ID | signal | parameter | path | description>"
---

<objective>
Know everything a change touches — safety items, requirements, interfaces, code, tests,
gates, counterparties — before making it.
</objective>

<context>
Change: $ARGUMENTS

@{{BCR_HOME}}/workflows/change-impact.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the change-impact workflow. Approval is recorded only from an explicit human decision.
</process>
