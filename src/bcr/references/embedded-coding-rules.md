# Coding rules for BESS software

Baseline rules for executors and reviewers. The project's chosen coding standard (from
`TARGETS.md`, e.g. MISRA C, MISRA C++, CERT, BARR-C, PLCopen guidelines, a company
standard) takes precedence where it is stricter. Deviations go in
`.bcr/deviations/DEVIATIONS.md` with a `DEV-*` ID, the rule, the location, the reason
and the approver.

## 1. All targets

- **Units in names** for physical quantities: `cellVoltage_mV`, `packCurrent_dA`,
  `temp_dC`, `power_W`, `timeout_ms`. Follow the project's unit and sign conventions in
  `GLOSSARY.md` (especially the sign of current/power for charge vs discharge).
- **No magic numbers.** Limits, scalings and timings come from named parameters with a
  documented source (requirement, datasheet, ICD).
- **Check every input** at trust boundaries: communication frames, register writes,
  parameter files, user commands. Range, type, freshness, authority.
- **Every error path is handled.** Ignored return values need a comment explaining why.
- **Explicit state machines** with an illegal-state handler that goes to a safe state.
- **Deterministic timing**: periodic work is scheduled; long operations are split or
  moved off time-critical paths; timeouts are explicit.
- **Time arithmetic is wrap-safe** (`(int32_t)(now - start) >= timeout` style) and uses a
  monotonic time base, never wall-clock time, for control and protection.
- **Logging and diagnostics**: faults have codes, timestamps and context; logging never
  blocks a control or protection path.
- **Tests sit next to behaviour**: new behaviour comes with tests tagged `@verifies`.
- **Trace tags**: code that implements a requirement carries `@req <ID>` in a comment
  near the implementation (function header or the specific block).

## 2. Microcontroller / DSP firmware (C, C++)

- Fixed-width integer types; no implicit narrowing; watch signed/unsigned mixing.
- No dynamic memory allocation after initialisation; no recursion; bounded loops.
- Shared data between ISRs/tasks: `volatile` where needed **and** atomic access or a
  critical section; keep critical sections short; document the protection used.
- ISRs are short: capture, timestamp, defer work. No blocking calls in ISRs.
- Fixed-point maths: document the Q-format, saturate instead of wrapping, check
  intermediate overflow. Floating point: guard against NaN/Inf before use in decisions.
- Filters and debounce use explicit time constants derived from the call period; a change
  in task period must not silently change filter behaviour.
- Watchdog serviced only from a health-check point that confirms all critical tasks ran;
  never from an ISR or an idle loop alone.
- Non-volatile parameters: versioned layout, CRC, range check on load, safe defaults
  on failure, atomic update (dual copy / journaling), wear awareness.
- Startup: self-tests the integrity scheme requires (RAM, flash CRC, clock, ADC
  reference, I/O read-back); outputs held safe until checks pass.
- Hardware access only through a HAL so logic can be unit-tested on the host.
- Communication: alive/sequence counters and CRCs where the ICD defines them; timeouts
  with defined fallback values; reject stale or out-of-order data.
- Generated code (from models or configuration tools) is not hand-edited; change the
  source and regenerate. Mark generated directories in `config.json → paths.exclude`
  for style checks but keep them in trace scanning if they carry tags.

## 3. Embedded Linux / industrial PC (EMS, gateways, site controllers)

- Typed code (C++ with strong types, Python with type hints checked by a type checker,
  Rust, etc.). Clear exception or error policy: no silent swallow.
- Control loops use a scheduler with jitter monitoring; heavy I/O is asynchronous.
- Commands to equipment are idempotent where possible, carry sequence/ack, and have
  timeouts and retry limits; never retry a safety-relevant command blindly.
- Times: store UTC; convert only at the edges; handle DST and leap-second quirks for
  schedules; time sync (NTP/PTP) health is monitored.
- Persistence survives power loss (atomic writes, journals); restart resumes in a safe,
  known state, not "where it left off" without validation.
- Security: least privilege, no default credentials, input validation on every
  protocol endpoint, signed updates, audit logging (see IEC 62443 if applicable).
- Configuration is versioned and validated against a schema on load.

## 4. PLC / IEC 61131-3 (PPC, auxiliary control)

- Follow the project's PLC coding guideline (e.g. PLCopen); explicit data types; no
  implicit conversions; named constants.
- Scan-time budget documented and monitored; no unbounded loops in a scan.
- Timers and edge detection use library blocks consistently; retained variables are
  deliberate and documented.
- Safety PLC logic, if any, stays in the safety program and is changed only under the
  safety process.

## 5. Reviews look for

- Protection paths that depend on non-safety data or estimators
- Missing timeout or invalid-data handling on any interface input
- Race conditions on shared data; priority inversion; unbounded blocking
- Integer overflow, wrong scaling, wrong units, wrong sign convention
- Silent changes to limit parameters or timing
- Dead code, unreachable states, unused parameters that hint at incomplete work
- Requirements in the plan with no `@req` tag in the change, and new behaviour with no test
