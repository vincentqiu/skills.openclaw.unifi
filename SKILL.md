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
