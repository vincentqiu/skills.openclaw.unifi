---
name: unifi
description: Control UniFi Access (doors, users, credentials, devices) and UniFi Network (clients, block/unblock). Use when managing door access, listing network clients, or interacting with UniFi APIs. Configure via ~/.config/unifi/config.json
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
    "host": "192.168.1.1",
    "port": 443,
    "username": "admin",
    "password": "your-password"
  }
}
```

| Section | Purpose |
|---------|---------|
| `access` | UniFi Access API (door access control) |
| `unifi` | UniFi Network + Protect (network clients, cameras) |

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

### Network API (Clients)

```bash
# List online clients
npx tsx cli.ts network list

# Block a client by MAC
npx tsx cli.ts network block aa:bb:cc:dd:ee:ff

# Unblock a client
npx tsx cli.ts network unblock aa:bb:cc:dd:ee:ff
```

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
