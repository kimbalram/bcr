# Workflow: map an existing codebase

Produces `.bcr/codebase/` so planning starts from what the code really does.

1. If `.bcr/` does not exist, run `node {{BCR_HOME}}/bin/bcr-tools.js init` (it only
   creates missing files).
2. Determine scope: whole repo, or directories/targets given in the arguments. Note
   large vendor/third-party/generated directories to skip.
3. Copy `{{BCR_HOME}}/templates/codebase/CODEBASE.md` to `.bcr/codebase/CODEBASE.md`.
4. Spawn `bcr-codebase-mapper` agents **in parallel**, one per focus:
   `structure`, `architecture`, `interfaces`, `safety-functions`, `conventions`,
   `testing`, `concerns`. Each writes `.bcr/codebase/<FOCUS>.md` (upper-case file names
   as listed in CODEBASE.md). For very large repos, split by target as well.
5. When all return, check each file exists and is non-trivial. Fill the summary in
   `CODEBASE.md` (≤ 10 lines).
6. **Safety issues first**: if any mapper reported a potential safety issue, show those
   to the user before anything else.
7. Offer next steps:
   - seed `GLOSSARY.md` from the terms the code uses,
   - seed `icd/` from `INTERFACES.md` via `/bcr-icd`,
   - seed `SAFETY.md §6` limit-parameter table from `SAFETY-FUNCTIONS.md` (values marked
     "as found in code, to be confirmed"),
   - propose `safety.protected_paths` from the locations of protection logic.
8. `node {{BCR_HOME}}/bin/bcr-tools.js state log "/bcr-map-codebase" "mapped"`; commit
   `.bcr/codebase/` if git is enabled.
