# Subsystem profiles

A profile is a **knowledge pack** for one kind of BESS subsystem: typical functions,
safety concerns, timing, interfaces, verification focus, pitfalls and the questions
worth asking. Agents load the profiles listed in `SYSTEM.md` for the subsystems a phase
touches.

Profiles are **starting points, never constraints**:

- They use neutral roles (storage element, grouping level, controller node, safe state).
  Agents translate to project terms using `GLOSSARY.md`.
- A project may use any subset, rename them, or add its own (copy `_custom-template.md`
  to `.bcr/profiles/<name>.md` — project profiles override built-in ones with the same
  name).
- Nothing in a profile becomes a requirement unless the user confirms it.

Built-in profiles:

| File | Subsystem |
|---|---|
| `bms.md` | Battery management (any chemistry, any number of levels) |
| `pcs.md` | Power conversion: inverters, DC/DC converters |
| `ems.md` | Energy management / site controller / dispatch |
| `ppc.md` | Power plant controller at the point of interconnection |
| `tms.md` | Thermal management (HVAC, liquid cooling, heating) |
| `fss.md` | Fire, gas and emergency safety controls |
| `gateway.md` | Communication gateways, SCADA/RTU, cloud/telemetry |
| `_custom-template.md` | Template for anything else (aux power, metering, charger, DC microgrid controller …) |
