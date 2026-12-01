---
description: "BCR: create, update, diff or code-check an interface control document (CAN/DBC, Modbus/SunSpec, IEC 61850, DNP3, SPI chains, hardwired…)"
argument-hint: "<interface-id> [create|update|check-code|diff] [source paths…] | list"
---

<objective>
Keep `.bcr/icd/` the single source of truth for every interface, and keep code aligned with it.
</objective>

<context>
Arguments: $ARGUMENTS

@{{BCR_HOME}}/workflows/icd.md
@{{BCR_HOME}}/references/protocols-and-interfaces.md
@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
Follow the icd workflow.
</process>
