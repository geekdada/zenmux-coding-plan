import { Color } from "@raycast/api";

export function extractCtoken(cookies: string): string {
  const match = cookies.match(/ctoken=([^;]+)/);
  if (!match) {
    throw new Error("ctoken not found in cookies");
  }
  return match[1];
}

export function formatPeriodLabel(periodType: string): string {
  switch (periodType) {
    case "week":
      return "Weekly Usage";
    case "hour_5":
      return "5-Hour Usage";
    default:
      return periodType;
  }
}

export function formatTimeRemaining(endTime: string): string {
  const end = new Date(endTime).getTime();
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
