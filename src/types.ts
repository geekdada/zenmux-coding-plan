export interface Preferences {
  managementApiKey: string;
}

export interface SubscriptionPlan {
  tier: string;
  amount_usd: number;
  interval: string;
  expires_at: string;
}

export interface RollingQuota {
  usage_percentage: number;
  resets_at: string | null;
  max_flows: number;
  used_flows: number;
  remaining_flows: number;
  used_value_usd: number;
  max_value_usd: number;
}

export interface MonthlyQuota {
  max_flows: number;
  max_value_usd: number;
}

export interface SubscriptionDetail {
  plan: SubscriptionPlan;
  currency: string;
  base_usd_per_flow: number;
  effective_usd_per_flow: number;
  account_status: string;
  quota_5_hour: RollingQuota;
  quota_7_day: RollingQuota;
  quota_monthly: MonthlyQuota;
}

export interface SubscriptionDetailResponse {
  success: boolean;
  data: SubscriptionDetail;
}
