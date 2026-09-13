/**
 * AMWA NMOS IS-05 Connection Management API Client
 */
export declare class NmosConnectionClient {
    private connectionHost;
    constructor(connectionHost?: string);
    stageReceiverConnection(receiverId: string, senderId: string, masterEnable?: boolean): Promise<boolean>;
    disconnectReceiver(receiverId: string): Promise<boolean>;
}
