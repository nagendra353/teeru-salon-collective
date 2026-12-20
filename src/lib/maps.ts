/** Build a provider-independent search link for a salon location. */
export function salonMapsUrl(parts: Array<string | null | undefined>) {
  const query = parts
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .map((part) => part.trim())
    .join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
