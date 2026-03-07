export interface Preferences {
  cookies: string;
}

export interface UsageItem {
  tierCode: string;
  periodType: string;
  periodDuration: number;
  cycleStartTime: string;
  cycleEndTime: string;
  usedRate: number;
  quotaStatus: string;
  status: string;
  ext: Record<string, unknown>;
}

export interface UsageResponse {
  success: boolean;
  data: UsageItem[];
}

export interface Subscription {
  price: number;
  startedAt: string;
  expiredAt: string;
  status: string;
  planKey: string;
  period_quota: number;
  name: string;
  desc: string;
}

export interface SubscriptionResponse {
  success: boolean;
  data: Subscription;
}
