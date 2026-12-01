# Workflow: verify a phase

Decides honestly whether phase `N` is done, and prepares what is missing.

1. Resolve phase `N` and directory.
2. Run all automated gates:
   `node {{BCR_HOME}}/bin/bcr-tools.js gates run --phase N`
   Show the summary table. Failures are reported, not hidden.
3. Build trace: `bcr-tools trace build`, then `bcr-tools trace check --phase N`.
4. Spawn `bcr-verifier` with the phase directory. Optionally (depth `rigorous`, or any
   safety-related plan in the phase) spawn `bcr-code-reviewer` **in parallel** on the
   phase's diff (`phase_start_commit..HEAD` from STATE).
5. Read the verdict from `VERIFICATION.md` (and review findings).
6. Act on the verdict:
   - **NOT VERIFIED**: list blocking findings. Offer to create fix plans: spawn
     `bcr-planner` with the VERIFICATION.md path in "gap closure" mode, writing plans
     numbered after the existing ones; then `/bcr-execute-phase N` runs only the new plans.
   - **Test gaps** (IDs without tests): offer `bcr-test-engineer` to write the missing
     automated tests, then re-run this workflow.
   - **PENDING MANUAL GATES**: offer `/bcr-hil-prep N` to produce procedures; results
     come back through `/bcr-record-results N`.
   - **VERIFIED / VERIFIED WITH WAIVERS**: 🛑 if the phase is safety-related, ask the
     safety owner to confirm acceptance and record it in `VERIFICATION.md`.
7. Update requirement statuses in `REQUIREMENTS.md` to `verified` only for IDs with
   PASS evidence in this phase (⏸ confirm in guided mode).
8. Export the DVP view: `bcr-tools dvp export`.
9. `state set phase_status=<verified|verification-failed|pending-manual> next_action=<…>`
   (next phase's discuss command when verified). State log; commit
   `docs(bcr): phase N verification`.
