/**
 * AMWA NMOS IS-07 Event & Tally Telemetry Subscriber
 */
export class NmosTelemetryClient {
    wsUrl;
    socket = null;
    onMessageCallback = null;
    constructor(wsUrl = "ws://localhost:8013/x-nmos/events/v1.0/ws") {
        this.wsUrl = wsUrl;
    }
    connect(onMessage) {
        this.onMessageCallback = onMessage;
        try {
            this.socket = new WebSocket(this.wsUrl);
            this.socket.onmessage = (event) => {
                try {
                    const payload = JSON.parse(event.data);
                    if (this.onMessageCallback) {
                        this.onMessageCallback(payload);
                    }
                }
                catch (err) {
                    console.warn("Invalid IS-07 Event Payload:", err);
                }
            };
            this.socket.onerror = (err) => console.warn("IS-07 WebSocket Error:", err);
        }
        catch {
            console.warn("Could not initiate IS-07 WebSocket connection");
        }
    }
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }
}
