export type HealthStatus = 'ok';

export interface HealthPayload {
  status: HealthStatus;
  service: string;
  timestamp: string;
}
