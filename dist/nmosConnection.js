/**
 * AMWA NMOS IS-05 Connection Management API Client
 */
export class NmosConnectionClient {
    connectionHost;
    constructor(connectionHost = "http://localhost:8012") {
        this.connectionHost = connectionHost;
    }
    async stageReceiverConnection(receiverId, senderId, masterEnable = true) {
        const endpoint = `${this.connectionHost}/x-nmos/connection/v1.1/single/receivers/${receiverId}/staged`;
        const body = {
            sender_id: senderId,
            master_enable: masterEnable,
            activation: {
                mode: "activate_immediate"
            }
        };
        try {
            const res = await fetch(endpoint, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            return res.ok;
        }
        catch (err) {
            console.warn("NMOS IS-05 Stage Connection Request Failed:", err);
            return false;
        }
    }
    async disconnectReceiver(receiverId) {
        return this.stageReceiverConnection(receiverId, "", false);
    }
}
