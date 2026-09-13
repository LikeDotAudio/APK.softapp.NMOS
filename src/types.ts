/**
 * AMWA NMOS Specification Types — IS-04 (Discovery) & IS-05 (Connection) & IS-07 (Events)
 */

export interface NmosResource {
  id: string;
  version: string;
  label: string;
  description: string;
  tags?: Record<string, string[]>;
}

export interface NmosNode extends NmosResource {
  href: string;
  hostname: string;
  api_versions: string[];
  services: Array<{ href: string; type: string }>;
}

export interface NmosDevice extends NmosResource {
  node_id: string;
  senders: string[];
  receivers: string[];
  controls: Array<{ href: string; type: string }>;
}

export interface NmosSender extends NmosResource {
  device_id: string;
  flow_id: string;
  transport: string;
  manifest_href: string;
}

export interface NmosReceiver extends NmosResource {
  device_id: string;
  transport: string;
  format: "urn:x-nmos:format:audio" | "urn:x-nmos:format:video" | "urn:x-nmos:format:data";
  caps: {
    media_types?: string[];
  };
  subscription: {
    sender_id: string | null;
    active: boolean;
  };
}

export interface NmosServerEndpoint {
  name: string;
  port: number;
  protocol: string;
  spec: string;
  status: "online" | "offline" | "checking";
}

export const NMOS_PORTS: NmosServerEndpoint[] = [
  { name: "IS-04 Registry Query", port: 8010, protocol: "HTTP/REST", spec: "IS-04 v1.3", status: "checking" },
  { name: "IS-04 Registration", port: 8011, protocol: "HTTP/REST", spec: "IS-04 v1.3", status: "checking" },
  { name: "IS-05 Connection Mgmt", port: 8012, protocol: "HTTP/REST", spec: "IS-05 v1.1", status: "checking" },
  { name: "IS-07 Telemetry & Events", port: 8013, protocol: "WebSocket", spec: "IS-07 v1.0", status: "checking" },
  { name: "IS-08 Audio Channel Mapping", port: 8014, protocol: "HTTP/REST", spec: "IS-08 v1.0", status: "checking" }
];
