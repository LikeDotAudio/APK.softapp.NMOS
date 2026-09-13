/**
 * AMWA NMOS IS-05 Connection Management API Client
 */

export class NmosConnectionClient {
  private connectionHost: string;

  constructor(connectionHost = "http://localhost:8012") {
    this.connectionHost = connectionHost;
  }

  public async stageReceiverConnection(receiverId: string, senderId: string, masterEnable = true): Promise<boolean> {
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
    } catch (err) {
      console.warn("NMOS IS-05 Stage Connection Request Failed:", err);
      return false;
    }
  }

  public async disconnectReceiver(receiverId: string): Promise<boolean> {
    return this.stageReceiverConnection(receiverId, "", false);
  }
}
