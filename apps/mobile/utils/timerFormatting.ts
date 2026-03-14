export function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(normalized) ? normalized.toLowerCase() : null;
}

export function getPresetDisplayName(label: string): string {
  return label.replace(/\s+\d+\s*(min|sec)$/i, "").trim();
}

export function formatClockMinutesSeconds(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}
