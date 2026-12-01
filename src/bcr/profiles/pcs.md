# Profile: Power conversion (PCS)

Covers firmware for bidirectional inverters, DC/DC converters and related power
electronics in a BESS. Topology (two-level, three-level, modular, isolated/non-isolated
DC/DC) and grid behaviour (following/forming) come from `SYSTEM.md`.

## Typical functions

- **Current/voltage control loops**: current control (dq/αβ/abc), DC-link control,
  voltage control for grid-forming, droop, virtual inertia/synchronous-machine emulation,
  PLL/FLL or self-synchronisation.
- **Modulation**: PWM generation, dead-time, overmodulation handling, interleaving.
- **Protection**: overcurrent (instantaneous and time-based), DC-link over/under-voltage,
  AC over/under-voltage and frequency, desaturation, over-temperature (heatsink,
  junction estimate), ground fault, anti-islanding (where required), DC current limits
  from the BMS.
- **Grid support**: ride-through (low/high voltage, frequency), reactive current
  injection, frequency-watt, volt-var, volt-watt, power factor control, ramp limits.
- **Sequencing**: pre-charge of DC link, synchronisation and connection, start/stop,
  fault reset, black start (if supported), islanding transitions.
- **Limits**: respect BMS charge/discharge limits, thermal derating, apparent-power limits.
- **Measurement**: ADC sampling synchronised with PWM, calibration, filtering.
- **Communication**: to BMS, PPC/EMS, HMI, service tools.

## Safety-relevant behaviour to look for

Uncontrolled current, failure to stop on command or on a BMS trip, DC-link overvoltage,
switching device failure, ignoring BMS limits, unintended islanding, unsafe reconnection,
loss of synchronisation, incorrect sign leading to charging when discharging is commanded.

## Timing classes

| Function | Typical class |
|---|---|
| Current loop / PWM ISR | microseconds |
| Hardware protection | sub-microsecond to microseconds |
| Firmware protection | microseconds to milliseconds |
| Grid-support functions | milliseconds to seconds |
| Supervisory/sequencing | milliseconds to seconds |

ISR worst-case execution time must be measured on target; host tests cannot prove it.

## Interfaces commonly involved

PWM and gate drivers, ADCs, hardware trip lines, BMS (CAN/Modbus/hardwired), PPC/EMS
(Modbus TCP, SunSpec, IEC 61850, proprietary), transformer/switchgear status,
synchronisation signals between parallel units.

## Verification focus

- Control performance against specs (step response, overshoot, settling, THD) in
  simulation and on HIL.
- Grid-code test cases (ride-through profiles, frequency/voltage functions, ramp rates).
- Protection timing on target, with injected faults.
- Behaviour when BMS limits change abruptly or the BMS link is lost.
- Parallel operation and interaction with other converters (oscillation, circulating current).
- Numerics: fixed-point scaling, saturation, anti-windup, behaviour at limits.

## Common pitfalls

- Anti-windup missing or wrong when limits from the BMS clamp the reference.
- Sampling not aligned with PWM, causing measurement ripple and false trips.
- Unit/sign mismatch with the PPC or BMS.
- Grid-code functions tested only individually, not combined with limits and ramps.
- Generated code edited by hand and then overwritten.

## Questions to ask in discuss-phase

- Grid-following, grid-forming, or both? Which grid code and test procedures?
- Which loops are generated from models and which are hand-written?
- What happens on loss of BMS communication? Of PPC communication?
- Which protections are hardware vs firmware, and what are their reaction times?
- What is the HIL setup and which test cases must it run?
