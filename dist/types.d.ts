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
    services: Array<{
        href: string;
        type: string;
    }>;
}
export interface NmosDevice extends NmosResource {
    node_id: string;
    senders: string[];
    receivers: string[];
    controls: Array<{
        href: string;
        type: string;
    }>;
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
export declare const NMOS_PORTS: NmosServerEndpoint[];
