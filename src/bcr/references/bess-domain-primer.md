# BESS domain primer

Background for agents. **Everything here is an example.** The project's `GLOSSARY.md`,
`SYSTEM.md` and `TARGETS.md` override it. Never assume a hierarchy depth, level name,
chemistry, topology or vendor from this file.

## 1. What a BESS contains

- **Storage**: electrochemical storage elements grouped through any number of levels up
  to a string/rack/cluster and then a bank/enclosure/system. Names vary by vendor and
  even by project.
- **Battery management (BMS)**: measurement, protection, estimation, balancing, contactor
  control, diagnostics. Usually distributed across several controller nodes at different
  levels, sometimes with a separate safety controller.
- **Power conversion (PCS)**: bidirectional inverters and/or DC/DC converters between the
  storage DC bus and the AC grid or a DC system.
- **Energy management (EMS)**: decides what the plant does over seconds to days —
  schedules, market/dispatch, tariffs, state-of-charge management, multi-asset
  coordination.
- **Power plant control (PPC)**: closed-loop control of active/reactive power, voltage
  and frequency at the point of interconnection to meet grid-code and operator setpoints.
- **Thermal management (TMS)**: HVAC, liquid cooling, chillers, heaters, fans, pumps.
- **Fire and gas safety (FSS)**: detection (smoke, heat, off-gas, H₂/CO), alarm,
  ventilation/deflagration control, suppression release, emergency shutdown.
- **Auxiliary systems**: auxiliary power, UPS, lighting, access/door switches,
  E-stops, transformers, switchgear, protection relays, metering.
- **Communication and integration**: gateways, SCADA/RTU, historian, cloud telemetry,
  remote operation, cybersecurity infrastructure.

Small systems (residential, C&I) may combine several of these in one controller; utility
systems spread them across many nodes and vendors.

## 2. Variations BCR must handle

| Dimension | Range of possibilities |
|---|---|
| Chemistry | Li-ion (LFP, NMC, NCA, LTO), sodium-ion, flow (vanadium, zinc-bromine, iron), lead-acid, nickel-based, hybrids with supercapacitors |
| Application | Front-of-meter (frequency response, arbitrage, capacity, black start, grid-forming support), behind-the-meter (peak shaving, self-consumption, backup), microgrid, hybrid with PV/wind, EV-charging buffer, UPS/data centre, marine/mobile |
| Coupling | AC-coupled, DC-coupled with PV, DC microgrid |
| Grid behaviour | Grid-following, grid-forming, islanded/microgrid, black-start capable |
| Scale | kWh residential to GWh utility |
| Control split | Single controller to many vendors; EMS and PPC combined or separate |
| Integrity | No formal scheme, certification-driven (UL/IEC), or a functional-safety target |

### Chemistry effects on software (examples)

- **Flat OCV curve (e.g. LFP)**: voltage-based SOC is weak in the middle range; rely on
  current integration with careful recalibration; balancing decisions are harder.
- **Low-temperature charging limits** are critical for many Li-ion chemistries
  (plating risk), so charge-current derating by temperature is common.
- **Flow batteries**: no per-cell balancing in the Li-ion sense; pumps, flow, electrolyte
  temperature and SOC from a reference cell or OCV dominate; leaks and shunt currents matter.
- **Lead-acid**: equalisation charging, gassing, temperature compensation.
- **Sodium-ion**: different voltage windows and temperature behaviour; can often be
  stored and shipped at very low voltage, which changes start-up assumptions.

## 3. Typical time scales

| Function | Typical period / response |
|---|---|
| PCS current and voltage loops | microseconds to sub-millisecond |
| PCS protections (hardware/firmware) | microseconds to milliseconds |
| BMS measurement and protection | milliseconds to ~100 ms |
| BMS estimation (SOC/SOH/power limits) | ~100 ms to seconds |
| PPC closed-loop P/Q/V/f control | tens to hundreds of milliseconds |
| Fast frequency response | sub-second to seconds |
| EMS dispatch / scheduling | seconds to hours/days |
| Thermal control | seconds to minutes |

The project's real numbers belong in `TARGETS.md` and requirements.

## 4. Conventions to pin down early

These cause most integration bugs. `GLOSSARY.md` must define them:

- **Sign of current and power** (is charging positive or negative? at which boundary — DC
  side, AC side, point of interconnection?).
- **Generator vs load convention** for reactive power, and leading/lagging wording.
- **Units and scaling** on every interface (mV vs V×0.001, 0.1 °C, kW vs W, %·0.01).
- **What SOC means** (usable vs nominal energy, which limits define 0 % and 100 %,
  whether it is per string or system, displayed vs internal).
- **SOH definition** (capacity, resistance, or both).
- **Time base** (UTC, local time, monotonic counters, synchronisation source).
- **Level names** for every grouping and controller.
- **Fault severity naming** (warning/alarm/fault/trip/critical) and latching behaviour.
