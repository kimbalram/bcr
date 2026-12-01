# Build targets

One section per build target. The `id` must match `config.json → targets[].id`.

## Target: <id>

| Item | Value |
|---|---|
| Subsystem / controller node | |
| Processor / platform | <MCU, DSP, MPU, FPGA, PLC, industrial PC> |
| OS / runtime | <bare metal, RTOS name+version, Linux distro, PLC runtime> |
| Language(s) | |
| Compiler / toolchain + version | |
| Build system / command | |
| Source directories | |
| Test directories | |
| Generated code directories | |
| Coding standard | <MISRA C:2012 / 2023, MISRA C++:2023, CERT, BARR-C, PLCopen, company> |
| Static analysis tool | |
| Unit test framework | |
| Coverage tool and target | |
| Debug / flash tools | |
| Models (if any) and tools | |

### Budgets

| Budget | Limit | Current | How measured |
|---|---|---|---|
| Flash / ROM | | | |
| RAM | | | |
| Stack per task | | | |
| CPU load | | | |
| Task / ISR periods and WCET | | | |
| NV memory / write endurance | | | |

### Tasks and interrupts

| Task / ISR | Period / trigger | Priority | WCET budget | Functions |
|---|---|---|---|---|

### Hardware notes

<Peripherals used, pin/channel mapping documents, errata that matter, safety-related
hardware features (MPU, ECC, lockstep, watchdog type).>
