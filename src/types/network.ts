export type NodeStatus = "up" | "degraded" | "down";
export type Severity = "critical" | "warning" | "info";

export interface NetworkNode {
  id: string;
  name: string;
  location?: string;
  status: NodeStatus;
  latencyMs: number;
  throughputMbps: number;
  lastUpdatedAt: number;
}

export interface IspLink {
  id: "starlink" | "mtn";
  name: string;
  status: NodeStatus;
  latencyMs: number;
  throughputMbps: number;
  isPrimary: boolean;
}

export interface EventLogItem {
  id: string;
  ts: number;
  severity: Severity;
  source: string;
  message: string;
}

export interface CriticalAlert {
  ts: number;
  title: string;
  details: string;
  affectedNodeIds: string[];
}

