/**
 * AMWA NMOS IS-04 Discovery & Registration Service Client
 */
import { NmosDevice, NmosNode, NmosReceiver, NmosSender } from "./types.js";
export declare class NmosDiscoveryClient {
    private registryHost;
    constructor(registryHost?: string);
    fetchNodes(): Promise<NmosNode[]>;
    fetchDevices(): Promise<NmosDevice[]>;
    fetchSenders(): Promise<NmosSender[]>;
    fetchReceivers(): Promise<NmosReceiver[]>;
    probePort(port: number): Promise<boolean>;
}
