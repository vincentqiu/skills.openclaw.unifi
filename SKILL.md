---
name: unifi
description: Control UniFi Access (doors, users, credentials, devices) and UniFi Network/Site Manager APIs (local/cloud). Use when managing door access or interacting with UniFi APIs. Configure via ~/.config/unifi/config.json
metadata: {"clawdbot":{"emoji":"📡","os":["darwin","linux"],"requires":{"bins":["npx"]}}}
---

# UniFi Skill

CLI for UniFi Access and Network APIs.

## Setup

1. Install dependencies:
```bash
cd <skill-directory>
npm install
```

2. Create config file at `~/.config/unifi/config.json`:
```bash
mkdir -p ~/.config/unifi
cp config.example.json ~/.config/unifi/config.json
# Edit with your credentials
```

Config structure:
```json
{
  "access": {
    "host": "192.168.1.1",
    "port": 12445,
    "token": "your-access-api-token"
  },
  "unifi": {
    "mode": "auto",
    "local": {
      "host": "192.168.1.1",
      "port": 443,
      "apikey": "your-local-api-key",
      "application_info_path": "https://192.168.0.1/proxy/network/integration/v1/info",
      "protect_application_info_path": "https://192.168.0.1/proxy/protect/integration/v1/meta/info"
    },
    "cloud": {
      "apikey": "your-cloud-api-key",
      "base_url": "https://api.ui.com",
      "application_info_path": "https://api.ui.com/v1/connector/consoles/{consoleId}/proxy/network/integration/v1/info",
      "protect_application_info_path": "https://api.ui.com/v1/connector/consoles/{consoleId}/proxy/protect/integration/v1/meta/info",
      "console_id": "your-console-id"
    }
  }
}
```

| Section | Purpose |
|---------|---------|
| `access` | UniFi Access API (door access control) |
| `unifi` | UniFi Network + Site Manager (API key auth, local/cloud/auto) |

3. Verify config:
```bash
npx tsx cli.ts config
```

## Get UniFi Access Token

1. Open UniFi Access web UI
2. Go to **Settings** → **Developer API**
3. Enable API and copy the token

## Usage

### Check Config Status
```bash
npx tsx cli.ts config
```

### Access API (Doors, Users, Credentials)

```bash
# List all doors
npx tsx cli.ts access space GET /api/v1/developer/doors

# List all devices  
npx tsx cli.ts access device GET /api/v1/developer/devices

# List all users
npx tsx cli.ts access user GET /api/v1/developer/users

# Get access policies
npx tsx cli.ts access access_policy GET /api/v1/developer/access_policies

# Get credentials (NFC cards, PINs)
npx tsx cli.ts access credential GET /api/v1/developer/credentials

# Fetch system logs
npx tsx cli.ts access logs --query "topic=door.unlock"

# Emergency status (all doors)
npx tsx cli.ts access emergency get
npx tsx cli.ts access emergency keep_unlock
npx tsx cli.ts access emergency custom --seconds 3600
npx tsx cli.ts access emergency custom --until 2025-01-01T00:00:00Z

# Download visitor QR code (default: ./downloads/qr_<id>.png)
npx tsx cli.ts access credential qr-download <qr-id> --out visitor_qr_code.png

# Import third-party NFC cards (CSV: nfc_id,alias)
npx tsx cli.ts access credential nfc-import /path/to/nfcs.csv

# Access policy / holiday / schedule
npx tsx cli.ts access policy list
npx tsx cli.ts access policy create --body '{"name":"Policy","resource":[{"type":"door_group","id":"..."}]}' --schedule-name "Always Access"
npx tsx cli.ts access policy update <id> --body '{"name":"Policy Updated"}'
npx tsx cli.ts access policy delete <id>

npx tsx cli.ts access policy schedule list
npx tsx cli.ts access policy schedule create --body '{"name":"schedule-1","week_schedule":{"monday":[{"start_time":"10:00:00","end_time":"17:00:59"}]}}' --holiday-group-name "No Holidays"
npx tsx cli.ts access policy schedule update <id> --body '{"holiday_group_id":"..."}'
npx tsx cli.ts access policy schedule delete <id>

npx tsx cli.ts access policy holiday list
npx tsx cli.ts access policy holiday create --body '{"name":"Holiday Group","holidays":[{"name":"Holiday","start_time":"2023-08-25T00:00:00Z","end_time":"2023-08-26T00:00:00Z"}]}'
npx tsx cli.ts access policy holiday update <id> --body '{...}'
npx tsx cli.ts access policy holiday delete <id>

# UniFi Identity
npx tsx cli.ts access identity invite --body '{"emails":["a@example.com"]}'
npx tsx cli.ts access identity resources --query "resource_type=wifi"
npx tsx cli.ts access identity assign-user <user-id> --body '{"resource_ids":["..."]}'
npx tsx cli.ts access identity list-user <user-id>
npx tsx cli.ts access identity assign-group <group-id> --body '{"resource_ids":["..."]}'
npx tsx cli.ts access identity list-group <group-id>
```

