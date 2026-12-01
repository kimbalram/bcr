# Traceability in BCR

## Chain

```
HAZ (hazard) ──► SG (safety goal) ──► SR (safety requirement) ──┐
                                                                ├─► code (@req) ──► tests (@verifies) ──► evidence (RESULTS / gates)
PROJECT/customer need ─────────────► REQ (requirement) ─────────┘
ICD interface ──► IF (interface items/requirements) ──────────────┘
```

## Defining items

In any file listed in `config.json → trace.definition_files`:

**Heading form** (preferred for requirements):

```markdown
### REQ-BMS-012 — Open contactors on confirmed over-voltage
- Statement: The <controller> shall command the <safe state> within 200 ms when any
  <storage-element> voltage exceeds `V_OV_TRIP` for longer than `T_OV_DEBOUNCE`.
- Derived from: SR-004
- Safety: yes (integrity: <per scheme>)
- Allocation: SW (target: bms-main)
- Verification: T @ unit, hil
- Rationale: …
- Status: approved
```

**Table form** (convenient for hazard logs):

```markdown
| ID | Hazard | Cause | Consequence | Severity | Mitigates / Parent |
|---|---|---|---|---|---|
| HAZ-007 | … | … | … | … | |
```

Parent fields recognised (configurable): `Derived from`, `Parent`, `Mitigates`,
`Satisfies`, `Refines`, `Allocated from`, `Traces to`. For safety goals, use
`Mitigates: HAZ-…`; for safety requirements, `Derived from: SG-…`.

`Allocation:` decides whether code is expected. If it is present and does not mention
SW/software/FW/firmware/code, the trace tool does not report "no implementation".

## Tagging code and tests

Any comment style works, because the tool scans text:

```c
/* @req REQ-BMS-012, SR-004 */            // C
# @req REQ-EMS-031                         # Python
(* @req REQ-PPC-007 *)                     (* IEC 61131 ST *)
% @verifies REQ-BMS-012                    % MATLAB test
```

- `@req`, `@implements`, `@satisfies` → implementation link
- `@verifies`, `@tests` → test link

Put tags where a reviewer will find the behaviour: a function header, or the specific
block for larger functions. Do not scatter tags; one or two per requirement is enough.

## Things that cannot hold tags

Models, hardware, documents, PLC binaries: add rows to `.bcr/trace-links.csv`:

```csv
from,relation,to,note
models/protection/ov_trip.slx,implements,REQ-BMS-012,subsystem OV_Trip
rig/hil/ov_sweep.tst,verifies,REQ-BMS-012,
```

## Evidence rows

In phase `RESULTS.md` / `VERIFICATION.md`, a table row containing a defined ID and one
of `PASS`, `FAIL`, `BLOCKED`, `WAIVED` is read as evidence for that ID.

## Tool

```
node {{BCR_HOME}}/bin/bcr-tools.js trace build     # writes .bcr/TRACE.csv and TRACE-REPORT.md
node {{BCR_HOME}}/bin/bcr-tools.js trace check     # gaps; exit 1 on errors (use in CI)
node {{BCR_HOME}}/bin/bcr-tools.js trace impact <ID|path>
node {{BCR_HOME}}/bin/bcr-tools.js dvp export      # CSV for an external DVP / test plan
```

Gap classes: **error** (undefined ID referenced, broken parent link, FAIL evidence on a
safety item), **critical** (safety-related item without test evidence), **warning**
(hazard without goal, goal without requirement, software item without implementation,
requirement without verification).
