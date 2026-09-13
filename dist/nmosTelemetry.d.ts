/**
 * AMWA NMOS IS-07 Event & Tally Telemetry Subscriber
 */
export declare class NmosTelemetryClient {
    private wsUrl;
    private socket;
    private onMessageCallback;
    constructor(wsUrl?: string);
    connect(onMessage: (data: any) => void): void;
    disconnect(): void;
}
