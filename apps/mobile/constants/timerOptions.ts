import type {TimerVisualMode} from "@visualtimer/shared";

export const VISUAL_MODE_OPTIONS: Array<{
  label: string;
  value: TimerVisualMode;
}> = [
  {label: "Linear", value: "linear"},
  {label: "Circular", value: "circular"},
  {label: "Ring", value: "ring"},
  {label: "Radial", value: "radial"},
];

export const HOUR_OPTIONS = Array.from({length: 100}, (_, i) => String(i));
export const MINUTE_OPTIONS = Array.from({length: 60}, (_, i) => String(i));
export const SECOND_OPTIONS = Array.from({length: 60}, (_, i) => String(i));

export const COLOR_OPTIONS = [
  "#22c55e",
  "#84cc16",
  "#eab308",
  "#f97316",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
  "#6366f1",
  "#3b82f6",
  "#06b6d4",
  "#10b981",
  "#f8fafc",
  "#94a3b8",
  "#6b7280",
  "#374151",
  "#111827",
];

export const PALETTE_OPTIONS: Array<{
  id: string;
  label: string;
  colors: string[];
}> = [
  {id: "default", label: "Default", colors: COLOR_OPTIONS},
  {
    id: "spring-time",
    label: "Spring Time",
    colors: [
      "#fff1f2",
      "#ffe4e6",
      "#ffd6a5",
      "#fde68a",
      "#fef08a",
      "#ecfccb",
      "#d9f99d",
      "#bbf7d0",
      "#a7f3d0",
      "#99f6e4",
      "#a5f3fc",
      "#bfdbfe",
      "#c7d2fe",
      "#ddd6fe",
      "#e9d5ff",
      "#f5d0fe",
    ],
  },
  {
    id: "summer",
    label: "Summer",
    colors: [
      "#ff5a5f",
      "#ff7f50",
      "#ff9f1c",
      "#ffbf69",
      "#ffd166",
      "#f4d35e",
      "#2ec4b6",
      "#00c2a8",
      "#06d6a0",
      "#00bcd4",
      "#4cc9f0",
      "#4895ef",
      "#4361ee",
      "#3f37c9",
      "#7209b7",
      "#b5179e",
    ],
  },
  {
    id: "autumn",
    label: "Autumn",
    colors: [
      "#fff7ed",
      "#ffedd5",
      "#fed7aa",
      "#fdba74",
      "#fb923c",
      "#ea580c",
      "#c2410c",
      "#9a3412",
      "#7c2d12",
      "#78350f",
      "#6f4e37",
      "#5c4033",
      "#4b3621",
      "#3f2a14",
      "#2f1f0f",
      "#1c1309",
    ],
  },
  {
    id: "winter",
    label: "Winter",
    colors: [
      "#f5fbff",
      "#edf7ff",
      "#dbeafe",
      "#c6dcf5",
      "#aaccee",
      "#8dbce6",
      "#70abd9",
      "#5aa9e6",
      "#3f8fd2",
      "#2b7bbf",
      "#1f6aa5",
      "#1a5a8c",
      "#164a73",
      "#123a5a",
      "#0f2f49",
      "#081a29",
    ],
  },
  {
    id: "earth-tones",
    label: "Earth Tones",
    colors: [
      "#f7efe5",
      "#e7d7c1",
      "#d9c5a1",
      "#c8ad7f",
      "#b08d57",
      "#9c7a4d",
      "#8b6b43",
      "#7a5c38",
      "#6a4f33",
      "#5c4330",
      "#4f392b",
      "#433026",
      "#372821",
      "#2d211c",
      "#241a16",
      "#1a130f",
    ],
  },
  {
    id: "neon",
    label: "Neon",
    colors: [
      "#ff355e",
      "#ff6037",
      "#ff9933",
      "#ffcc33",
      "#ccff00",
      "#66ff66",
      "#00ff99",
      "#00ffcc",
      "#00e5ff",
      "#33ccff",
      "#6699ff",
      "#9966ff",
      "#cc33ff",
      "#ff33cc",
      "#ff1493",
      "#ff006e",
    ],
  },
  {
    id: "pastelles",
    label: "Pastelles",
    colors: [
      "#fff0f6",
      "#ffecf2",
      "#ffe8cc",
      "#fff4cc",
      "#f3f9d2",
      "#e6f7d4",
      "#d9f2e6",
      "#d7f3f7",
      "#d6ecff",
      "#dcdcff",
      "#e8dcff",
      "#f0d9ff",
      "#f7d9f7",
      "#ffd9ec",
      "#ffdede",
      "#fbe4d8",
    ],
  },
];

export type DurationPickerTarget =
  | "newDuration"
  | "newWarning"
  | "presetWarning";
export type FillBehavior = "tick" | "smooth";
export type ColorPickerTarget =
  | "presetPrimary"
  | "presetSecondary"
  | "newPrimary"
  | "newSecondary";
export type TextEntryTarget = "newLabel" | "customColor";
