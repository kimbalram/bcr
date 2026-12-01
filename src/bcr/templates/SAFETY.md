# Safety analysis

Method(s): <HAZOP / HARA / FMEA / FTA / STPA / customer method>
Integrity scheme: <from STANDARDS.md>
Status: draft | under review | approved — <approver, date>

> 🛑 Safety content is proposed by BCR and approved by the project's safety owner.
> Agents never mark items approved.

## 1. Safe states

See `SYSTEM.md §4`. Summarise here only if the analysis refines them.

## 2. Hazard log

Severity / likelihood / risk scales: <define or reference the project's scales>

| ID | Hazard | Operating situation | Causes | Consequences | Severity | Likelihood / exposure | Risk / integrity | Status |
|---|---|---|---|---|---|---|---|---|
| HAZ-nnn | | | | | | | | proposed |

## 3. Safety goals

### SG-nnn — <goal, e.g. prevent X leading to Y>
- Mitigates: HAZ-nnn
- Integrity: <per scheme>
- Safe state: <reference>
- Fault tolerance time / hazard time: <value and source>
- Status: proposed

## 4. Safety requirements

### SR-nnn — <requirement title>
- Statement: The <node> shall … within … when …
- Derived from: SG-nnn
- Integrity: <per scheme>
- Allocation: SW (target: <id>) | HW | SW+HW | process
- Reaction-time budget: detection … + confirmation … + actuation … = … < …
- Verification: T @ <gates>; fault cases: <list>
- Status: proposed

## 5. Protection layers

| Hazard | Operating window | Derating | Alarm | SW trip | Independent HW | Passive |
|---|---|---|---|---|---|---|

## 6. Limit parameters

Single source of truth for safety-relevant limits. Code must reference these names.

| Parameter | Value | Unit | Source | Used by | Requirement | Change control |
|---|---|---|---|---|---|---|

## 7. Assumptions

| ID | Assumption | Impact if false | Owner | Status |
|---|---|---|---|---|

## 8. Review history

| Date | Reviewer | Scope | Outcome |
|---|---|---|---|
