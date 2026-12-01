# Safety principles for BESS software

Every BCR agent follows these rules. They apply whatever the chemistry, topology,
hierarchy, market or integrity scheme. Project specifics live in `.bcr/SAFETY.md`.

## 1. Non-negotiable agent rules

1. **Never change a limit parameter, protection threshold, debounce/reaction time,
   safe-state transition, interlock or protection enable flag** unless an approved
   requirement (`SR-*`/`REQ-*`) or change request (`CR-*`) says so, and say which one.
   If the plan seems to need such a change and nothing authorises it, stop and ask.
2. **Never weaken a check to make a test, build or analysis pass.** No widening of
   tolerances, no removed asserts, no commented-out protections, no suppressions without
   a recorded deviation (`DEV-*`) that a human approved.
3. **Never claim evidence you do not have.** A test you did not run did not pass. A HIL
   test is pending until a human records the result. Say "not verified" plainly.
4. **Never let estimation replace measurement in a protection path.** For example, an
   estimated state of charge must not be the only guard against overcharge; the
   measured quantity (cell/stack voltage, current, temperature) must be.
5. **Fail towards the safe state.** Unknown state, invalid data, lost communication,
   failed self-test, corrupted parameters, unexpected reset: each must have a defined,
   tested reaction, normally towards the project's defined safe state.
6. **Flag assumptions.** Anything you assumed about hardware behaviour, timing, sensor
   accuracy or the other side of an interface becomes an `ASM-*` entry or a note in the
   phase file for a human to confirm.
7. **Use the project's words.** Write hazards, states and signals in `GLOSSARY.md` terms.

## 2. Protection layering

Treat protection as layers ordered from most to least frequent, each independent of the
ones above it where the safety analysis requires it:

| Layer | Typical behaviour | Owner |
|---|---|---|
| Operating window | Normal limits used by control and scheduling | EMS/PPC/BMS control |
| Derating | Smooth reduction of power/current limits near the edges | BMS → PCS/EMS |
| Warning / alarm | Notify, log, request action | Any |
| Software trip | Command safe state after a debounced violation | BMS, PCS, FSS |
| Independent hardware protection | Analog comparators, AFE hardware thresholds, relay logic | Hardware |
| Passive protection | Fuses, breakers, vents, pressure relief, fire barriers | Hardware / civil |

Software must not undermine lower layers (for example by commanding a reset that clears
a hardware latch without the conditions being met).

## 3. Reaction-time budget

For each protection function, the sum of detection latency (sampling, filtering,
communication), debounce/confirmation time, decision time and actuation time (contactor
opening, PCS stop, damper movement) must be shorter than the time from fault onset to
hazard. Record this budget in `SAFETY.md` or the requirement, and verify the pieces on
target (PIL/bench), not just on the host.

## 4. Common BESS hazard families

Use as prompts during hazard analysis. They are examples, not a checklist to copy.

- Thermal runaway and cell-to-cell / module-to-module propagation
- Overcharge; overdischarge (and unsafe recharge afterwards); charging below the
  allowed temperature; over-temperature; excessive temperature gradients
- Overcurrent, short circuit (internal, external, DC bus), arc flash, arc fault
- Isolation / ground faults; touch voltage; unintended energisation during maintenance
- Contactor or relay welding; pre-charge failure; inrush; DC-link overvoltage
- Off-gas and flammable atmosphere (H₂, CO, electrolyte vapour); deflagration;
  toxic release; electrolyte leakage (flow batteries: also pump/pipe failures)
- Loss of cooling or heating; condensation; HVAC/chiller malfunction
- Loss of auxiliary power; brownout; uncontrolled restart after power returns
- Loss, corruption, delay or replay of communication; stale data treated as fresh
- Wrong configuration: storage-element count, topology, calibration, parameter set,
  firmware build loaded onto the wrong node
- Measurement faults: open/short sensor, drift, stuck value, wrong channel mapping
- Firmware update failure; bootloader corruption; version mismatch across nodes
- Estimation errors leading to operation outside limits (SOC, SOH, power limits)
- Grid events: faults, voltage/frequency excursions, islanding, unintended islanding,
  oscillations, control interaction between plants
- Unauthorised or malicious commands (cyber); unsafe remote commands
- Fire-suppression false discharge or failure to discharge; inhibited alarms
- Human error in operation and maintenance; bypass or forced modes left enabled

## 5. Patterns that help

- One **single source of truth** for each limit parameter, with units in the name, range
  checks, a version and a CRC if stored in non-volatile memory.
- **Plausibility and redundancy**: cross-check redundant measurements; check rate of
  change; check sums (sum of storage-element voltages vs stack voltage); check that
  contactor feedback matches command.
- **Explicit state machines** with every state and transition listed, an explicit
  handler for illegal states, and entry/exit actions that are safe if repeated.
- **Latching policy**: decide per fault whether it latches, who may clear it (local,
  remote, service only) and under what conditions. Write it down.
- **Freedom from interference**: keep safety-related code separated from the rest
  (memory protection, separate tasks, defensive interfaces) when the integrity scheme
  requires it.
- **Fault injection** in tests for every protection function: sensor faults, comms
  faults, timing faults, actuator feedback faults.
- **Forced/bypass/test modes** must be visible, logged, time-limited where possible, and
  impossible to leave enabled silently.

## 6. Integrity schemes

The project picks its scheme in `config.json → safety.integrity_scheme` (for example an
IEC 61508 SIL target, UL 991/1998, IEC 60730 software class, ISO 26262 ASIL when
reusing automotive work, a customer-specific scheme, or none). BCR uses it to:

- mark which requirements and code are safety-related,
- choose rigour (coverage targets, review independence, static-analysis strictness),
- decide which items need human sign-off.

BCR does not certify anything. Using an AI assistant to write code for a safety function
has tool-qualification implications under several standards; the project's safety
manager decides how BCR output is reviewed and qualified.
