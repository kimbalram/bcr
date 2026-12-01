# Phase <N>: <name> — test procedures (<gate: hil / bench / system / site / grid>)

Prepared by `bcr-test-engineer` on <date>. To be executed by a human; record results in
`RESULTS.md` with `/bcr-record-results <N>`.

## Setup

- Software under test: <target → commit / build id>
- Parameter set: <id / CRC>
- Rig / environment: <name, configuration, model versions>
- Instruments and logging: <…>
- Safety precautions for the test itself: <energy levels, PPE, interlocks, emergency stop>

## Test cases

### TC-<n> — <title>
- Verifies: <IDs>
- Preconditions: <state of system and rig>
- Steps:
  1. <action> → expected: <observable result, with tolerance and timing>
  2. …
- Fault injection: <what, when, how>
- Pass criteria: <precise>
- Data to record: <signals, logs, screenshots>
- Estimated duration: <…>

## Coverage

| ID | Test cases |
|---|---|
