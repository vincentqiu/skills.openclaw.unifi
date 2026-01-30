---
name: unifi-skill
description: UniFi Network/Access tool usage and integration guidance. Use when wiring or calling UniFi tools to list/block clients or call UniFi Access developer APIs, and when validating behavior with tests.
---

# UniFi Skill

## Use the tools

### UniFi Network (`unifiTool`)
- Call for: list clients, block, unblock.
- Input:
  - `action`: `list_clients` | `block_client` | `unblock_client`
  - `mac`: required for block/unblock
- Output: JSON string. For `list_clients`, expect an array of mapped clients.

### UniFi Access (`unifiAccessTool`)
- Call for: Access API requests by category.
- Input:
  - `action`: `user` | `visitor` | `access_policy` | `credential` | `space` | `device` | `system_log` | `unifi_identity` | `notification` | `api_server`
  - `method`: `GET` | `POST` | `PUT` | `DELETE`
  - `path`: relative path under `/api/v1/developer/` (full URLs are rejected)
  - `query`: string or object (arrays supported)
  - `body`: JSON payload
- Output: JSON string of the Access API response.

## Environment variables
- Network: `UNIFI_IP`, `UNIFI_USER`, `UNIFI_PASSWORD` (optional: `UNIFI_PORT`)
- Access: `UNIFI_ACCESS_HOST`, `UNIFI_ACCESS_TOKEN` (optional: `UNIFI_ACCESS_PORT`)

## Integration notes
- Prefer minimal payloads that match the UniFi Access API docs.
- Use `tests/unifi-access-tool.test.ts` for integration tests and `tests/*.unit.test.ts` for unit coverage.
- Use `bun run test:pretty` for a pass/fail/skip summary.
