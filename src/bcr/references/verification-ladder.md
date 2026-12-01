# Verification ladder

BCR replaces "the tests pass" with a ladder of gates configured per project in
`.bcr/config.json → gates`. Each gate is:

- `auto` — BCR runs `command` (string, or an object keyed by target id with `"*"` as the
  default) and records pass/fail from the exit code;
- `manual` — a human runs it (HIL rig, bench, FAT, site); results are recorded with
  `/bcr-record-results`;
- `n/a` — not used by this project.

`required: true` means a phase cannot be marked verified unless the gate passed or was
formally waived with a reason and an approver.

## Gate catalogue

| Gate | Answers | Typical tools (examples only) |
|---|---|---|
| build | Does every target build cleanly, warnings as errors? | make, CMake, vendor IDE CLI, PLC compiler |
| static | Does code meet the coding standard and pass static analysis? | cppcheck, clang-tidy, PC-lint, Polyspace, Coverity, compiler -Wall, ruff/mypy |
| unit | Does each unit behave as specified on the host? | Unity/Ceedling, CppUTest, GoogleTest, pytest |
| integration | Do units work together (host or simulated)? | host test harness, simulated peripherals |
| coverage | Is structural coverage at the target level? | gcov/lcov, Bullseye, vendor tools |
| resources | Are memory, stack and CPU budgets met? | map-file analysis, stack analysers, trace timing |
| mil | Does the algorithm meet requirements against a plant model? | Simulink, PLECS, Modelica, Python models |
| sil | Does compiled code match the model (back-to-back)? | SIL harness, model/code comparison |
| pil | Does code meet timing and numerics on the real processor? | PIL setups, on-target profiling |
| hil | Does the real controller behave correctly against a simulated plant, with faults? | dSPACE, Typhoon HIL, OPAL-RT, Speedgoat, NI, in-house rigs |
| bench | Does it work with real hardware (storage elements, AFEs, converters)? | lab rigs, cyclers, emulators |
| system | Does the integrated system meet requirements (FAT)? | factory test procedures |
| site | Does it work as installed (SAT/commissioning)? | commissioning procedures |
| grid | Does the plant meet grid-code and model-validation requirements? | compliance test plans, EMT/RMS model comparison |

Projects add gates freely (`cyber`, `emc-firmware`, `endurance`, `field-monitoring` …).

## Verification methods per requirement

Each requirement names how it is verified: **I**nspection/review, **A**nalysis,
**D**emonstration, **T**est — and at which gate(s). Safety-related requirements need test
evidence unless the safety analysis explicitly accepts another method.

## Fault injection catalogue

For every protection and diagnostic function, choose relevant faults:

- Sensor: open, short to supply/ground, stuck, drift, noise, out of range, wrong channel
- Measurement chain: AFE/ADC failure, reference failure, daisy-chain break, CRC errors
- Communication: loss, delay, corruption, duplication, out-of-order, babbling node,
  wrong version, stale timestamp
- Actuators: contactor/relay fails to open or close, welded contacts, feedback mismatch,
  PCS fails to stop, pump/fan/damper fails
- Power: auxiliary supply dip, brownout, loss, slow ramp, reset during write
- Software: task overrun, watchdog, stack overflow detection, corrupted NV parameters,
  illegal state, parameter out of range
- Process/plant: limit approached slowly, crossed fast, oscillating around threshold,
  multiple simultaneous faults, fault during start-up/shutdown/pre-charge/update

## What counts as evidence

A result counts only if it records: what was tested (IDs), the software version
(commit hash / build ID), configuration/parameter set, environment (host, rig, site),
date, who ran it, the outcome, and where logs live. Auto gates record most of this in
`phases/NN-*/gates/results.json`; manual results go into `RESULTS.md`.

A failed test is evidence too: record it, open a fix, re-run.