### Network API (Cloud/Local)

```bash
# Call Network API (auto: local -> cloud)
npx tsx cli.ts network api GET /proxy/network/integration/v1/info

# Force local
npx tsx cli.ts network api GET /proxy/network/integration/v1/info --mode local

# Force cloud
npx tsx cli.ts network api GET /v1/connector/consoles/{id}/network/integration/v1/info --mode cloud
```

### Protect API (Cloud/Local)

```bash
# Call Protect API (auto: local -> cloud)
npx tsx cli.ts protect api GET /proxy/protect/integration/v1/meta/info

# Force local
npx tsx cli.ts protect api GET /proxy/protect/integration/v1/meta/info --mode local

# Force cloud
npx tsx cli.ts protect api GET /v1/connector/consoles/{id}/protect/integration/v1/meta/info --mode cloud
```

### Site Manager API (Cloud only)

```bash
# Call Site Manager API (cloud only)
npx tsx cli.ts site-manager api GET /path/to/site-manager/endpoint
```

Common Site Manager endpoints (cloud only):
- List hosts: `GET /v1/hosts`
- Get host by id: `GET /v1/hosts/{hostId}`
- List sites: `GET /v1/sites`
- List devices: `GET /v1/devices`
- Get ISP metrics: `GET /v1/isp-metrics/{type}`
- Query ISP metrics: `POST /v1/isp-metrics/{type}/query`
- SD-WAN: `GET /v1/sdwan/...`

### Cloud Connector (Network/Protect via Site Manager)

Use the connector to proxy requests through `api.ui.com` to a console:
- Endpoint: `GET /v1/connector/consoles/{id}/*path`
- Proxied to: `http://127.0.0.1/proxy/{path}` on the console
- Requirements: console firmware >= 5.0.3
- API key scope: non-org keys are limited to the owner's consoles; org keys can access any console in the org

Examples:
- Network sites: `GET /v1/connector/consoles/{id}/proxy/network/integration/v1/sites`
- Protect app info: `GET /v1/connector/consoles/{id}/proxy/protect/integration/v1/meta/info`

Connector shortcut:
- `unifi connector <console-id> <network|protect> <method> <path>`
- `unifi connector <network|protect> <method> <path> --console-id <id>`
  - If `<path>` does not start with `/proxy/`, the CLI will prepend `/proxy/<product>`

## Access API Actions

| Action | Endpoints |
|--------|-----------|
| `user` | `/api/v1/developer/users`, `/api/v1/developer/user_groups` |
| `visitor` | `/api/v1/developer/visitors` |
| `access_policy` | `/api/v1/developer/access_policies` |
| `credential` | `/api/v1/developer/credentials` |
| `space` | `/api/v1/developer/doors`, `/api/v1/developer/door_groups` |
| `device` | `/api/v1/developer/devices` |
| `notification` | `/api/v1/developer/webhooks` |

## Advanced Usage

Query with parameters:
```bash
npx tsx cli.ts access system_log GET /api/v1/developer/system/logs --query "topic=door.unlock"
```

POST with body:
```bash
npx tsx cli.ts access user POST /api/v1/developer/users --body '{"first_name":"John","last_name":"Doe"}'
```

## Notes

- Config file location: `~/.config/unifi/config.json`
- Environment variables override config file values
- All Access API paths must start with `/api/v1/developer/`
- Supported methods: GET, POST, PUT, DELETE
- `unifi.mode=auto` uses `application_info_path` to probe local before falling back to cloud
- `application_info_path` may be a full URL; only its path/query are used for the probe
- UniFi env vars: `UNIFI_MODE`, `UNIFI_LOCAL_API_KEY`, `UNIFI_LOCAL_BASE_URL` (or `UNIFI_LOCAL_HOST`/`UNIFI_LOCAL_PORT`), `UNIFI_CLOUD_API_KEY`, `UNIFI_CLOUD_BASE_URL` (optional, default https://api.ui.com), `UNIFI_CLOUD_CONSOLE_ID`, `UNIFI_LOCAL_APP_INFO_PATH`, `UNIFI_LOCAL_PROTECT_APP_INFO_PATH`, `UNIFI_CLOUD_APP_INFO_PATH`, `UNIFI_CLOUD_PROTECT_APP_INFO_PATH`
- Set `UNIFI_LOCAL_INSECURE_TLS=1` if your local controller uses a self-signed cert
