
export type StatusType = 'NOMINAL' | 'DEGRADED' | 'CRITICAL' | 'ELEVATED' | 'BASELINE' | 'GREEN' | 'AMBER' | 'RED' | 'ACTIVE' | 'PENDING' | 'PASS' | 'COMPLETE' | 'IN REVIEW' | 'OPEN' | 'CLOSED' | 'VALIDATED';
export type PriorityType = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface GIENDomain {
  id: string;
  name: string;
  status: StatusType;
  lastVerified: string;
  sparkline: number[];
}

export interface RecommendedAction {
  id: string;
  priority: PriorityType;
  text: string;
  assignee: string;
}

export interface Metric {
  name: string;
  value: string | number;
  change: string | number;
  status: StatusType;
  threshold?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
