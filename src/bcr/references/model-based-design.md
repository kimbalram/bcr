# Model-based design (optional)

Use this only if `TARGETS.md` or `config.json → paths.models` says the project uses
models. Many BESS teams do not, and BCR works the same without them.

## Typical flow

1. **Plant model** of the part of the system the algorithm interacts with (storage
   elements, thermal, converter, grid). Fidelity matched to the question being asked.
2. **Algorithm model** (controller) with clear inputs, outputs, sample times and data
   types matching the target.
3. **MIL**: algorithm model against the plant model; requirement-based test cases;
   fault injection.
4. **Code generation** or hand coding from the model specification.
5. **SIL / back-to-back**: compiled code against the same test vectors; outputs compared
   with tolerances defined up front.
6. **PIL**: code on the target processor for numerics and execution time.
7. **HIL**: real controller hardware against a real-time plant simulation.

## Rules for BCR agents

- The model is a design artifact with IDs: link it with `.bcr/trace-links.csv` rows or
  the tool's own requirement links exported to that CSV.
- Generated code is never hand-edited. Change the model or the generator configuration.
- Interfaces of the model (signal names, units, scaling, data types) must match the ICD;
  add a check that compares them where possible.
- Test vectors are shared between MIL, SIL and HIL where practical, so results are
  comparable across levels.
- Record tool versions, solver settings and model versions in the evidence.
- Agents can run models only through tools the project has made available (a local MCP
  server for the simulation tool, or a command-line runner configured as a gate). If no
  runner is available, agents prepare the test cases and a human runs them.

## Tool-agnostic

Simulink/Simscape, PLECS, PSIM, Modelica/Dymola/OpenModelica, PSCAD/EMTP for EMT,
PSS/E/PowerFactory for RMS, Python/Julia models, vendor HIL tool chains — BCR does not
prefer any. The project records its choices in `TARGETS.md`.
