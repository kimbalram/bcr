# Workflow: debug

1. If arguments name an existing `.bcr/debug/<slug>.md`, resume it. Otherwise create one
   from `{{BCR_HOME}}/templates/phase/DEBUG.md` with a short slug.
2. Collect symptom details from the user (what, where, when, how often, versions,
   logs/traces/fault codes). Ask for data files if useful; analyse them with scripts.
3. Spawn `bcr-debugger` with the debug file path and data paths. For long investigations,
   re-spawn it with the same debug file after each round so context stays fresh.
4. When it asks for a rig experiment, give the user the exact instructions and wait for
   results; append them to the debug file and re-spawn.
5. When fixed: confirm the failing-then-passing test exists and gates ran. If the root
   cause reveals a wrong requirement, limit or interface, start `/bcr-change-impact`.
6. State log; commit the debug file with the fix (or separately if no fix yet).
