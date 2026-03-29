import { Action, ActionPanel, Color, Icon, List, getPreferenceValues } from "@raycast/api";
import { getProgressIcon, useFetch } from "@raycast/utils";
import { MonthlyQuota, Preferences, RollingQuota, SubscriptionDetailResponse } from "./types";
import {
  formatDateTime,
  formatNumber,
  formatPercentage,
  formatTimeRemaining,
  formatUsd,
  getAccountStatusColor,
  getUsageColor,
} from "./utils";

const endpoint = "https://zenmux.ai/api/v1/management/subscription/detail";

export default function ViewUsage() {
  const { managementApiKey } = getPreferenceValues<Preferences>();
  const { isLoading, data, revalidate, error } = useFetch<SubscriptionDetailResponse>(endpoint, {
    headers: {
      Authorization: `Bearer ${managementApiKey}`,
    },
  });
  const detail = data?.success ? data.data : undefined;

  const actions = (
    <ActionPanel>
      <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={revalidate} />
      <Action.OpenInBrowser title="Open ZenMux Console" url="https://zenmux.ai/console" />
    </ActionPanel>
  );

  function renderRollingQuotaDetail(quota: RollingQuota) {
    const usageColor = getUsageColor(quota.usage_percentage);
    return (
      <List.Item.Detail
        metadata={
          <List.Item.Detail.Metadata>
            <List.Item.Detail.Metadata.TagList title="Usage">
              <List.Item.Detail.Metadata.TagList.Item
                text={formatPercentage(quota.usage_percentage)}
                color={usageColor}
              />
            </List.Item.Detail.Metadata.TagList>
            <List.Item.Detail.Metadata.Label title="Resets At" text={formatDateTime(quota.resets_at)} />
            <List.Item.Detail.Metadata.Label title="Time Remaining" text={formatTimeRemaining(quota.resets_at)} />
            <List.Item.Detail.Metadata.Separator />
            <List.Item.Detail.Metadata.Label title="Used Flows" text={formatNumber(quota.used_flows)} />
            <List.Item.Detail.Metadata.Label title="Remaining Flows" text={formatNumber(quota.remaining_flows)} />
            <List.Item.Detail.Metadata.Label title="Max Flows" text={formatNumber(quota.max_flows)} />
            <List.Item.Detail.Metadata.Separator />
            <List.Item.Detail.Metadata.Label title="Value Used" text={formatUsd(quota.used_value_usd)} />
            <List.Item.Detail.Metadata.Label title="Value Limit" text={formatUsd(quota.max_value_usd)} />
          </List.Item.Detail.Metadata>
        }
      />
    );
  }

  function renderMonthlyQuotaDetail(quota: MonthlyQuota) {
    return (
      <List.Item.Detail
        metadata={
          <List.Item.Detail.Metadata>
            <List.Item.Detail.Metadata.Label title="Max Flows" text={formatNumber(quota.max_flows)} />
            <List.Item.Detail.Metadata.Label title="Value Limit" text={formatUsd(quota.max_value_usd)} />
          </List.Item.Detail.Metadata>
        }
      />
    );
  }

  function renderPlanDetail() {
    if (!detail) return undefined;
    return (
      <List.Item.Detail
        metadata={
          <List.Item.Detail.Metadata>
            <List.Item.Detail.Metadata.TagList title="Tier">
              <List.Item.Detail.Metadata.TagList.Item text={detail.plan.tier.toUpperCase()} color={Color.Purple} />
            </List.Item.Detail.Metadata.TagList>
            <List.Item.Detail.Metadata.Label title="Price" text={formatUsd(detail.plan.amount_usd)} />
            <List.Item.Detail.Metadata.Label title="Billing Interval" text={detail.plan.interval} />
            <List.Item.Detail.Metadata.Separator />
            <List.Item.Detail.Metadata.Label title="Expires At" text={formatDateTime(detail.plan.expires_at)} />
            <List.Item.Detail.Metadata.Label
              title="Time Remaining"
              text={formatTimeRemaining(detail.plan.expires_at)}
            />
            <List.Item.Detail.Metadata.Separator />
            <List.Item.Detail.Metadata.Label title="Currency" text={detail.currency.toUpperCase()} />
            <List.Item.Detail.Metadata.Label title="Base Cost per Flow" text={formatUsd(detail.base_usd_per_flow, 5)} />
            <List.Item.Detail.Metadata.Label
              title="Effective Cost per Flow"
              text={formatUsd(detail.effective_usd_per_flow, 5)}
            />
            <List.Item.Detail.Metadata.Separator />
            <List.Item.Detail.Metadata.TagList title="Account Status">
              <List.Item.Detail.Metadata.TagList.Item
                text={detail.account_status}
                color={getAccountStatusColor(detail.account_status)}
              />
            </List.Item.Detail.Metadata.TagList>
          </List.Item.Detail.Metadata>
        }
      />
    );
  }

  return (
    <List isLoading={isLoading} isShowingDetail>
      {error && !detail && (
        <List.EmptyView
          title="Failed to fetch subscription detail"
          description={error.message}
          icon={{ source: Icon.ExclamationMark, tintColor: Color.Red }}
        />
      )}
      {!error && data && !data.success && (
        <List.EmptyView
          title="Failed to fetch subscription detail"
          description="ZenMux API returned an unsuccessful response."
          icon={{ source: Icon.ExclamationMark, tintColor: Color.Red }}
        />
      )}
      {detail && (
        <>
          <List.Section title="Quotas">
            <List.Item
              icon={getProgressIcon(
                detail.quota_5_hour.usage_percentage,
                getUsageColor(detail.quota_5_hour.usage_percentage),
              )}
              title="5-Hour Rolling"
              accessories={[
                {
                  tag: {
                    value: formatPercentage(detail.quota_5_hour.usage_percentage),
                    color: getUsageColor(detail.quota_5_hour.usage_percentage),
                  },
                },
              ]}
              detail={renderRollingQuotaDetail(detail.quota_5_hour)}
              actions={actions}
            />
            <List.Item
              icon={getProgressIcon(
                detail.quota_7_day.usage_percentage,
                getUsageColor(detail.quota_7_day.usage_percentage),
              )}
              title="7-Day Rolling"
              accessories={[
                {
                  tag: {
                    value: formatPercentage(detail.quota_7_day.usage_percentage),
                    color: getUsageColor(detail.quota_7_day.usage_percentage),
                  },
                },
              ]}
              detail={renderRollingQuotaDetail(detail.quota_7_day)}
              actions={actions}
            />
            <List.Item
              icon={Icon.Calendar}
              title="Monthly"
              accessories={[{ text: `${formatNumber(detail.quota_monthly.max_flows)} flows` }]}
              detail={renderMonthlyQuotaDetail(detail.quota_monthly)}
              actions={actions}
            />
          </List.Section>
          <List.Section title="Account">
            <List.Item
              icon={Icon.Tag}
              title="Subscription Plan"
              accessories={[{ tag: { value: detail.plan.tier.toUpperCase(), color: Color.Purple } }]}
              detail={renderPlanDetail()}
              actions={actions}
            />
          </List.Section>
        </>
      )}
    </List>
  );
}
