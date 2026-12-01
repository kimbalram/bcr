# Git conventions

Used when `config.json → git.enabled` is true.

- One atomic commit per completed task. Do not mix unrelated changes.
- Message format from `git.commit_format`, default:
  `{type}({scope}): {summary} [{ids}]`
  - `type`: feat, fix, test, refactor, docs, build, ci, perf, chore, safety
  - `scope`: target or component in project terms (e.g. `bms-main`, `ppc`, `icd-pcs`)
  - `ids`: requirement/safety/interface IDs the commit implements or verifies
- Use `safety` as the type for any change to protection logic, limit parameters,
  safe-state handling or interlocks, so they are easy to audit with `git log --grep`.
- Planning files under `.bcr/` are committed when `git.commit_planning_files` is true,
  with type `docs` and scope `bcr`.
- Never rewrite history that others may have pulled. Never force-push.
- Never commit secrets, keys, credentials or customer-confidential data dumps.
- Do not commit generated build outputs unless the project explicitly does so.
