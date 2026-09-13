/**
 * AMWA NMOS Broadcast Suite — Main Application Controller
 */
import { NmosDiscoveryClient } from "./nmosDiscovery.js";
import { NmosConnectionClient } from "./nmosConnection.js";
import { NmosTelemetryClient } from "./nmosTelemetry.js";
import { NMOS_PORTS } from "./types.js";
export class NmosSuiteApp {
    discovery;
    connection;
    telemetry;
    ports = [...NMOS_PORTS];
    constructor() {
        this.discovery = new NmosDiscoveryClient();
        this.connection = new NmosConnectionClient();
        this.telemetry = new NmosTelemetryClient();
        this.initUI();
        this.probeAllPorts();
        this.loadCatalog();
    }
    initUI() {
        document.getElementById("btn-refresh")?.addEventListener("click", () => {
            this.probeAllPorts();
            this.loadCatalog();
        });
    }
    async probeAllPorts() {
        const grid = document.getElementById("ports-grid");
        if (!grid)
            return;
        for (const ep of this.ports) {
            const online = await this.discovery.probePort(ep.port);
            ep.status = online ? "online" : "offline";
        }
        this.renderPortsUI();
    }
    renderPortsUI() {
        const grid = document.getElementById("ports-grid");
        if (!grid)
            return;
        grid.innerHTML = "";
        this.ports.forEach((ep) => {
            const card = document.createElement("div");
            card.className = "port-card";
            const isOk = ep.status === "online";
            card.innerHTML = `
        <div class="port-header">
          <span class="port-name">${ep.name}</span>
          <span class="badge ${isOk ? "badge-green" : "badge-orange"}">${ep.status.toUpperCase()}</span>
        </div>
        <div class="port-details">
          <span>Port <strong>:${ep.port}</strong></span>
          <span>Spec <strong>${ep.spec}</strong></span>
        </div>
      `;
            grid.appendChild(card);
        });
    }
    async loadCatalog() {
        const nodes = await this.discovery.fetchNodes();
        const senders = await this.discovery.fetchSenders();
        const receivers = await this.discovery.fetchReceivers();
        const nodesLbl = document.getElementById("count-nodes");
        const sendersLbl = document.getElementById("count-senders");
        const receiversLbl = document.getElementById("count-receivers");
        if (nodesLbl)
            nodesLbl.textContent = nodes.length.toString();
        if (sendersLbl)
            sendersLbl.textContent = senders.length.toString();
        if (receiversLbl)
            receiversLbl.textContent = receivers.length.toString();
    }
}
window.addEventListener("DOMContentLoaded", () => {
    new NmosSuiteApp();
});
