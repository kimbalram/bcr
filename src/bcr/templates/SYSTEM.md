# System architecture

Use terms from `GLOSSARY.md`.

## 1. Overview

<Short description and a diagram (Mermaid or ASCII) of subsystems, controller nodes and
the main interfaces.>

```mermaid
flowchart LR
  A[<node>] -- <interface> --> B[<node>]
```

## 2. Subsystems and controller nodes

| Subsystem | Controller node(s) | Build target id | Responsibility | Built by |
|---|---|---|---|---|

## 3. Control hierarchy and authority

Who commands whom, in which modes, and what happens when commands conflict.

| Mode | Command source | Authority over | Fallback when source lost |
|---|---|---|---|

## 4. Safe states

| Subsystem / node | Safe state | Entered by | Actuated by | Exit conditions |
|---|---|---|---|---|

## 5. Operating states / modes

<System-level state machine or table: power-up, standby, operation, fault, service,
shutdown, update … in project terms.>

## 6. Interfaces

Summary only; details in `.bcr/icd/`.

| Interface id | From → To | Physical / protocol | ICD file | Owner |
|---|---|---|---|---|

## 7. Profiles used

| Subsystem | Profile | Project overrides |
|---|---|---|
| | `{{BCR_HOME}}/profiles/<name>.md` | `.bcr/profiles/<name>.md` if any |

## 8. Key timing chains

End-to-end chains that matter for safety or performance (e.g. measurement → decision →
actuation), with budgets per link.

| Chain | Links and budgets | Total budget | Source requirement |
|---|---|---|---|
