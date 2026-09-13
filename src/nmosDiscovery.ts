/**
 * AMWA NMOS IS-04 Discovery & Registration Service Client
 */

import { NmosDevice, NmosNode, NmosReceiver, NmosSender } from "./types.js";

export class NmosDiscoveryClient {
  private registryHost: string;

  constructor(registryHost = "http://localhost:8010") {
    this.registryHost = registryHost;
  }

  public async fetchNodes(): Promise<NmosNode[]> {
    try {
      const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/nodes/`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  public async fetchDevices(): Promise<NmosDevice[]> {
    try {
      const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/devices/`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  public async fetchSenders(): Promise<NmosSender[]> {
    try {
      const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/senders/`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  public async fetchReceivers(): Promise<NmosReceiver[]> {
    try {
      const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/receivers/`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  public async probePort(port: number): Promise<boolean> {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`http://localhost:${port}/`, { signal: controller.signal, mode: "no-cors" });
      clearTimeout(id);
      return res.type === "opaque" || res.status < 500;
    } catch {
      return false;
    }
  }
}
