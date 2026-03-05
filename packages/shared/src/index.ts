export type TimerPreset = {
  id: string;
  label: string;
  totalSeconds: number;
  primaryColor: string;
  secondaryColor: string;
  warningSeconds: number;
  fillBehavior: "tick" | "smooth";
};

export type TimerPhase = "idle" | "running" | "paused" | "complete";

export type TimerState = {
  preset: TimerPreset;
  remainingSeconds: number;
  phase: TimerPhase;
};

export type TimerFillSegments = {
  progressRatio: number;
  primaryRatio: number;
  secondaryRatio: number;
};

export type TimerVisualMode = "linear" | "circular" | "ring" | "radial";

export const DEFAULT_PRIMARY_COLOR = "#22c55e";
export const DEFAULT_SECONDARY_COLOR = "#ef4444";

export const DEFAULT_PRESETS: TimerPreset[] = [
  {
    id: "test-30",
    label: "Test 30 sec",
    totalSeconds: 30,
    primaryColor: DEFAULT_PRIMARY_COLOR,
    secondaryColor: DEFAULT_SECONDARY_COLOR,
    warningSeconds: 5,
    fillBehavior: "tick",
  },
  {
    id: "short-break",
    label: "Short Break 5 min",
    totalSeconds: 5 * 60,
    primaryColor: DEFAULT_PRIMARY_COLOR,
    secondaryColor: DEFAULT_SECONDARY_COLOR,
    warningSeconds: 60,
    fillBehavior: "tick",
  },
  {
    id: "long-break",
    label: "Long Break 15 min",
    totalSeconds: 15 * 60,
    primaryColor: DEFAULT_PRIMARY_COLOR,
    secondaryColor: DEFAULT_SECONDARY_COLOR,
    warningSeconds: 5 * 60,
    fillBehavior: "tick",
  },
  {
    id: "focus-25",
    label: "Focus 25 min",
    totalSeconds: 25 * 60,
    primaryColor: DEFAULT_PRIMARY_COLOR,
    secondaryColor: DEFAULT_SECONDARY_COLOR,
    warningSeconds: 5 * 60,
    fillBehavior: "tick",
  },
];

export function getDefaultWarningThresholdSeconds(
  totalSeconds: number,
): number {
  if (totalSeconds === 30) {
    return 5;
  }

  if (totalSeconds === 5 * 60) {
    return 60;
  }

  return totalSeconds <= 10 * 60 ? 2 * 60 : 5 * 60;
}

export function normalizeTimerPreset(
  preset: Pick<TimerPreset, "id" | "label" | "totalSeconds"> &
    Partial<
      Pick<
        TimerPreset,
        "primaryColor" | "secondaryColor" | "warningSeconds" | "fillBehavior"
      >
    >,
): TimerPreset {
  const totalSeconds = Math.max(1, Math.floor(preset.totalSeconds));
  const fallbackWarningSeconds =
    getDefaultWarningThresholdSeconds(totalSeconds);
  const warningSeconds = Number.isFinite(preset.warningSeconds)
    ? Math.max(
        0,
        Math.min(totalSeconds, Math.floor(preset.warningSeconds ?? 0)),
      )
    : Math.min(totalSeconds, fallbackWarningSeconds);

  return {
    id: preset.id,
    label: preset.label,
    totalSeconds,
    primaryColor: preset.primaryColor ?? DEFAULT_PRIMARY_COLOR,
    secondaryColor: preset.secondaryColor ?? DEFAULT_SECONDARY_COLOR,
    warningSeconds,
    fillBehavior: preset.fillBehavior === "smooth" ? "smooth" : "tick",
  };
}

export function createInitialTimerState(preset: TimerPreset): TimerState {
  return {
    preset,
    remainingSeconds: preset.totalSeconds,
    phase: "idle",
  };
}

export function getProgressRatio(state: TimerState): number {
  if (state.preset.totalSeconds <= 0) {
    return 0;
  }

  return (
    (state.preset.totalSeconds - state.remainingSeconds) /
    state.preset.totalSeconds
  );
}

export function formatSeconds(totalSeconds: number): string {
  const bounded = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(bounded / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (bounded % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function getDangerThresholdSeconds(totalSeconds: number): number {
  return getDefaultWarningThresholdSeconds(totalSeconds);
}

export function getTimerColor(state: TimerState): string {
  return state.remainingSeconds <= state.preset.warningSeconds
    ? state.preset.secondaryColor
    : state.preset.primaryColor;
}

export function getTimerFillSegments(state: TimerState): TimerFillSegments {
  const totalSeconds = Math.max(1, state.preset.totalSeconds);
  const elapsedSeconds = Math.max(
    0,
    Math.min(totalSeconds, totalSeconds - state.remainingSeconds),
  );
  const dangerSeconds = Math.min(
    totalSeconds,
    Math.max(0, Math.min(totalSeconds, state.preset.warningSeconds)),
  );
  const safeSeconds = Math.max(0, totalSeconds - dangerSeconds);

  const primaryElapsedSeconds = Math.min(elapsedSeconds, safeSeconds);
  const secondaryElapsedSeconds = Math.max(0, elapsedSeconds - safeSeconds);

  return {
    progressRatio: elapsedSeconds / totalSeconds,
    primaryRatio: primaryElapsedSeconds / totalSeconds,
    secondaryRatio: secondaryElapsedSeconds / totalSeconds,
  };
}
