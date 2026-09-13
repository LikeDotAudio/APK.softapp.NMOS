/**
 * AMWA NMOS Specification Types — IS-04 (Discovery) & IS-05 (Connection) & IS-07 (Events)
 */
export const NMOS_PORTS = [
    { name: "IS-04 Registry Query", port: 8010, protocol: "HTTP/REST", spec: "IS-04 v1.3", status: "checking" },
    { name: "IS-04 Registration", port: 8011, protocol: "HTTP/REST", spec: "IS-04 v1.3", status: "checking" },
    { name: "IS-05 Connection Mgmt", port: 8012, protocol: "HTTP/REST", spec: "IS-05 v1.1", status: "checking" },
    { name: "IS-07 Telemetry & Events", port: 8013, protocol: "WebSocket", spec: "IS-07 v1.0", status: "checking" },
    { name: "IS-08 Audio Channel Mapping", port: 8014, protocol: "HTTP/REST", spec: "IS-08 v1.0", status: "checking" }
];
