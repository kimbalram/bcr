# Glossary and conventions

**This file is authoritative for names, units and signs.** Every BCR agent writes
hazards, requirements, code comments and reports using the project terms below.

## 1. Storage hierarchy

List every level from the smallest monitored unit to the whole site. Add or remove
rows freely; there is no fixed depth.

| Level | Project term | Abbrev. | Composition | BCR role |
|---|---|---|---|---|
| 0 | <e.g. cell> | | <e.g. single element> | storage-element |
| 1 | <…> | | <n × level 0, series/parallel> | level-1 grouping |
| 2 | <…> | | | level-2 grouping |
| … | | | | |
| n | <e.g. site> | | | site |

## 2. Controller nodes

| Project term | Abbrev. | Subsystem | Level / location | Hardware | Count per <level> |
|---|---|---|---|---|---|
| | | | | | |

## 3. Subsystems

| Project term | Abbrev. | BCR profile used | Built by this project? |
|---|---|---|---|
| | | bms / pcs / ems / ppc / tms / fss / gateway / custom:<name> | yes / no / partly |

## 4. Sign and reference conventions

| Quantity | Convention | Reference point |
|---|---|---|
| Current (DC) | <e.g. positive = discharge> | <where measured> |
| Active power | <e.g. positive = export to grid> | <DC side / AC terminals / POI> |
| Reactive power | <generator or load convention; leading/lagging wording> | |
| Temperature | | |
| Time | <UTC / local; monotonic base for control> | <sync source> |

## 5. Units and scaling

| Quantity | Internal unit (code) | Interface unit(s) | Notes |
|---|---|---|---|
| Voltage | | | |
| Current | | | |
| Temperature | | | |
| Power / energy | | | |
| SOC / SOH | | | |

## 6. Definitions

| Term | Definition in this project |
|---|---|
| SOC | <usable or nominal basis; what defines 0 % and 100 %; per which level> |
| SOH | <capacity-based, resistance-based, both> |
| Safe state | <see SYSTEM.md per subsystem> |
| Fault severities | <warning / alarm / fault / trip … and latching meaning> |
| <other> | |

## 7. Abbreviations

| Abbrev. | Meaning |
|---|---|
