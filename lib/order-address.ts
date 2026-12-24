export function orderDestination(address: unknown, fallback?: string | null): string {
  if (address && typeof address === "object" && !Array.isArray(address)) {
    const fields = address as Record<string, unknown>;
    const parts = [fields.city, fields.state]
      .filter((part): part is string => typeof part === "string" && Boolean(part.trim()))
      .map((part) => part.trim());
    if (parts.length) return parts.join(", ");
  }
  return fallback || "Not provided";
}
