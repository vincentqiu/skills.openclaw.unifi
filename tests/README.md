# Tests

These tests are integration-focused and require access to real UniFi
controllers. Missing environment variables will skip the relevant tests.

## Scope control
Set `UNIFI_TEST_SCOPE` to limit test execution:
- `all` (default)
- `access`
- `network`
- `site_manager`

## Network tool env vars
- UNIFI_TEST_PRODUCT (optional: network|protect|site_manager, default network)
- UNIFI_TEST_MODE (optional: local|cloud|auto, default cloud)
- UNIFI_TEST_PATH (required for integration test)
- UNIFI_TEST_NETWORK_SITES_PATH (optional, enables network sites integration test)
- UNIFI_TEST_NETWORK_SITE_DEVICES_PATH_TEMPLATE (optional, enables site devices integration test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_SITE_DEVICE_DETAIL_PATH_TEMPLATE (optional, enables device detail integration test; use `{siteId}` and `{deviceId}` placeholders)
- UNIFI_TEST_NETWORK_SITE_DEVICE_STATS_PATH_TEMPLATE (optional, enables device stats integration test; use `{siteId}` and `{deviceId}` placeholders)
- UNIFI_TEST_NETWORK_PENDING_DEVICES_PATH (optional, enables pending devices integration test)
- UNIFI_TEST_NETWORK_SITE_CLIENTS_PATH_TEMPLATE (optional, enables site clients integration test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_SITE_CLIENT_DETAIL_PATH_TEMPLATE (optional, enables client detail integration test; use `{siteId}` and `{clientId}` placeholders)
- UNIFI_TEST_NETWORK_SITE_WIFI_BROADCAST_DETAIL_PATH_TEMPLATE (optional, enables wifi broadcast detail test; use `{siteId}` and `{wifiBroadcastId}` placeholders)
- UNIFI_TEST_NETWORK_SITE_WIFI_BROADCASTS_PATH_TEMPLATE (optional, enables wifi broadcasts list test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_SITE_NETWORKS_PATH_TEMPLATE (optional, enables site networks list test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_FIREWALL_ZONE_DETAIL_PATH_TEMPLATE (optional, enables firewall zone detail test; use `{siteId}` and `{firewallZoneId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_ZONE_ID (required for firewall zone detail test)
- UNIFI_TEST_NETWORK_MUTATION=1 (optional, enables mutation tests)
- UNIFI_TEST_NETWORK_FIREWALL_ZONE_UPDATE_PATH_TEMPLATE (optional, enables firewall zone update test; use `{siteId}` and `{firewallZoneId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_ZONE_UPDATE_BODY (optional JSON string body for firewall zone update test)
- UNIFI_TEST_NETWORK_FIREWALL_ZONE_DELETE_PATH_TEMPLATE (optional, enables firewall zone delete test; use `{siteId}` and `{firewallZoneId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_DETAIL_PATH_TEMPLATE (optional, enables firewall policy detail test; use `{siteId}` and `{firewallPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_ID (required for firewall policy detail test)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_CREATE_PATH_TEMPLATE (optional, enables firewall policy create test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_CREATE_BODY (optional JSON string body for firewall policy create test)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_UPDATE_PATH_TEMPLATE (optional, enables firewall policy update test; use `{siteId}` and `{firewallPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_UPDATE_BODY (optional JSON string body for firewall policy update test)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_DELETE_PATH_TEMPLATE (optional, enables firewall policy delete test; use `{siteId}` and `{firewallPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_PATCH_PATH_TEMPLATE (optional, enables firewall policy patch test; use `{siteId}` and `{firewallPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_PATCH_BODY (optional JSON string body for firewall policy patch test)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_PATH_TEMPLATE (optional, enables firewall policy ordering test; use `{siteId}`, `{sourceFirewallZoneId}`, `{destinationFirewallZoneId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_SOURCE_ZONE_ID (required for firewall policy ordering test)
- UNIFI_TEST_NETWORK_FIREWALL_DEST_ZONE_ID (required for firewall policy ordering test)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_UPDATE_PATH_TEMPLATE (optional, enables firewall policy ordering update test; use `{siteId}`, `{sourceFirewallZoneId}`, `{destinationFirewallZoneId}` placeholders)
- UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_UPDATE_BODY (optional JSON string body for firewall policy ordering update test)
- UNIFI_TEST_NETWORK_FIREWALL_ZONES_PATH_TEMPLATE (optional, enables firewall zones list for auto zoneId selection; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_FIREWALL_POLICIES_PATH_TEMPLATE (optional, enables firewall policies list for auto policyId selection; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_ACL_RULE_DETAIL_PATH_TEMPLATE (optional, enables ACL rule detail test; use `{siteId}` and `{aclRuleId}` placeholders)
- UNIFI_TEST_NETWORK_ACL_RULE_ID (required for ACL rule detail test)
- UNIFI_TEST_NETWORK_ACL_RULE_UPDATE_PATH_TEMPLATE (optional, enables ACL rule update test; use `{siteId}` and `{aclRuleId}` placeholders)
- UNIFI_TEST_NETWORK_ACL_RULE_UPDATE_BODY (optional JSON string body for ACL rule update test)
- UNIFI_TEST_NETWORK_ACL_RULE_DELETE_PATH_TEMPLATE (optional, enables ACL rule delete test; use `{siteId}` and `{aclRuleId}` placeholders)
- UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_PATH_TEMPLATE (optional, enables ACL rule ordering test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_UPDATE_PATH_TEMPLATE (optional, enables ACL rule ordering update test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_UPDATE_BODY (optional JSON string body for ACL rule ordering update test)
- UNIFI_TEST_NETWORK_ACL_RULES_PATH_TEMPLATE (optional, enables ACL rules list test / auto aclRuleId; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_ACL_RULE_CREATE_PATH_TEMPLATE (optional, enables ACL rule create test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_ACL_RULE_CREATE_BODY (optional JSON string body for ACL rule create test)
- UNIFI_TEST_NETWORK_DNS_POLICY_UPDATE_PATH_TEMPLATE (optional, enables DNS policy update test; use `{siteId}` and `{dnsPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_DNS_POLICY_UPDATE_BODY (optional JSON string body for DNS policy update test)
- UNIFI_TEST_NETWORK_DNS_POLICY_ID (required for DNS policy update test)
- UNIFI_TEST_NETWORK_DNS_POLICY_DELETE_PATH_TEMPLATE (optional, enables DNS policy delete test; use `{siteId}` and `{dnsPolicyId}` placeholders)
- UNIFI_TEST_NETWORK_DNS_POLICIES_PATH_TEMPLATE (optional, enables DNS policies list test / auto dnsPolicyId; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_DNS_POLICY_CREATE_PATH_TEMPLATE (optional, enables DNS policy create test; use `{siteId}` placeholder)
- UNIFI_TEST_NETWORK_DNS_POLICY_CREATE_BODY (optional JSON string body for DNS policy create test)
- UNIFI_TEST_NETWORK_NETWORK_UPDATE_PATH_TEMPLATE (optional, enables network update test; use `{siteId}` and `{networkId}` placeholders)
- UNIFI_TEST_NETWORK_NETWORK_UPDATE_BODY (optional JSON string body for network update test)
- UNIFI_TEST_NETWORK_ID (required for network update test)
- UNIFI_LOCAL_API_KEY (required for local mode)
- UNIFI_TEST_PROTECT_CAMERAS_PATH (optional, enables protect cameras integration test)
- UNIFI_TEST_PROTECT_CAMERA_DETAIL_PATH_TEMPLATE (optional, enables protect camera detail test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_CAMERA_RTSP_PATH_TEMPLATE (optional, enables protect camera rtsp test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_LIVEVIEWS_PATH (optional, enables protect liveviews integration test)
- UNIFI_TEST_PROTECT_LIVEVIEW_DETAIL_PATH_TEMPLATE (optional, enables protect liveview detail test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_VIEWERS_PATH (optional, enables protect viewers integration test)
- UNIFI_TEST_PROTECT_VIEWER_DETAIL_PATH_TEMPLATE (optional, enables protect viewer detail test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_MUTATION=1 (optional, enables protect mutation tests)
- UNIFI_TEST_PROTECT_VIEWER_UPDATE_PATH_TEMPLATE (optional, enables protect viewer update test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_VIEWER_UPDATE_BODY (optional JSON string body for protect viewer update test)
- UNIFI_TEST_PROTECT_LIVEVIEW_UPDATE_PATH_TEMPLATE (optional, enables protect liveview update test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_LIVEVIEW_UPDATE_BODY (optional JSON string body for protect liveview update test)
- UNIFI_TEST_PROTECT_CAMERA_UPDATE_PATH_TEMPLATE (optional, enables protect camera update test; use `{id}` placeholder)
- UNIFI_TEST_PROTECT_CAMERA_UPDATE_BODY (optional JSON string body for protect camera update test)
- UNIFI_LOCAL_BASE_URL (required for local mode)
- UNIFI_CLOUD_API_KEY (required for cloud or site_manager)
- UNIFI_CLOUD_BASE_URL (optional, default https://api.ui.com)

## Site Manager tool env vars
- UNIFI_CLOUD_API_KEY
- UNIFI_CLOUD_BASE_URL (optional, default https://api.ui.com)
- UNIFI_SITE_MANAGER_ISP_TYPE (optional, required to enable isp metrics tests)
- UNIFI_SITE_MANAGER_ISP_QUERY_BODY (optional JSON string for isp metrics query)
- UNIFI_SITE_MANAGER_SLOW=1 (optional, enables slower hosts/devices tests)

If `UNIFI_CLOUD_API_KEY` is not set, the tests will try to read
`~/.config/unifi/config.json` and use `unifi.cloud.apikey`.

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

## Example (cloud connector)
```bash
export UNIFI_TEST_SCOPE=all
export UNIFI_TEST_PRODUCT=network
export UNIFI_TEST_MODE=cloud
export UNIFI_TEST_PATH=/v1/connector/consoles/<console-id>/proxy/network/integration/v1/info
export UNIFI_CLOUD_API_KEY=<cloud-api-key>
bun test
```

## Example (local)
```bash
export UNIFI_TEST_SCOPE=all
export UNIFI_TEST_PRODUCT=network
export UNIFI_TEST_MODE=local
export UNIFI_TEST_PATH=/proxy/network/integration/v1/info
export UNIFI_LOCAL_API_KEY=<local-api-key>
export UNIFI_LOCAL_BASE_URL=https://192.168.0.1
bun test
```
