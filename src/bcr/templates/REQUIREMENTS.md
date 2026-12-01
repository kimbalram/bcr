# Requirements

Use terms from `GLOSSARY.md`. One heading per requirement. IDs never change or get
reused; retired requirements stay with `Status: retired`.

Fields:
- **Statement** — one testable "shall" statement.
- **Type** — functional | performance | interface | diagnostic | safety | security |
  non-functional | constraint
- **Derived from** — parent IDs (SG/SR/REQ/customer document reference)
- **Safety** — yes/no; integrity per scheme if yes
- **Allocation** — SW (target ids) | HW | SW+HW | process | n/a
- **Verification** — method(s) I/A/D/T and gate(s)
- **Phase** — roadmap phase delivering it
- **Status** — proposed | approved | implemented | verified | retired

## <Group, e.g. by subsystem or feature>

### REQ-<SCOPE>-001 — <title>
- Statement: The <node> shall …
- Type: functional
- Derived from: <ID or document>
- Safety: no
- Allocation: SW (target: <id>)
- Verification: T @ unit
- Phase: <n>
- Status: proposed
- Rationale: <why>
- Notes: <optional>
