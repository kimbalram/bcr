# Profile: Battery management (BMS)

Covers battery management software at any level of the storage hierarchy and for any
chemistry. The number of levels, their names and which functions live on which
controller node come from `GLOSSARY.md` and `SYSTEM.md`.

## Typical functions

- **Measurement**: storage-element voltages, temperatures, string/stack voltage, current
  (often redundant sensors), isolation resistance, contactor/fuse status, humidity,
  pressure/gas (sometimes). For flow batteries: flow, pressure, electrolyte temperature,
  pump status, reference-cell OCV.
- **Measurement front-end management**: configuring and polling front-end ICs,
  daisy-chain/bus diagnostics, open-wire detection, ADC self-checks, timing alignment of
  voltage and current samples.
- **Protection**: over/under-voltage, over/under-temperature (separate charge and
  discharge limits), overcurrent (often time-dependent), isolation fault, imbalance,
  sensor faults, communication loss, contactor faults; drive to the defined safe state.
- **Limits and derating**: allowed charge/discharge current or power as a function of
  temperature, SOC, voltage, health, and time; published to PCS/EMS.
- **State estimation**: SOC, SOH (capacity/resistance), SOP (power capability), energy
  available, remaining time; recalibration rules; per level and system aggregation.
- **Balancing**: passive or active; when allowed (rest, charge, thresholds, temperature),
  thermal limits on balancing hardware, balancing diagnostics.
- **Contactor / switching control**: pre-charge sequence, close/open sequencing, welding
  detection, current-at-opening checks, economiser control, parallel string connection
  rules (voltage matching).
- **Mode and state management**: power-up, self-test, standby, pre-charge, operation,
  fault, service/maintenance, shutdown, firmware update.
- **Diagnostics and logging**: fault codes, latching/clearing policy, event history,
  lifetime counters (throughput, cycles, time at temperature), black-box records.
- **Communication**: intra-BMS (between levels), to PCS, EMS, TMS, FSS, service tools.
- **Parameters and calibration**: per-storage-element type parameter sets, calibration
  offsets, configuration (element count per group, sensors per group) with validation.
- **Firmware update** across many nodes with version consistency checks.

## Safety-relevant behaviour to look for

Overcharge and overdischarge, low-temperature charging, over-temperature and
propagation, overcurrent, isolation faults, contactor welding, pre-charge failure,
wrong configuration (element count, mapping), stale or corrupted data from lower levels,
loss of measurement, aggregation errors (min/max across nodes), unsafe re-closing after a
trip, forced/service modes left active.

## Timing classes (fill real numbers per project)

| Function | Typical class |
|---|---|
| Fast current protection (often hardware-assisted) | ≤ milliseconds |
| Voltage/temperature protection | tens to hundreds of ms after confirmation |
| Measurement cycle per storage element | tens to hundreds of ms |
| Limit publication to PCS | tens to hundreds of ms |
| Estimation | ~100 ms to seconds |
| Balancing decisions | seconds to minutes |

## Interfaces commonly involved

Front-end ICs (SPI/isoSPI/UART chains), intra-BMS bus (CAN/CAN FD/Ethernet), BMS↔PCS
(CAN, Modbus, hardwired enable/trip), BMS↔EMS (Modbus TCP, CAN, IEC 61850), BMS↔TMS,
BMS↔FSS (alarm, shutdown inputs), service/diagnostic tools, hardwired E-stop and
interlocks, contactor drivers and feedback.

## Verification focus

- Threshold behaviour: below/at/above threshold, slow and fast crossing, oscillation
  around the threshold, debounce timing, hysteresis on recovery.
- Every protection with sensor faults and communication faults injected.
- Aggregation across nodes with missing or stale nodes.
- Contactor sequences including failures at every step.
- Estimation accuracy against reference data across temperature, current profiles and
  aging; recalibration events; behaviour after power loss.
- Balancing thermal limits and diagnostics.
- Parameter/configuration corruption and mismatches.
- Start-up after deep discharge or long storage; reset during operation.

## Common pitfalls

- Using estimated SOC as the only overcharge guard.
- Temperature limits applied to average instead of worst-case sensor.
- Debounce counters that reset on a single good sample, letting a noisy violation persist.
- Current sign confusion between BMS, PCS and EMS.
- Timeouts that fall back to "last value" for safety-relevant signals.
- Balancing running during conditions where it masks a real imbalance fault.
- Min/max aggregation ignoring invalid flags from lower levels.

## Questions to ask in discuss-phase

- Which controller node owns this function, and which level's data does it use?
- What is the safe state, and who actuates it?
- What are the thresholds, debounce and recovery rules, and where do they come from?
- What happens when data from a lower level is missing or invalid?
- Latching: who can clear this fault, and when?
- How is this verified: which gate, which rig, which fault cases?
