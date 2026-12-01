# Profile: Energy management (EMS)

Covers site-level energy management, dispatch and supervisory software. In some
projects the EMS also contains the PPC or the gateway; `SYSTEM.md` says where the
boundaries are.

## Typical functions

- **Operating modes and use cases**: arbitrage, peak shaving, frequency response,
  capacity, self-consumption, backup, black start support, PV smoothing/shifting.
- **Scheduling and dispatch**: day-ahead/intraday schedules, market or aggregator
  signals, tariff logic, forecasts (load, PV, prices), optimisation.
- **SOC management**: targets, reserves for services, end-of-day targets, balancing
  between strings/banks/PCS units.
- **Power allocation** across PCS units and storage groups using BMS limits and health.
- **Supervision**: availability, alarm management, fault reactions at site level,
  start/stop sequences, maintenance modes.
- **Data**: historian, KPIs (availability, efficiency, throughput), reports, warranty data.
- **Integration**: SCADA, utility/aggregator interfaces, cloud, HMI.
- **Cybersecurity**: user management, roles, audit logging, secure remote access.

## Safety-relevant behaviour to look for

Commands that exceed BMS/PCS limits, stale limits used for dispatch, unsafe remote
commands, mode changes during faults, loss of communication with assets or the grid
operator, time/schedule errors (DST, time sync loss), restart into an unsafe active state,
unauthorised access.

## Timing classes

| Function | Typical class |
|---|---|
| Fast service response (if EMS does it) | sub-second |
| Power allocation | ~100 ms to seconds |
| Supervision/alarms | seconds |
| Scheduling | minutes to days |

## Interfaces commonly involved

BMS, PCS, PPC (Modbus TCP, IEC 61850, OPC UA, proprietary), meters, SCADA/RTU (DNP3,
IEC 104), market/aggregator APIs, cloud (MQTT/HTTPS), HMI, historian, weather/forecast
services, time sync.

## Verification focus

- Use-case scenarios end-to-end in simulation with realistic asset models.
- Limit handling: dispatch never exceeds the latest valid limits; stale limits trigger a
  safe fallback.
- Communication loss per asset and per external party.
- Schedules across DST transitions, midnight, month ends; time-sync loss.
- Restart/power-loss behaviour.
- Security tests (authentication, authorisation, input validation, update integrity).

## Common pitfalls

- Treating "no update" as "no change" for limits.
- Local time used internally; schedules off by an hour twice a year.
- Retrying commands to equipment without idempotency, causing double actions.
- Alarm floods hiding the root cause.
- Optimiser outputs not checked against physical limits before dispatch.

## Questions to ask in discuss-phase

- Which use cases are in scope for this phase, and how is each measured?
- Where does the EMS stop and the PPC/BMS start?
- What is the fallback when a forecast, price signal or asset link is missing?
- What is the restart behaviour after power loss or software crash?
- Which external parties can command the plant, and with what authority?
