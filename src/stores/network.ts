import { defineStore } from "pinia";

import type {
  CriticalAlert,
  EventLogItem,
  IspLink,
  NetworkNode,
  NodeStatus,
  Severity,
} from "@/types/network";

type MetricHistoryPoint = { ts: number; value: number };
type IspMetricHistory = {
  latency: MetricHistoryPoint[];
  throughput: MetricHistoryPoint[];
};

const now = () => Date.now();

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

const pick = <T,>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)];

const makeId = () => `${Math.random().toString(16).slice(2)}-${now()}`;

const severityForStatus = (status: NodeStatus): Severity => {
  if (status === "down") return "critical";
  if (status === "degraded") return "warning";
  return "info";
};

const statusFromLatency = (latencyMs: number): NodeStatus => {
  if (latencyMs > 550) return "down";
  if (latencyMs > 180) return "degraded";
  return "up";
};

export const useNetworkStore = defineStore("network", {
  state: () => ({
    simulationEnabled: true,
    nodes: [
      {
        id: "hq",
        name: "HQ (Bento Core)",
        location: "London",
        status: "up" as const,
        latencyMs: 24,
        throughputMbps: 410,
        lastUpdatedAt: now(),
      },
      {
        id: "server-room",
        name: "Server Room",
        location: "London",
        status: "up" as const,
        latencyMs: 12,
        throughputMbps: 820,
        lastUpdatedAt: now(),
      },
      {
        id: "isp-primary",
        name: "Primary ISP (Starlink)",
        status: "up" as const,
        latencyMs: 58,
        throughputMbps: 190,
        lastUpdatedAt: now(),
      },
      {
        id: "isp-secondary",
        name: "Secondary ISP (MTN)",
        status: "up" as const,
        latencyMs: 92,
        throughputMbps: 140,
        lastUpdatedAt: now(),
      },
      {
        id: "edge-firewall",
        name: "Edge Firewall",
        status: "up" as const,
        latencyMs: 9,
        throughputMbps: 980,
        lastUpdatedAt: now(),
      },
    ] as NetworkNode[],
    isps: [
      {
        id: "starlink",
        name: "Starlink",
        status: "up" as const,
        latencyMs: 62,
        throughputMbps: 185,
        isPrimary: true,
      },
      {
        id: "mtn",
        name: "MTN Nigeria",
        status: "up" as const,
        latencyMs: 98,
        throughputMbps: 145,
        isPrimary: false,
      },
    ] as IspLink[],
    ispHistory: {
      starlink: { latency: [], throughput: [] },
      mtn: { latency: [], throughput: [] },
    } as Record<IspLink["id"], IspMetricHistory>,
    logs: [] as EventLogItem[],
    criticalAlert: null as CriticalAlert | null,
  }),
  getters: {
    downNodes: (state) => state.nodes.filter((n) => n.status === "down"),
    hasCritical: (state) => state.nodes.some((n) => n.status === "down"),
    activeIsp: (state) => state.isps.find((i) => i.isPrimary) ?? state.isps[0],
  },
  actions: {
    setSimulationEnabled(enabled: boolean) {
      this.simulationEnabled = enabled;
      this.addLog({
        severity: "info",
        source: "Simulation",
        message: enabled ? "Simulation mode enabled." : "Simulation mode paused.",
      });
    },
    toggleFailover() {
      const primary = this.isps.find((i) => i.isPrimary);
      const secondary = this.isps.find((i) => !i.isPrimary);
      if (!primary || !secondary) return;
      primary.isPrimary = false;
      secondary.isPrimary = true;

      this.addLog({
        severity: "warning",
        source: "Failover",
        message: `Failover toggled: ${secondary.name} is now primary.`,
      });
    },
    dismissCriticalAlert() {
      this.criticalAlert = null;
    },
    addLog(input: Omit<EventLogItem, "id" | "ts"> & { ts?: number; id?: string }) {
      const item: EventLogItem = {
        id: input.id ?? makeId(),
        ts: input.ts ?? now(),
        severity: input.severity,
        source: input.source,
        message: input.message,
      };
      this.logs.unshift(item);
      if (this.logs.length > 250) this.logs.length = 250;
    },
    seedInitialLogs() {
      if (this.logs.length > 0) return;
      const startTs = now() - 60_000;
      const items: Array<Omit<EventLogItem, "id">> = [
        {
          ts: startTs + 5_000,
          severity: "info",
          source: "Monitor",
          message: "NetWatch Vue boot sequence complete.",
        },
        {
          ts: startTs + 15_000,
          severity: "info",
          source: "Firewall",
          message: "NAT table within baseline.",
        },
        {
          ts: startTs + 27_000,
          severity: "warning",
          source: "Starlink",
          message: "Latency spike detected (P95).",
        },
        {
          ts: startTs + 38_000,
          severity: "info",
          source: "Switch",
          message: "Core uplink renegotiated at 10GbE.",
        },
      ];
      for (const item of items.reverse()) {
        this.logs.unshift({ ...item, id: makeId() });
      }
    },
    tick() {
      const ts = now();

      for (const node of this.nodes) {
        const isIsp = node.id === "isp-primary" || node.id === "isp-secondary";
        const baseLatency = isIsp ? randomBetween(55, 135) : randomBetween(8, 55);
        const spike = this.simulationEnabled && Math.random() < 0.08 ? randomBetween(150, 700) : 0;
        const latencyMs = clamp(baseLatency + spike, 2, 999);

        const baseThroughput = isIsp ? randomBetween(90, 240) : randomBetween(300, 980);
        const throughputDrop =
          this.simulationEnabled && Math.random() < 0.06 ? randomBetween(120, 600) : 0;
        const throughputMbps = clamp(baseThroughput - throughputDrop, 5, 1200);

        const nextStatus = this.simulationEnabled ? statusFromLatency(latencyMs) : node.status;
        const statusChanged = nextStatus !== node.status;

        node.latencyMs = Math.round(latencyMs);
        node.throughputMbps = Math.round(throughputMbps);
        node.status = nextStatus;
        node.lastUpdatedAt = ts;

        if (this.simulationEnabled && statusChanged) {
          this.addLog({
            severity: severityForStatus(nextStatus),
            source: node.name,
            message:
              nextStatus === "down"
                ? "Node down (heartbeat missed)."
                : nextStatus === "degraded"
                  ? "Health degraded (latency threshold exceeded)."
                  : "Node recovered (health green).",
          });
        }
      }

      for (const isp of this.isps) {
        const baseLatency = isp.id === "starlink" ? randomBetween(55, 160) : randomBetween(80, 230);
        const spike = this.simulationEnabled && Math.random() < 0.07 ? randomBetween(120, 520) : 0;
        const latencyMs = clamp(baseLatency + spike, 20, 999);

        const baseThroughput =
          isp.id === "starlink" ? randomBetween(120, 260) : randomBetween(70, 200);
        const dip = this.simulationEnabled && Math.random() < 0.06 ? randomBetween(30, 160) : 0;
        const throughputMbps = clamp(baseThroughput - dip, 10, 999);

        const nextStatus = this.simulationEnabled ? statusFromLatency(latencyMs) : isp.status;
        isp.latencyMs = Math.round(latencyMs);
        isp.throughputMbps = Math.round(throughputMbps);
        isp.status = nextStatus;

        const history = this.ispHistory[isp.id];
        history.latency.push({ ts, value: isp.latencyMs });
        history.throughput.push({ ts, value: isp.throughputMbps });
        if (history.latency.length > 30) history.latency.shift();
        if (history.throughput.length > 30) history.throughput.shift();
      }

      if (this.hasCritical) {
        const affected = this.downNodes.map((n) => n.id);
        if (
          !this.criticalAlert ||
          affected.join(",") !== this.criticalAlert.affectedNodeIds.join(",")
        ) {
          this.criticalAlert = {
            ts,
            title: "Critical: Node Offline",
            details: "One or more core nodes are reporting DOWN. Immediate attention required.",
            affectedNodeIds: affected,
          };
        }
      } else if (this.criticalAlert) {
        this.criticalAlert = null;
      }
    },
    simulateOneShot() {
      const ts = now();
      const candidates: NodeStatus[] = ["up", "degraded", "down"];
      for (const node of this.nodes) {
        const forced = pick(candidates);
        node.status = forced;
        node.latencyMs =
          forced === "down"
            ? 999
            : forced === "degraded"
              ? 260
              : Math.round(randomBetween(8, 60));
        node.throughputMbps =
          forced === "down"
            ? 0
            : forced === "degraded"
              ? Math.round(randomBetween(30, 120))
              : Math.round(randomBetween(300, 980));
        node.lastUpdatedAt = ts;
      }
      this.addLog({
        severity: "info",
        source: "Simulation",
        message: "Simulation burst: randomized node health.",
      });
    },
  },
});

