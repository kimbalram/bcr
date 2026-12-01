# Orchestration rules (for the main session)

The main session running a BCR workflow is the **orchestrator**. It keeps its own
context small so it stays sharp across a long phase.

1. **Pass paths, not contents.** When spawning a subagent, give it the file paths it
   needs and the exact output path. Do not paste large files into the prompt.
2. **One job per subagent.** Research, plan, check, execute one plan, verify, review.
3. **Fresh context per plan.** Each plan is executed by a new `bcr-executor`.
4. **Parallel where independent.** Spawn agents for independent plans in the same
   message (same wave). Plans that touch the same files or depend on each other go in
   later waves.
5. **Short returns.** Agents write their full output to files and return ≤ 15 lines:
   status, files written, open issues.
6. **Gate on files, not on claims.** After an agent returns, check the files it was
   supposed to write exist and have the expected sections before moving on.
7. **Update STATE.md** after every meaningful step:
   `node {{BCR_HOME}}/bin/bcr-tools.js state set key=value …`
8. **Respect the interaction mode** in `config.json → workflow.interaction`:
   - `guided`: pause for the user at each checkpoint marked ⏸ in the workflow;
   - `autonomous`: continue through ⏸ checkpoints, record the decision, but **always**
     stop at checkpoints marked 🛑 (safety sign-off, irreversible actions).
9. **Spawning syntax.** Use Claude Code's subagent tool (named `Task` or `Agent`
   depending on version) with `subagent_type` set to the agent name, e.g. `bcr-planner`.
   If subagents are unavailable, do the work inline but still write to the same files.
10. **Tool calls for deterministic work.** Use `bcr-tools.js` for IDs, phase
    directories, trace, gates and state rather than doing those by hand.
