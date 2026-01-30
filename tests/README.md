# Tests

These tests are integration-focused and require access to real UniFi
controllers. Missing environment variables will skip the relevant tests.

## Scope control
Set `UNIFI_TEST_SCOPE` to limit test execution:
- `all` (default)
- `access`
- `network`

## Network tool env vars
- UNIFI_IP
- UNIFI_PORT (optional, default 443)
- UNIFI_USER
- UNIFI_PASSWORD
- UNIFI_TEST_MAC (optional, enables block/unblock test)

## Access tool env vars
- UNIFI_ACCESS_HOST
- UNIFI_ACCESS_PORT (optional, default 12445)
- UNIFI_ACCESS_TOKEN
- UNIFI_ACCESS_TEST_DOOR_ID (optional, enables unlock test)
- UNIFI_ACCESS_MUTATION=0 (optional, disables create/update/delete integration tests; default on)
- UNIFI_ACCESS_TEST_VERBOSE=0 (optional, disables request logging on integration failures; default on)
- UNIFI_ACCESS_TEST_ACCESS_POLICY_BODY (optional JSON string for access policy create)
- UNIFI_ACCESS_TEST_ACCESS_POLICY_UPDATE_BODY (optional JSON string for access policy update)

## Run
```bash
bun test
bun run test:pretty
```
