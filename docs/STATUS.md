# Status

## Current state
- Repository: `unifi-skill` (local).
- Branch: `dev`.
- Tests: all passing (latest run reported by user).

## CLI additions
- `access emergency` shortcuts with `--seconds/--ended-time/--until`.
- `access logs` and `access logs export`.
- `access credential qr-download` (binary download to file).
- `access credential nfc-import` (CSV upload with validation).
- `access identity` shortcuts (invite/resources/assign/list for users & groups).
- `access policy` shortcuts (policy, schedule, holiday) with `schedule_id`, `holiday_group_id`, `resource` support.

## Skill docs
- `SKILL.md` updated with usage examples for new CLI commands.

## Tests
- Unit: `unifi-tool.unit.test.ts`, `unifi-access-tool.unit.test.ts`, `cli.unit.test.ts`
- Integration: `unifi-tool.test.ts`, `unifi-access-tool.test.ts`

## Known considerations
- TLS handling in `unifi-access-tool.ts` still uses process-level `NODE_TLS_REJECT_UNAUTHORIZED=0` (reviewed; no change).
- CLI query parsing keeps last value for duplicated keys (known behavior).

## Review notes
- See `docs/REVIEW.md` for findings and assumptions.
