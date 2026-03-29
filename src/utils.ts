import { Color } from "@raycast/api";

export function formatDateTime(value: string | null): string {
  if (!value) return "N/A";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatUsd(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value >= 1 ? 2 : 0,
    maximumFractionDigits,
  }).format(value);
}

export function formatTimeRemaining(endTime: string | null): string {
  if (!endTime) return "N/A";

  const end = new Date(endTime).getTime();
  if (Number.isNaN(end)) return "Unknown";

  const now = Date.now();
  const diff = end - now;

  if (diff <= 0) return "Expired";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours > 0 ? `${days}d ${remainingHours}h remaining` : `${days}d remaining`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }

  return `${minutes}m remaining`;
}

export function getUsageColor(rate: number): Color {
  if (rate >= 0.8) return Color.Red;
  if (rate >= 0.5) return Color.Yellow;
  return Color.Green;
}

export function getAccountStatusColor(status: string): Color {
  switch (status) {
    case "healthy":
      return Color.Green;
    case "monitored":
      return Color.Yellow;
    case "abusive":
    case "suspended":
    case "banned":
      return Color.Red;
    default:
      return Color.SecondaryText;
  }
}
