/**
 * AMWA NMOS Broadcast Suite — Main Application Controller
 */

import { NmosDiscoveryClient } from "./nmosDiscovery.js";
import { NmosConnectionClient } from "./nmosConnection.js";
import { NmosTelemetryClient } from "./nmosTelemetry.js";
import { NMOS_PORTS, NmosServerEndpoint } from "./types.js";

export class NmosSuiteApp {
  private discovery: NmosDiscoveryClient;
  private connection: NmosConnectionClient;
  private telemetry: NmosTelemetryClient;
  private ports: NmosServerEndpoint[] = [...NMOS_PORTS];

  constructor() {
    this.discovery = new NmosDiscoveryClient();
    this.connection = new NmosConnectionClient();
    this.telemetry = new NmosTelemetryClient();

    this.initUI();
    this.probeAllPorts();
    this.loadCatalog();
  }

  private initUI(): void {
    document.getElementById("btn-refresh")?.addEventListener("click", () => {
      this.probeAllPorts();
      this.loadCatalog();
    });
  }

  private async probeAllPorts(): Promise<void> {
    const grid = document.getElementById("ports-grid");
    if (!grid) return;

    for (const ep of this.ports) {
      const online = await this.discovery.probePort(ep.port);
      ep.status = online ? "online" : "offline";
    }

    this.renderPortsUI();
  }

  private renderPortsUI(): void {
    const grid = document.getElementById("ports-grid");
    if (!grid) return;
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

  private async loadCatalog(): Promise<void> {
    const nodes = await this.discovery.fetchNodes();
    const senders = await this.discovery.fetchSenders();
    const receivers = await this.discovery.fetchReceivers();

    const nodesLbl = document.getElementById("count-nodes");
    const sendersLbl = document.getElementById("count-senders");
    const receiversLbl = document.getElementById("count-receivers");

    if (nodesLbl) nodesLbl.textContent = nodes.length.toString();
    if (sendersLbl) sendersLbl.textContent = senders.length.toString();
    if (receiversLbl) receiversLbl.textContent = receivers.length.toString();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new NmosSuiteApp();
});
