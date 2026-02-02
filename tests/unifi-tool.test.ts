import { describe, expect, test } from "bun:test";
import { unifiTool } from "../unifi-tool";

function hasEnv(names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]));
}

describe("unifi-tool (integration)", () => {
  const scope = (process.env.UNIFI_TEST_SCOPE || "all").toLowerCase();
  const scopeAllows = scope === "all" || scope === "network" || scope === "site_manager";
  const product =
    (process.env.UNIFI_TEST_PRODUCT as "network" | "site_manager" | undefined) ||
    "network";
  const mode =
    (process.env.UNIFI_TEST_MODE as "local" | "cloud" | "auto" | undefined) ||
    "cloud";
  const path = process.env.UNIFI_TEST_PATH;
  const siteListPath = process.env.UNIFI_TEST_NETWORK_SITES_PATH;
  const siteDevicesTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_DEVICES_PATH_TEMPLATE;
  const siteDeviceDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_DEVICE_DETAIL_PATH_TEMPLATE;
  const siteDeviceStatsTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_DEVICE_STATS_PATH_TEMPLATE;
  const pendingDevicesPath = process.env.UNIFI_TEST_NETWORK_PENDING_DEVICES_PATH;
  const siteClientsTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_CLIENTS_PATH_TEMPLATE;
  const siteClientDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_CLIENT_DETAIL_PATH_TEMPLATE;
  const siteWifiBroadcastDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_WIFI_BROADCAST_DETAIL_PATH_TEMPLATE;
  const siteWifiBroadcastsTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_WIFI_BROADCASTS_PATH_TEMPLATE;
  const networkUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_NETWORK_UPDATE_PATH_TEMPLATE;
  const networkUpdateBody = process.env.UNIFI_TEST_NETWORK_NETWORK_UPDATE_BODY;
  const siteNetworksTemplate =
    process.env.UNIFI_TEST_NETWORK_SITE_NETWORKS_PATH_TEMPLATE;
  const firewallZoneDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_DETAIL_PATH_TEMPLATE;
  const firewallZoneUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_UPDATE_PATH_TEMPLATE;
  const firewallZoneUpdateBody =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_UPDATE_BODY;
  const firewallZoneDeleteTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_DELETE_PATH_TEMPLATE;
  const firewallZonesTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONES_PATH_TEMPLATE;
  const firewallPolicyDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_DETAIL_PATH_TEMPLATE;
  const firewallPolicyUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_UPDATE_PATH_TEMPLATE;
  const firewallPolicyUpdateBody =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_UPDATE_BODY;
  const firewallPolicyDeleteTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_DELETE_PATH_TEMPLATE;
  const firewallPolicyPatchTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_PATCH_PATH_TEMPLATE;
  const firewallPolicyPatchBody =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_PATCH_BODY;
  const firewallPolicyOrderingTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_PATH_TEMPLATE;
  const firewallPolicyOrderingUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_UPDATE_PATH_TEMPLATE;
  const firewallPolicyOrderingUpdateBody =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ORDERING_UPDATE_BODY;
  const firewallPoliciesTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICIES_PATH_TEMPLATE;
  const firewallPolicyCreateTemplate =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_CREATE_PATH_TEMPLATE;
  const firewallPolicyCreateBody =
    process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_CREATE_BODY;
  const aclRuleDetailTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_DETAIL_PATH_TEMPLATE;
  const aclRuleUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_UPDATE_PATH_TEMPLATE;
  const aclRuleUpdateBody =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_UPDATE_BODY;
  const aclRuleDeleteTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_DELETE_PATH_TEMPLATE;
  const aclRulesOrderingTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_PATH_TEMPLATE;
  const aclRulesOrderingUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_UPDATE_PATH_TEMPLATE;
  const aclRulesOrderingUpdateBody =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_ORDERING_UPDATE_BODY;
  const aclRulesTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULES_PATH_TEMPLATE;
  const aclRuleCreateTemplate =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_CREATE_PATH_TEMPLATE;
  const aclRuleCreateBody =
    process.env.UNIFI_TEST_NETWORK_ACL_RULE_CREATE_BODY;
  const dnsPolicyUpdateTemplate =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICY_UPDATE_PATH_TEMPLATE;
  const dnsPolicyUpdateBody =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICY_UPDATE_BODY;
  const dnsPolicyDeleteTemplate =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICY_DELETE_PATH_TEMPLATE;
  const dnsPoliciesTemplate =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICIES_PATH_TEMPLATE;
  const dnsPolicyCreateTemplate =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICY_CREATE_PATH_TEMPLATE;
  const dnsPolicyCreateBody =
    process.env.UNIFI_TEST_NETWORK_DNS_POLICY_CREATE_BODY;
  const protectCamerasPath = process.env.UNIFI_TEST_PROTECT_CAMERAS_PATH;
  const protectCameraDetailTemplate =
    process.env.UNIFI_TEST_PROTECT_CAMERA_DETAIL_PATH_TEMPLATE;
  const protectCameraRtspTemplate =
    process.env.UNIFI_TEST_PROTECT_CAMERA_RTSP_PATH_TEMPLATE;
  const protectCameraUpdateTemplate =
    process.env.UNIFI_TEST_PROTECT_CAMERA_UPDATE_PATH_TEMPLATE;
  const protectCameraUpdateBody =
    process.env.UNIFI_TEST_PROTECT_CAMERA_UPDATE_BODY;
  const protectLiveviewsPath = process.env.UNIFI_TEST_PROTECT_LIVEVIEWS_PATH;
  const protectLiveviewDetailTemplate =
    process.env.UNIFI_TEST_PROTECT_LIVEVIEW_DETAIL_PATH_TEMPLATE;
  const protectViewersPath = process.env.UNIFI_TEST_PROTECT_VIEWERS_PATH;
  const protectViewerDetailTemplate =
    process.env.UNIFI_TEST_PROTECT_VIEWER_DETAIL_PATH_TEMPLATE;
  const protectViewerUpdateTemplate =
    process.env.UNIFI_TEST_PROTECT_VIEWER_UPDATE_PATH_TEMPLATE;
  const protectViewerUpdateBody =
    process.env.UNIFI_TEST_PROTECT_VIEWER_UPDATE_BODY;
  const protectLiveviewUpdateTemplate =
    process.env.UNIFI_TEST_PROTECT_LIVEVIEW_UPDATE_PATH_TEMPLATE;
  const protectLiveviewUpdateBody =
    process.env.UNIFI_TEST_PROTECT_LIVEVIEW_UPDATE_BODY;

  const needsCloud = product === "site_manager" || mode === "cloud";
  const needsLocal = mode === "local";
  const envNeeded = [
    path ? "UNIFI_TEST_PATH" : "",
    needsCloud ? "UNIFI_CLOUD_API_KEY" : "",
    needsLocal ? "UNIFI_LOCAL_API_KEY" : "",
    needsLocal ? "UNIFI_LOCAL_BASE_URL" : "",
  ].filter(Boolean) as string[];

  const hasAll = scopeAllows && hasEnv(envNeeded);
  const testRun = hasAll ? test : test.skip;

  testRun("api request (integration)", async () => {
    const result = await unifiTool.run({
      product,
      method: "GET",
      path: path as string,
      mode,
    });
    expect(typeof result).toBe("string");
  }, 30000);

  const shouldRunSites =
    product === "network" && mode === "cloud" && Boolean(siteListPath);
  const testSites = shouldRunSites ? test : test.skip;
  testSites("list sites (integration)", async () => {
    const result = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const parsed = JSON.parse(result);
    expect(parsed).toBeTruthy();
  }, 30000);

  const shouldRunSiteDevices =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteDevicesTemplate);
  const testSiteDevices = shouldRunSiteDevices ? test : test.skip;
  testSiteDevices("list site devices (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteDevicesTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const devicesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const devicesPayload = JSON.parse(devicesResult);
    expect(devicesPayload).toBeTruthy();
  }, 30000);

  const shouldRunDeviceDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteDevicesTemplate) &&
    Boolean(siteDeviceDetailTemplate);
  const testDeviceDetail = shouldRunDeviceDetail ? test : test.skip;
  testDeviceDetail("get site device detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteDevicesTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const devicesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const devicesPayload = JSON.parse(devicesResult);
    const devices = Array.isArray(devicesPayload?.data)
      ? devicesPayload.data
      : Array.isArray(devicesPayload)
        ? devicesPayload
        : [];
    if (!devices.length || !devices[0]?.id) {
      return;
    }
    const detailPath = (siteDeviceDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{deviceId}", devices[0].id);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunDeviceStats =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteDevicesTemplate) &&
    Boolean(siteDeviceStatsTemplate);
  const testDeviceStats = shouldRunDeviceStats ? test : test.skip;
  testDeviceStats("get site device stats (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteDevicesTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const devicesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const devicesPayload = JSON.parse(devicesResult);
    const devices = Array.isArray(devicesPayload?.data)
      ? devicesPayload.data
      : Array.isArray(devicesPayload)
        ? devicesPayload
        : [];
    if (!devices.length || !devices[0]?.id) {
      return;
    }
    const statsPath = (siteDeviceStatsTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{deviceId}", devices[0].id);
    const statsResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: statsPath,
      mode: "cloud",
    });
    const statsPayload = JSON.parse(statsResult);
    expect(statsPayload).toBeTruthy();
  }, 30000);

  const shouldRunPending =
    product === "network" &&
    mode === "cloud" &&
    Boolean(pendingDevicesPath);
  const testPending = shouldRunPending ? test : test.skip;
  testPending("list pending devices (integration)", async () => {
    const result = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pendingDevicesPath as string,
      mode: "cloud",
    });
    const parsed = JSON.parse(result);
    expect(parsed).toBeTruthy();
  }, 30000);

  const shouldRunClients =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteClientsTemplate);
  const testClients = shouldRunClients ? test : test.skip;
  testClients("list site clients (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteClientsTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const clientsResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const clientsPayload = JSON.parse(clientsResult);
    expect(clientsPayload).toBeTruthy();
  }, 30000);

  const shouldRunClientDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteClientsTemplate) &&
    Boolean(siteClientDetailTemplate);
  const testClientDetail = shouldRunClientDetail ? test : test.skip;
  testClientDetail("get site client detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const clientsPath = (siteClientsTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const clientsResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: clientsPath,
      mode: "cloud",
    });
    const clientsPayload = JSON.parse(clientsResult);
    const clients = Array.isArray(clientsPayload?.data)
      ? clientsPayload.data
      : Array.isArray(clientsPayload)
        ? clientsPayload
        : [];
    if (!clients.length || !clients[0]?.id) {
      return;
    }
    const detailPath = (siteClientDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{clientId}", clients[0].id);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunWifiBroadcastDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteWifiBroadcastDetailTemplate) &&
    Boolean(siteWifiBroadcastsTemplate);
  const testWifiBroadcastDetail = shouldRunWifiBroadcastDetail ? test : test.skip;
  testWifiBroadcastDetail("get wifi broadcast detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const broadcastsPath = (siteWifiBroadcastsTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const broadcastsResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: broadcastsPath,
      mode: "cloud",
    });
    const broadcastsPayload = JSON.parse(broadcastsResult);
    const broadcasts = Array.isArray(broadcastsPayload?.data)
      ? broadcastsPayload.data
      : Array.isArray(broadcastsPayload)
        ? broadcastsPayload
        : [];
    if (!broadcasts.length || !broadcasts[0]?.id) {
      return;
    }
    const detailPath = (siteWifiBroadcastDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{wifiBroadcastId}", broadcasts[0].id);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunWifiBroadcasts =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteWifiBroadcastsTemplate);
  const testWifiBroadcasts = shouldRunWifiBroadcasts ? test : test.skip;
  testWifiBroadcasts("list wifi broadcasts (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteWifiBroadcastsTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const broadcastsResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const broadcastsPayload = JSON.parse(broadcastsResult);
    expect(broadcastsPayload).toBeTruthy();
  }, 30000);

  const shouldRunNetworks =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(siteNetworksTemplate);
  const testNetworks = shouldRunNetworks ? test : test.skip;
  testNetworks("list site networks (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const pathWithSite = (siteNetworksTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const networksResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: pathWithSite,
      mode: "cloud",
    });
    const networksPayload = JSON.parse(networksResult);
    expect(networksPayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallZoneDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(firewallZoneDetailTemplate);
  const testFirewallZoneDetail = shouldRunFirewallZoneDetail ? test : test.skip;
  testFirewallZoneDetail("get firewall zone detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let zoneId = process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_ID;
    if (!zoneId && firewallZonesTemplate) {
      const zonesPath = (firewallZonesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const zonesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: zonesPath,
        mode: "cloud",
      });
      const zonesPayload = JSON.parse(zonesResult);
      const zones = Array.isArray(zonesPayload?.data)
        ? zonesPayload.data
        : Array.isArray(zonesPayload)
          ? zonesPayload
          : [];
      zoneId = zones[0]?.id;
    }
    if (!zoneId) {
      return;
    }
    const detailPath = (firewallZoneDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallZoneId}", zoneId);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallZoneUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallZoneUpdateTemplate) &&
    Boolean(firewallZoneUpdateBody);
  const testFirewallZoneUpdate = shouldRunFirewallZoneUpdate ? test : test.skip;
  testFirewallZoneUpdate("update firewall zone (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let zoneId = process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_ID;
    if (!zoneId && firewallZonesTemplate) {
      const zonesPath = (firewallZonesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const zonesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: zonesPath,
        mode: "cloud",
      });
      const zonesPayload = JSON.parse(zonesResult);
      const zones = Array.isArray(zonesPayload?.data)
        ? zonesPayload.data
        : Array.isArray(zonesPayload)
          ? zonesPayload
          : [];
      zoneId = zones[0]?.id;
    }
    if (!zoneId) {
      return;
    }
    const updatePath = (firewallZoneUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallZoneId}", zoneId);
    const body = JSON.parse(firewallZoneUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallZoneDelete =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallZoneDeleteTemplate);
  const testFirewallZoneDelete = shouldRunFirewallZoneDelete ? test : test.skip;
  testFirewallZoneDelete("delete firewall zone (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let zoneId = process.env.UNIFI_TEST_NETWORK_FIREWALL_ZONE_ID;
    if (!zoneId && firewallZonesTemplate) {
      const zonesPath = (firewallZonesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const zonesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: zonesPath,
        mode: "cloud",
      });
      const zonesPayload = JSON.parse(zonesResult);
      const zones = Array.isArray(zonesPayload?.data)
        ? zonesPayload.data
        : Array.isArray(zonesPayload)
          ? zonesPayload
          : [];
      zoneId = zones[0]?.id;
    }
    if (!zoneId) {
      return;
    }
    const deletePath = (firewallZoneDeleteTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallZoneId}", zoneId);
    const deleteResult = await unifiTool.run({
      product: "network",
      method: "DELETE",
      path: deletePath,
      mode: "cloud",
    });
    const deletePayload = JSON.parse(deleteResult);
    expect(deletePayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyDetailTemplate);
  const testFirewallPolicyDetail = shouldRunFirewallPolicyDetail ? test : test.skip;
  testFirewallPolicyDetail("get firewall policy detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let policyId = process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ID;
    if (!policyId && firewallPoliciesTemplate) {
      const policiesPath = (firewallPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      policyId = policies[0]?.id;
    }
    if (!policyId) {
      return;
    }
    const detailPath = (firewallPolicyDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallPolicyId}", policyId);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyCreate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyCreateTemplate) &&
    Boolean(firewallPolicyCreateBody);
  const testFirewallPolicyCreate = shouldRunFirewallPolicyCreate ? test : test.skip;
  testFirewallPolicyCreate("create firewall policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const createPath = (firewallPolicyCreateTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const body = JSON.parse(firewallPolicyCreateBody as string);
    const createResult = await unifiTool.run({
      product: "network",
      method: "POST",
      path: createPath,
      mode: "cloud",
      body,
    });
    const createPayload = JSON.parse(createResult);
    expect(createPayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleDetail =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(aclRuleDetailTemplate);
  const testAclRuleDetail = shouldRunAclRuleDetail ? test : test.skip;
  testAclRuleDetail("get acl rule detail (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let aclRuleId = process.env.UNIFI_TEST_NETWORK_ACL_RULE_ID;
    if (!aclRuleId && aclRulesTemplate) {
      const rulesPath = (aclRulesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const rulesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: rulesPath,
        mode: "cloud",
      });
      const rulesPayload = JSON.parse(rulesResult);
      const rules = Array.isArray(rulesPayload?.data)
        ? rulesPayload.data
        : Array.isArray(rulesPayload)
          ? rulesPayload
          : [];
      aclRuleId = rules[0]?.id;
    }
    if (!aclRuleId) {
      return;
    }
    const detailPath = (aclRuleDetailTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{aclRuleId}", aclRuleId);
    const detailResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(aclRuleUpdateTemplate) &&
    Boolean(aclRuleUpdateBody);
  const testAclRuleUpdate = shouldRunAclRuleUpdate ? test : test.skip;
  testAclRuleUpdate("update acl rule (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let aclRuleId = process.env.UNIFI_TEST_NETWORK_ACL_RULE_ID;
    if (!aclRuleId && aclRulesTemplate) {
      const rulesPath = (aclRulesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const rulesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: rulesPath,
        mode: "cloud",
      });
      const rulesPayload = JSON.parse(rulesResult);
      const rules = Array.isArray(rulesPayload?.data)
        ? rulesPayload.data
        : Array.isArray(rulesPayload)
          ? rulesPayload
          : [];
      aclRuleId = rules[0]?.id;
    }
    if (!aclRuleId) {
      return;
    }
    const updatePath = (aclRuleUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{aclRuleId}", aclRuleId);
    const body = JSON.parse(aclRuleUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleDelete =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(aclRuleDeleteTemplate);
  const testAclRuleDelete = shouldRunAclRuleDelete ? test : test.skip;
  testAclRuleDelete("delete acl rule (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let aclRuleId = process.env.UNIFI_TEST_NETWORK_ACL_RULE_ID;
    if (!aclRuleId && aclRulesTemplate) {
      const rulesPath = (aclRulesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const rulesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: rulesPath,
        mode: "cloud",
      });
      const rulesPayload = JSON.parse(rulesResult);
      const rules = Array.isArray(rulesPayload?.data)
        ? rulesPayload.data
        : Array.isArray(rulesPayload)
          ? rulesPayload
          : [];
      aclRuleId = rules[0]?.id;
    }
    if (!aclRuleId) {
      return;
    }
    const deletePath = (aclRuleDeleteTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{aclRuleId}", aclRuleId);
    const deleteResult = await unifiTool.run({
      product: "network",
      method: "DELETE",
      path: deletePath,
      mode: "cloud",
    });
    const deletePayload = JSON.parse(deleteResult);
    expect(deletePayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleOrdering =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(aclRulesOrderingTemplate);
  const testAclRuleOrdering = shouldRunAclRuleOrdering ? test : test.skip;
  testAclRuleOrdering("get acl rule ordering (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const orderingPath = (aclRulesOrderingTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const orderingResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: orderingPath,
      mode: "cloud",
    });
    const orderingPayload = JSON.parse(orderingResult);
    expect(orderingPayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRulesList =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(aclRulesTemplate);
  const testAclRulesList = shouldRunAclRulesList ? test : test.skip;
  testAclRulesList("list acl rules (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const listPath = (aclRulesTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const listResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: listPath,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    expect(listPayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleCreate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(aclRuleCreateTemplate) &&
    Boolean(aclRuleCreateBody);
  const testAclRuleCreate = shouldRunAclRuleCreate ? test : test.skip;
  testAclRuleCreate("create acl rule (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const createPath = (aclRuleCreateTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const body = JSON.parse(aclRuleCreateBody as string);
    const createResult = await unifiTool.run({
      product: "network",
      method: "POST",
      path: createPath,
      mode: "cloud",
      body,
    });
    const createPayload = JSON.parse(createResult);
    expect(createPayload).toBeTruthy();
  }, 30000);

  const shouldRunDnsPolicyUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(dnsPolicyUpdateTemplate) &&
    Boolean(dnsPolicyUpdateBody);
  const testDnsPolicyUpdate = shouldRunDnsPolicyUpdate ? test : test.skip;
  testDnsPolicyUpdate("update dns policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let dnsPolicyId = process.env.UNIFI_TEST_NETWORK_DNS_POLICY_ID;
    if (!dnsPolicyId && dnsPoliciesTemplate) {
      const policiesPath = (dnsPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      dnsPolicyId = policies[0]?.id;
    }
    if (!dnsPolicyId) {
      return;
    }
    const updatePath = (dnsPolicyUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{dnsPolicyId}", dnsPolicyId);
    const body = JSON.parse(dnsPolicyUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunDnsPolicyDelete =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(dnsPolicyDeleteTemplate);
  const testDnsPolicyDelete = shouldRunDnsPolicyDelete ? test : test.skip;
  testDnsPolicyDelete("delete dns policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let dnsPolicyId = process.env.UNIFI_TEST_NETWORK_DNS_POLICY_ID;
    if (!dnsPolicyId && dnsPoliciesTemplate) {
      const policiesPath = (dnsPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      dnsPolicyId = policies[0]?.id;
    }
    if (!dnsPolicyId) {
      return;
    }
    const deletePath = (dnsPolicyDeleteTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{dnsPolicyId}", dnsPolicyId);
    const deleteResult = await unifiTool.run({
      product: "network",
      method: "DELETE",
      path: deletePath,
      mode: "cloud",
    });
    const deletePayload = JSON.parse(deleteResult);
    expect(deletePayload).toBeTruthy();
  }, 30000);

  const shouldRunDnsPoliciesList =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(dnsPoliciesTemplate);
  const testDnsPoliciesList = shouldRunDnsPoliciesList ? test : test.skip;
  testDnsPoliciesList("list dns policies (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const listPath = (dnsPoliciesTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const listResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: listPath,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    expect(listPayload).toBeTruthy();
  }, 30000);

  const shouldRunDnsPolicyCreate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(dnsPolicyCreateTemplate) &&
    Boolean(dnsPolicyCreateBody);
  const testDnsPolicyCreate = shouldRunDnsPolicyCreate ? test : test.skip;
  testDnsPolicyCreate("create dns policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const createPath = (dnsPolicyCreateTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const body = JSON.parse(dnsPolicyCreateBody as string);
    const createResult = await unifiTool.run({
      product: "network",
      method: "POST",
      path: createPath,
      mode: "cloud",
      body,
    });
    const createPayload = JSON.parse(createResult);
    expect(createPayload).toBeTruthy();
  }, 30000);

  const shouldRunAclRuleOrderingUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(aclRulesOrderingUpdateTemplate) &&
    Boolean(aclRulesOrderingUpdateBody);
  const testAclRuleOrderingUpdate = shouldRunAclRuleOrderingUpdate ? test : test.skip;
  testAclRuleOrderingUpdate("update acl rule ordering (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const updatePath = (aclRulesOrderingUpdateTemplate as string).replace(
      "{siteId}",
      sites[0].id
    );
    const body = JSON.parse(aclRulesOrderingUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyUpdateTemplate) &&
    Boolean(firewallPolicyUpdateBody);
  const testFirewallPolicyUpdate = shouldRunFirewallPolicyUpdate ? test : test.skip;
  testFirewallPolicyUpdate("update firewall policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let policyId = process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ID;
    if (!policyId && firewallPoliciesTemplate) {
      const policiesPath = (firewallPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      policyId = policies[0]?.id;
    }
    if (!policyId) {
      return;
    }
    const updatePath = (firewallPolicyUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallPolicyId}", policyId);
    const body = JSON.parse(firewallPolicyUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyDelete =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyDeleteTemplate);
  const testFirewallPolicyDelete = shouldRunFirewallPolicyDelete ? test : test.skip;
  testFirewallPolicyDelete("delete firewall policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let policyId = process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ID;
    if (!policyId && firewallPoliciesTemplate) {
      const policiesPath = (firewallPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      policyId = policies[0]?.id;
    }
    if (!policyId) {
      return;
    }
    const deletePath = (firewallPolicyDeleteTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallPolicyId}", policyId);
    const deleteResult = await unifiTool.run({
      product: "network",
      method: "DELETE",
      path: deletePath,
      mode: "cloud",
    });
    const deletePayload = JSON.parse(deleteResult);
    expect(deletePayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyPatch =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyPatchTemplate) &&
    Boolean(firewallPolicyPatchBody);
  const testFirewallPolicyPatch = shouldRunFirewallPolicyPatch ? test : test.skip;
  testFirewallPolicyPatch("patch firewall policy (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let policyId = process.env.UNIFI_TEST_NETWORK_FIREWALL_POLICY_ID;
    if (!policyId && firewallPoliciesTemplate) {
      const policiesPath = (firewallPoliciesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const policiesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: policiesPath,
        mode: "cloud",
      });
      const policiesPayload = JSON.parse(policiesResult);
      const policies = Array.isArray(policiesPayload?.data)
        ? policiesPayload.data
        : Array.isArray(policiesPayload)
          ? policiesPayload
          : [];
      policyId = policies[0]?.id;
    }
    if (!policyId) {
      return;
    }
    const patchPath = (firewallPolicyPatchTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{firewallPolicyId}", policyId);
    const body = JSON.parse(firewallPolicyPatchBody as string);
    const patchResult = await unifiTool.run({
      product: "network",
      method: "PATCH",
      path: patchPath,
      mode: "cloud",
      body,
    });
    const patchPayload = JSON.parse(patchResult);
    expect(patchPayload).toBeTruthy();
  }, 30000);

  const shouldRunFirewallPolicyOrdering =
    product === "network" &&
    mode === "cloud" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyOrderingTemplate);
  const testFirewallPolicyOrdering = shouldRunFirewallPolicyOrdering ? test : test.skip;
  testFirewallPolicyOrdering("get firewall policy ordering (integration)", async () => {
    try {
      const sitesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: siteListPath as string,
        mode: "cloud",
      });
      const sitesPayload = JSON.parse(sitesResult);
      const sites = Array.isArray(sitesPayload?.data)
        ? sitesPayload.data
        : Array.isArray(sitesPayload)
          ? sitesPayload
          : [];
      if (!sites.length || !sites[0]?.id) {
        return;
      }
      let sourceZone = process.env.UNIFI_TEST_NETWORK_FIREWALL_SOURCE_ZONE_ID;
      let destZone = process.env.UNIFI_TEST_NETWORK_FIREWALL_DEST_ZONE_ID;
      if ((!sourceZone || !destZone) && firewallZonesTemplate) {
        const zonesPath = (firewallZonesTemplate as string).replace(
          "{siteId}",
          sites[0].id
        );
        const zonesResult = await unifiTool.run({
          product: "network",
          method: "GET",
          path: zonesPath,
          mode: "cloud",
        });
        const zonesPayload = JSON.parse(zonesResult);
        const zones = Array.isArray(zonesPayload?.data)
          ? zonesPayload.data
          : Array.isArray(zonesPayload)
            ? zonesPayload
            : [];
        sourceZone = sourceZone || zones[0]?.id;
        destZone = destZone || zones[1]?.id || zones[0]?.id;
      }
      if (!sourceZone || !destZone) {
        return;
      }
      const orderingPath = (firewallPolicyOrderingTemplate as string)
        .replace("{siteId}", sites[0].id)
        .replace("{sourceFirewallZoneId}", sourceZone)
        .replace("{destinationFirewallZoneId}", destZone);
      const orderingResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: orderingPath,
        mode: "cloud",
      });
      const orderingPayload = JSON.parse(orderingResult);
      expect(orderingPayload).toBeTruthy();
    } catch (err: any) {
      if (
        err?.message?.includes(
          "api.firewall.zone-based-firewall-not-configured"
        )
      ) {
        return;
      }
      throw err;
    }
  }, 30000);

  const shouldRunFirewallPolicyOrderingUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(firewallPolicyOrderingUpdateTemplate) &&
    Boolean(firewallPolicyOrderingUpdateBody);
  const testFirewallPolicyOrderingUpdate = shouldRunFirewallPolicyOrderingUpdate ? test : test.skip;
  testFirewallPolicyOrderingUpdate("update firewall policy ordering (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    let sourceZone = process.env.UNIFI_TEST_NETWORK_FIREWALL_SOURCE_ZONE_ID;
    let destZone = process.env.UNIFI_TEST_NETWORK_FIREWALL_DEST_ZONE_ID;
    if ((!sourceZone || !destZone) && firewallZonesTemplate) {
      const zonesPath = (firewallZonesTemplate as string).replace(
        "{siteId}",
        sites[0].id
      );
      const zonesResult = await unifiTool.run({
        product: "network",
        method: "GET",
        path: zonesPath,
        mode: "cloud",
      });
      const zonesPayload = JSON.parse(zonesResult);
      const zones = Array.isArray(zonesPayload?.data)
        ? zonesPayload.data
        : Array.isArray(zonesPayload)
          ? zonesPayload
          : [];
      sourceZone = sourceZone || zones[0]?.id;
      destZone = destZone || zones[1]?.id || zones[0]?.id;
    }
    if (!sourceZone || !destZone) {
      return;
    }
    const updatePath = (firewallPolicyOrderingUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{sourceFirewallZoneId}", sourceZone)
      .replace("{destinationFirewallZoneId}", destZone);
    const body = JSON.parse(firewallPolicyOrderingUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunNetworkUpdate =
    product === "network" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_NETWORK_MUTATION === "1" &&
    Boolean(siteListPath) &&
    Boolean(networkUpdateTemplate) &&
    Boolean(networkUpdateBody);
  const testNetworkUpdate = shouldRunNetworkUpdate ? test : test.skip;
  testNetworkUpdate("update network (integration)", async () => {
    const sitesResult = await unifiTool.run({
      product: "network",
      method: "GET",
      path: siteListPath as string,
      mode: "cloud",
    });
    const sitesPayload = JSON.parse(sitesResult);
    const sites = Array.isArray(sitesPayload?.data)
      ? sitesPayload.data
      : Array.isArray(sitesPayload)
        ? sitesPayload
        : [];
    if (!sites.length || !sites[0]?.id) {
      return;
    }
    const networkId = process.env.UNIFI_TEST_NETWORK_ID;
    if (!networkId) {
      return;
    }
    const updatePath = (networkUpdateTemplate as string)
      .replace("{siteId}", sites[0].id)
      .replace("{networkId}", networkId);
    const body = JSON.parse(networkUpdateBody as string);
    const result = await unifiTool.run({
      product: "network",
      method: "PUT",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const payload = JSON.parse(result);
    expect(payload).toBeTruthy();
  }, 30000);

  const shouldRunProtectCameras =
    product === "protect" && mode === "cloud" && Boolean(protectCamerasPath);
  const testProtectCameras = shouldRunProtectCameras ? test : test.skip;
  testProtectCameras("list protect cameras (integration)", async () => {
    const result = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectCamerasPath as string,
      mode: "cloud",
    });
    const payload = JSON.parse(result);
    expect(payload).toBeTruthy();
  }, 30000);

  const shouldRunProtectCameraDetail =
    product === "protect" &&
    mode === "cloud" &&
    Boolean(protectCamerasPath) &&
    Boolean(protectCameraDetailTemplate);
  const testProtectCameraDetail = shouldRunProtectCameraDetail ? test : test.skip;
  testProtectCameraDetail("get protect camera detail (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectCamerasPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const cameras = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!cameras.length || !cameras[0]?.id) {
      return;
    }
    const detailPath = (protectCameraDetailTemplate as string).replace(
      "{id}",
      cameras[0].id
    );
    const detailResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectCameraRtsp =
    product === "protect" &&
    mode === "cloud" &&
    Boolean(protectCamerasPath) &&
    Boolean(protectCameraRtspTemplate);
  const testProtectCameraRtsp = shouldRunProtectCameraRtsp ? test : test.skip;
  testProtectCameraRtsp("get protect camera rtsp streams (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectCamerasPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const cameras = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!cameras.length || !cameras[0]?.id) {
      return;
    }
    const rtspPath = (protectCameraRtspTemplate as string).replace(
      "{id}",
      cameras[0].id
    );
    const rtspResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: rtspPath,
      mode: "cloud",
    });
    const rtspPayload = JSON.parse(rtspResult);
    expect(rtspPayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectCameraUpdate =
    product === "protect" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_PROTECT_MUTATION === "1" &&
    Boolean(protectCamerasPath) &&
    Boolean(protectCameraUpdateTemplate) &&
    Boolean(protectCameraUpdateBody);
  const testProtectCameraUpdate = shouldRunProtectCameraUpdate ? test : test.skip;
  testProtectCameraUpdate("update protect camera (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectCamerasPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const cameras = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!cameras.length || !cameras[0]?.id) {
      return;
    }
    const updatePath = (protectCameraUpdateTemplate as string).replace(
      "{id}",
      cameras[0].id
    );
    const body = JSON.parse(protectCameraUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "protect",
      method: "PATCH",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectLiveviews =
    product === "protect" && mode === "cloud" && Boolean(protectLiveviewsPath);
  const testProtectLiveviews = shouldRunProtectLiveviews ? test : test.skip;
  testProtectLiveviews("list protect liveviews (integration)", async () => {
    const result = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectLiveviewsPath as string,
      mode: "cloud",
    });
    const payload = JSON.parse(result);
    expect(payload).toBeTruthy();
  }, 30000);

  const shouldRunProtectLiveviewDetail =
    product === "protect" &&
    mode === "cloud" &&
    Boolean(protectLiveviewsPath) &&
    Boolean(protectLiveviewDetailTemplate);
  const testProtectLiveviewDetail = shouldRunProtectLiveviewDetail ? test : test.skip;
  testProtectLiveviewDetail("get protect liveview detail (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectLiveviewsPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const liveviews = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!liveviews.length || !liveviews[0]?.id) {
      return;
    }
    const detailPath = (protectLiveviewDetailTemplate as string).replace(
      "{id}",
      liveviews[0].id
    );
    const detailResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectViewers =
    product === "protect" && mode === "cloud" && Boolean(protectViewersPath);
  const testProtectViewers = shouldRunProtectViewers ? test : test.skip;
  testProtectViewers("list protect viewers (integration)", async () => {
    const result = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectViewersPath as string,
      mode: "cloud",
    });
    const payload = JSON.parse(result);
    expect(payload).toBeTruthy();
  }, 30000);

  const shouldRunProtectViewerDetail =
    product === "protect" &&
    mode === "cloud" &&
    Boolean(protectViewersPath) &&
    Boolean(protectViewerDetailTemplate);
  const testProtectViewerDetail = shouldRunProtectViewerDetail ? test : test.skip;
  testProtectViewerDetail("get protect viewer detail (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectViewersPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const viewers = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!viewers.length || !viewers[0]?.id) {
      return;
    }
    const detailPath = (protectViewerDetailTemplate as string).replace(
      "{id}",
      viewers[0].id
    );
    const detailResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: detailPath,
      mode: "cloud",
    });
    const detailPayload = JSON.parse(detailResult);
    expect(detailPayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectViewerUpdate =
    product === "protect" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_PROTECT_MUTATION === "1" &&
    Boolean(protectViewersPath) &&
    Boolean(protectViewerUpdateTemplate) &&
    Boolean(protectViewerUpdateBody);
  const testProtectViewerUpdate = shouldRunProtectViewerUpdate ? test : test.skip;
  testProtectViewerUpdate("update protect viewer (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectViewersPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const viewers = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!viewers.length || !viewers[0]?.id) {
      return;
    }
    const updatePath = (protectViewerUpdateTemplate as string).replace(
      "{id}",
      viewers[0].id
    );
    const body = JSON.parse(protectViewerUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "protect",
      method: "PATCH",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);

  const shouldRunProtectLiveviewUpdate =
    product === "protect" &&
    mode === "cloud" &&
    process.env.UNIFI_TEST_PROTECT_MUTATION === "1" &&
    Boolean(protectLiveviewsPath) &&
    Boolean(protectLiveviewUpdateTemplate) &&
    Boolean(protectLiveviewUpdateBody);
  const testProtectLiveviewUpdate = shouldRunProtectLiveviewUpdate ? test : test.skip;
  testProtectLiveviewUpdate("update protect liveview (integration)", async () => {
    const listResult = await unifiTool.run({
      product: "protect",
      method: "GET",
      path: protectLiveviewsPath as string,
      mode: "cloud",
    });
    const listPayload = JSON.parse(listResult);
    const liveviews = Array.isArray(listPayload)
      ? listPayload
      : Array.isArray(listPayload?.data)
        ? listPayload.data
        : [];
    if (!liveviews.length || !liveviews[0]?.id) {
      return;
    }
    const updatePath = (protectLiveviewUpdateTemplate as string).replace(
      "{id}",
      liveviews[0].id
    );
    const body = JSON.parse(protectLiveviewUpdateBody as string);
    const updateResult = await unifiTool.run({
      product: "protect",
      method: "PATCH",
      path: updatePath,
      mode: "cloud",
      body,
    });
    const updatePayload = JSON.parse(updateResult);
    expect(updatePayload).toBeTruthy();
  }, 30000);
});
