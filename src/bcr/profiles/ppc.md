# Profile: Power plant controller (PPC)

Covers closed-loop plant control at the point of interconnection (POI) or point of
common coupling. Grid code, setpoint sources and plant composition (BESS only, hybrid
with PV/wind) come from `SYSTEM.md` and `STANDARDS.md`.

## Typical functions

- **Active power control**: setpoint tracking at the POI, ramp-rate limits, curtailment,
  frequency response (droop, deadband, fast frequency response), headroom management.
- **Reactive power / voltage control**: Q setpoint, power factor, voltage control with
  droop, Q(V), Q(P), PF(P) curves; coordination with capacitor banks, STATCOMs, tap changers.
- **Measurement**: POI voltage, current, P, Q, f from meters or protection relays;
  filtering; validity and quality flags.
- **Dispatch to units**: distribute plant setpoints to PCS units/inverters considering
  availability, limits and losses; handle unit outages.
- **Grid operator interface**: setpoints, modes, status, limits via SCADA protocols;
  local/remote control authority.
- **Plant sequences**: start-up, shutdown, synchronisation, energisation constraints.
- **Compliance logging**: sequence-of-events with accurate timestamps, performance records.

## Safety- and compliance-relevant behaviour to look for

Exceeding interconnection limits, oscillation or poor damping, wrong sign of reactive
power, loss of POI measurement, loss of grid-operator link, conflicting control
authority, unit commands exceeding PCS or BMS limits, incorrect behaviour during grid
disturbances.

## Timing classes

| Function | Typical class |
|---|---|
| Control cycle | tens to hundreds of ms |
| Frequency response | sub-second to seconds (per grid code) |
| Setpoint ramps | seconds to minutes |
| SOE timestamping | milliseconds or better (per requirement) |

## Interfaces commonly involved

Meters and relays (IEC 61850, Modbus, analog), PCS units (Modbus TCP, IEC 61850, SunSpec,
proprietary), EMS, utility SCADA/RTU (DNP3, IEC 104, IEC 61850), substation equipment,
time sync (PTP/NTP/IRIG-B).

## Verification focus

- Grid-code test cases in simulation (RMS/EMT) and on HIL with the real controller.
- Step responses, rise/settling times and accuracy at the POI.
- Unit outages and communication loss during operation.
- Authority switching (local/remote/EMS) and conflicting commands.
- Measurement faults and quality flags.
- Model validation requirements (plant model matches measured behaviour).

## Common pitfalls

- Integrator windup when units saturate or drop out.
- Reactive power sign convention mismatch between PPC, PCS and grid operator.
- Measurement filter delays making loops unstable.
- Time stamps from unsynchronised clocks in compliance records.
- Testing each grid-code function alone and missing interactions.

## Questions to ask in discuss-phase

- Which grid code and which test procedures apply?
- Where is the POI measurement and what are its accuracy and latency?
- Who has control authority in each mode, and how is it switched?
- How are setpoints distributed when units are unavailable or limited?
- What simulation models and HIL capability exist for compliance testing?
