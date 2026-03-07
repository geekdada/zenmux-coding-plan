import { Action, ActionPanel, Color, Icon, List, getPreferenceValues } from "@raycast/api";
import { useFetch, getProgressIcon } from "@raycast/utils";
import { Preferences, SubscriptionResponse, UsageResponse } from "./types";
import { extractCtoken, formatPeriodLabel, formatTimeRemaining, getUsageColor } from "./utils";

export default function ViewUsage() {
  const { cookies } = getPreferenceValues<Preferences>();
  const ctoken = extractCtoken(cookies);
  const baseUrl = "https://zenmux.ai/api/subscription";
  const headers = { Cookie: cookies };

  const {
    isLoading: subLoading,
    data: subData,
    revalidate: subRevalidate,
  } = useFetch<SubscriptionResponse>(`${baseUrl}/get_current?ctoken=${encodeURIComponent(ctoken)}`, { headers });

  const {
    isLoading: usageLoading,
    data: usageData,
    revalidate: usageRevalidate,
    error,
  } = useFetch<UsageResponse>(`${baseUrl}/get_current_usage?ctoken=${encodeURIComponent(ctoken)}`, { headers });

  const isLoading = subLoading || usageLoading;
  const sub = subData?.data;

  function revalidateAll() {
    subRevalidate();
    usageRevalidate();
  }

  const refreshAction = (
    <ActionPanel>
      <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={revalidateAll} />
    </ActionPanel>
  );

  return (
    <List isLoading={isLoading}>
      {error && (
        <List.EmptyView
          title="Failed to fetch usage"
          description={error.message}
          icon={{ source: Icon.ExclamationMark, tintColor: Color.Red }}
        />
      )}
      {sub && (
        <List.Section title="Subscription">
          <List.Item
            icon={Icon.CreditCard}
            title={sub.name}
            subtitle={sub.desc}
            accessories={[
              { text: `$${sub.price}/mo` },
              {
                tag: {
                  value: sub.status === "ACTIVE" ? "Active" : sub.status,
                  color: sub.status === "ACTIVE" ? Color.Green : Color.SecondaryText,
                },
              },
            ]}
            actions={refreshAction}
          />
          <List.Item
            icon={Icon.Calendar}
            title="Billing Period"
            subtitle={`${new Date(sub.startedAt).toLocaleDateString()} — ${new Date(sub.expiredAt).toLocaleDateString()}`}
            accessories={[{ text: formatTimeRemaining(sub.expiredAt) }]}
            actions={refreshAction}
          />
        </List.Section>
      )}
      {usageData && (
        <List.Section title="Usage">
          {usageData.data.map((item, index) => {
            const usagePercent = (item.usedRate * 100).toFixed(1);
            const color = getUsageColor(item.usedRate);

            return (
              <List.Item
                key={index}
                icon={getProgressIcon(item.usedRate, color)}
                title={formatPeriodLabel(item.periodType)}
                accessories={[
                  { text: formatTimeRemaining(item.cycleEndTime) },
                  { tag: { value: `Used ${usagePercent}%`, color } },
                ]}
                actions={refreshAction}
              />
            );
          })}
        </List.Section>
      )}
    </List>
  );
}
