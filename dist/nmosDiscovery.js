/**
 * AMWA NMOS IS-04 Discovery & Registration Service Client
 */
export class NmosDiscoveryClient {
    registryHost;
    constructor(registryHost = "http://localhost:8010") {
        this.registryHost = registryHost;
    }
    async fetchNodes() {
        try {
            const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/nodes/`);
            if (!res.ok)
                return [];
            return await res.json();
        }
        catch {
            return [];
        }
    }
    async fetchDevices() {
        try {
            const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/devices/`);
            if (!res.ok)
                return [];
            return await res.json();
        }
        catch {
            return [];
        }
    }
    async fetchSenders() {
        try {
            const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/senders/`);
            if (!res.ok)
                return [];
            return await res.json();
        }
        catch {
            return [];
        }
    }
    async fetchReceivers() {
        try {
            const res = await fetch(`${this.registryHost}/x-nmos/query/v1.3/receivers/`);
            if (!res.ok)
                return [];
            return await res.json();
        }
        catch {
            return [];
        }
    }
    async probePort(port) {
        try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 1200);
            const res = await fetch(`http://localhost:${port}/`, { signal: controller.signal, mode: "no-cors" });
            clearTimeout(id);
            return res.type === "opaque" || res.status < 500;
        }
        catch {
            return false;
        }
    }
}
