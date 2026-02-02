# Status

## Current state
- Repository: `unifi-skill` (local).
- Branch: `dev`.
- Tests: site manager, network, protect integration passing (latest run).

## CLI additions
- `access emergency` shortcuts with `--seconds/--ended-time/--until`.
- `access logs` and `access logs export`.
- `access credential qr-download` (binary download to file).
- `access credential nfc-import` (CSV upload with validation).
- `access identity` shortcuts (invite/resources/assign/list for users & groups).
- `access policy` shortcuts (policy, schedule, holiday) with `schedule_id`, `holiday_group_id`, `resource` support.
- `network api` (local/cloud/auto via API key, passthrough).
- `protect api` (local/cloud/auto via API key, passthrough).
- `site-manager api` (cloud only).
- `connector` (cloud connector shortcut to network/protect).

## Skill docs
- `SKILL.md` updated with usage examples for new CLI commands.

## Tests
- Unit: `unifi-tool.unit.test.ts`, `unifi-access-tool.unit.test.ts`, `cli.unit.test.ts`
- Integration: `unifi-tool.test.ts`, `unifi-access-tool.test.ts`

## Known considerations
- TLS handling in `unifi-access-tool.ts` still uses process-level `NODE_TLS_REJECT_UNAUTHORIZED=0` (reviewed; no change).
- CLI query parsing keeps last value for duplicated keys (known behavior).
- `connector` is cloud-only and requires a console id; can be provided via `UNIFI_CLOUD_CONSOLE_ID` or `--console-id`.

## Review notes
- See `docs/REVIEW.md` for findings and assumptions.
