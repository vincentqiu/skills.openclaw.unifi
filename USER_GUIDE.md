# UniFi Skill User Guide

This repository provides UniFi tools for UniFi Network and UniFi Access.
Follow the steps below to configure and run the tools in your own environment.

## Prerequisites
- Bun installed (for tests).
- Access to a UniFi Network Controller and/or UniFi Access Controller.
- A **local admin** account for UniFi Network (recommended).
- An **API token** for UniFi Access.

## Environment variables
Copy `.env.example` to `.env` (do not commit it) and set the values:

```
cp .env.example .env
```

Then fill in:

```
UNIFI_IP=192.168.1.1
UNIFI_PORT=443
UNIFI_USER=local-admin
UNIFI_PASSWORD=your-password

UNIFI_ACCESS_HOST=192.168.1.2
UNIFI_ACCESS_PORT=12445
UNIFI_ACCESS_TOKEN=your-access-token
```

Optional test controls:

```
UNIFI_TEST_SCOPE=all
UNIFI_TEST_MAC=aa:bb:cc:dd:ee:ff
UNIFI_ACCESS_TEST_DOOR_ID=your-door-id
UNIFI_ACCESS_MUTATION=1
UNIFI_ACCESS_TEST_VERBOSE=1
```

Notes:
- `UNIFI_TEST_SCOPE`: `all` (default), `access`, or `network`.
- `UNIFI_ACCESS_MUTATION`: `1` runs create/update tests; `0` disables them.
- `UNIFI_ACCESS_TEST_VERBOSE`: `1` logs request context on failures.

## Running tests
Run all tests:

```
bun test
```

Pretty output (lists pass/fail/skip):

```
bun run test:pretty
```

## Using the tools in another project
If you want to use these tools inside another app (for example, `clawdbot`):
1. Copy `unifi-tool.ts` and/or `unifi-access-tool.ts` into your tool directory.
2. Import and register the tool in your agent/tool list.
3. Ensure the environment variables above are available at runtime.

## Clawdbot integration (copy mode)
These steps assume you are copying files into an existing clawdbot repo.

1. Copy files:
```
cp /path/to/unifi-skill/unifi-tool.ts /path/to/clawdbot/src/tools/
cp /path/to/unifi-skill/unifi-access-tool.ts /path/to/clawdbot/src/tools/
```

2. Register tools in clawdbot (example):
```
import { unifiTool } from "./tools/unifi-tool";
import { unifiAccessTool } from "./tools/unifi-access-tool";

const tools = [
  unifiTool,
  unifiAccessTool,
];
```

3. Provide environment variables to clawdbot:
```
cp /path/to/unifi-skill/.env.example /path/to/clawdbot/.env
```
Fill in the values, then start clawdbot normally.

Notes:
- File locations may differ; check your clawdbot repo layout.
- If clawdbot expects a different tool interface, adapt the export wrapper.

## Safety tips
- Use a **local admin** account, not SSO.
- Avoid granting more permissions than necessary.
- Do not commit real tokens or passwords.
