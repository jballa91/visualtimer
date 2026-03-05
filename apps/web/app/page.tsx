"use client";

import {useEffect, useMemo, useRef, useState} from "react";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_PRESETS,
  DEFAULT_SECONDARY_COLOR,
  createInitialTimerState,
  formatSeconds,
  getTimerFillSegments,
  normalizeTimerPreset,
  type TimerPreset,
  type TimerState,
  type TimerVisualMode,
} from "@visualtimer/shared";

const VISUAL_MODE_KEY = "visualtimer.visualMode";
const PRESET_ID_KEY = "visualtimer.presetId";
const DURATION_SECONDS_KEY = "visualtimer.durationSeconds";
const PRESETS_KEY = "visualtimer.presets";
const FILL_BEHAVIOR_KEY = "visualtimer.fillBehavior";
const CUSTOM_COLORS_KEY = "visualtimer.customColors";
const HIDDEN_COLORS_KEY = "visualtimer.hiddenColors";
const DEFAULT_PALETTE_KEY = "visualtimer.defaultPalette";
const COLOR_OPTIONS = [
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
const PALETTE_OPTIONS: Array<{id: string; label: string; colors: string[]}> = [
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

type FillBehavior = "tick" | "smooth";

function isHexColor(value: string | null): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return isHexColor(normalized) ? normalized.toLowerCase() : null;
}

function getNextState(state: TimerState): TimerState {
  if (state.remainingSeconds <= 1) {
    return {...state, remainingSeconds: 0, phase: "complete"};
  }

  return {
    ...state,
    remainingSeconds: state.remainingSeconds - 1,
    phase: "running",
  };
}

function getPresetDisplayName(label: string): string {
  return label.replace(/\s+\d+\s*(min|sec)$/i, "").trim();
}

export default function HomePage() {
  const [presets, setPresets] = useState<TimerPreset[]>(DEFAULT_PRESETS);
  const [preset, setPreset] = useState<TimerPreset>(DEFAULT_PRESETS[0]);
  const [visualMode, setVisualMode] = useState<TimerVisualMode>("linear");
  const [showSettings, setShowSettings] = useState(false);
  const [showAddPresetForm, setShowAddPresetForm] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newHours, setNewHours] = useState("0");
  const [newMinutes, setNewMinutes] = useState("5");
  const [newSeconds, setNewSeconds] = useState("0");
  const [newWarningMinutes, setNewWarningMinutes] = useState("1");
  const [newWarningSeconds, setNewWarningSeconds] = useState("0");
  const [newFillBehavior, setNewFillBehavior] = useState<FillBehavior>("tick");
  const [newPrimaryColor, setNewPrimaryColor] = useState(DEFAULT_PRIMARY_COLOR);
  const [newSecondaryColor, setNewSecondaryColor] = useState(
    DEFAULT_SECONDARY_COLOR,
  );
  const [customColors, setCustomColors] = useState<string[]>([]);
  const [hiddenColors, setHiddenColors] = useState<string[]>([]);
  const [selectedDefaultPaletteId, setSelectedDefaultPaletteId] =
    useState("default");
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [presetCustomColorDraft, setPresetCustomColorDraft] = useState("");
  const [newCustomColorDraft, setNewCustomColorDraft] = useState("");
  const [fillBehavior, setFillBehavior] = useState<FillBehavior>("tick");
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [animatedRemainingSeconds, setAnimatedRemainingSeconds] = useState(
    DEFAULT_PRESETS[0].totalSeconds,
  );
  const [timer, setTimer] = useState<TimerState>(
    createInitialTimerState(DEFAULT_PRESETS[0]),
  );
  const lastTimerStepAtRef = useRef<number>(Date.now());

  useEffect(() => {
    const stored = window.localStorage.getItem(VISUAL_MODE_KEY);
    const storedPresetId = window.localStorage.getItem(PRESET_ID_KEY);
    const storedDurationRaw = window.localStorage.getItem(DURATION_SECONDS_KEY);
    const storedPresetsRaw = window.localStorage.getItem(PRESETS_KEY);
    const storedFillBehavior = window.localStorage.getItem(FILL_BEHAVIOR_KEY);
    const storedCustomColorsRaw =
      window.localStorage.getItem(CUSTOM_COLORS_KEY);
    const storedHiddenColorsRaw =
      window.localStorage.getItem(HIDDEN_COLORS_KEY);
    const storedDefaultPaletteId =
      window.localStorage.getItem(DEFAULT_PALETTE_KEY);
    const storedDuration = storedDurationRaw
      ? Number.parseInt(storedDurationRaw, 10)
      : NaN;
    const parsedPresets = (() => {
      if (!storedPresetsRaw) {
        return DEFAULT_PRESETS;
      }

      try {
        const value = JSON.parse(storedPresetsRaw);
        if (!Array.isArray(value)) {
          return DEFAULT_PRESETS;
        }

        const valid = value.filter(
          (
            item,
          ): item is Pick<TimerPreset, "id" | "label" | "totalSeconds"> &
            Partial<
              Pick<
                TimerPreset,
                | "primaryColor"
                | "secondaryColor"
                | "warningSeconds"
                | "fillBehavior"
              >
            > =>
            typeof item?.id === "string" &&
            typeof item?.label === "string" &&
            typeof item?.totalSeconds === "number",
        );

        return valid.length > 0
          ? valid.map((item) => normalizeTimerPreset(item))
          : DEFAULT_PRESETS;
      } catch {
        return DEFAULT_PRESETS;
      }
    })();

    if (
      stored === "linear" ||
      stored === "circular" ||
      stored === "ring" ||
      stored === "radial"
    ) {
      setVisualMode(stored);
    }

    setPresets(parsedPresets);

    if (storedCustomColorsRaw) {
      try {
        const parsed = JSON.parse(storedCustomColorsRaw);
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map((item) =>
              typeof item === "string" ? normalizeHexColor(item) : null,
            )
            .filter((item): item is string => Boolean(item));
          setCustomColors(Array.from(new Set(normalized)));
        }
      } catch {
        setCustomColors([]);
      }
    }

    if (
      storedDefaultPaletteId &&
      PALETTE_OPTIONS.some((palette) => palette.id === storedDefaultPaletteId)
    ) {
      setSelectedDefaultPaletteId(storedDefaultPaletteId);
    }

    if (storedHiddenColorsRaw) {
      try {
        const parsed = JSON.parse(storedHiddenColorsRaw);
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map((item) =>
              typeof item === "string" ? normalizeHexColor(item) : null,
            )
            .filter((item): item is string => Boolean(item));
          setHiddenColors(Array.from(new Set(normalized)));
        }
      } catch {
        setHiddenColors([]);
      }
    }

    const presetById = parsedPresets.find((item) => item.id === storedPresetId);
    const presetByDuration = Number.isFinite(storedDuration)
      ? parsedPresets.find((item) => item.totalSeconds === storedDuration)
      : undefined;
    const restoredPreset = presetById ?? presetByDuration ?? parsedPresets[0];

    if (restoredPreset) {
      setPreset(restoredPreset);
      setTimer(createInitialTimerState(restoredPreset));
      setAnimatedRemainingSeconds(restoredPreset.totalSeconds);
      setFillBehavior(
        restoredPreset.fillBehavior ??
          (storedFillBehavior === "smooth" ? "smooth" : "tick"),
      );
    }

    setStorageLoaded(true);
  }, []);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(VISUAL_MODE_KEY, visualMode);
  }, [storageLoaded, visualMode]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  }, [storageLoaded, presets]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(
      CUSTOM_COLORS_KEY,
      JSON.stringify(customColors),
    );
  }, [customColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(
      HIDDEN_COLORS_KEY,
      JSON.stringify(hiddenColors),
    );
  }, [hiddenColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(DEFAULT_PALETTE_KEY, selectedDefaultPaletteId);
  }, [selectedDefaultPaletteId, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(PRESET_ID_KEY, preset.id);
    window.localStorage.setItem(
      DURATION_SECONDS_KEY,
      String(preset.totalSeconds),
    );
  }, [storageLoaded, preset.id, preset.totalSeconds]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    window.localStorage.setItem(FILL_BEHAVIOR_KEY, fillBehavior);
  }, [storageLoaded, fillBehavior]);

  useEffect(() => {
    if (timer.phase !== "running") {
      return;
    }

    lastTimerStepAtRef.current = Date.now();

    const id = window.setInterval(() => {
      setTimer((current) => {
        if (current.phase !== "running") {
          return current;
        }

        lastTimerStepAtRef.current = Date.now();
        return getNextState(current);
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [timer.phase]);

  useEffect(() => {
    if (fillBehavior !== "smooth" || timer.phase !== "running") {
      setAnimatedRemainingSeconds(timer.remainingSeconds);
      return;
    }

    const id = window.setInterval(() => {
      const now = Date.now();
      const normalizedElapsedSinceStep = Math.max(
        0,
        Math.min(1, (now - lastTimerStepAtRef.current) / 1000),
      );
      const target = Math.max(
        0,
        timer.remainingSeconds - normalizedElapsedSinceStep * 0.999,
      );
      setAnimatedRemainingSeconds(target);
    }, 16);

    return () => window.clearInterval(id);
  }, [fillBehavior, timer.phase, timer.remainingSeconds]);

  const segments = useMemo(
    () =>
      getTimerFillSegments({
        ...timer,
        remainingSeconds:
          fillBehavior === "smooth"
            ? animatedRemainingSeconds
            : timer.remainingSeconds,
      }),
    [animatedRemainingSeconds, fillBehavior, timer],
  );
  const totalSeconds = Math.max(1, timer.preset.totalSeconds);
  const warningSeconds = Math.max(
    0,
    Math.min(totalSeconds, timer.preset.warningSeconds),
  );
  const warningStartRatio = (totalSeconds - warningSeconds) / totalSeconds;
  const isInWarningZone = timer.remainingSeconds <= warningSeconds;
  const lockedPrimaryRatio = isInWarningZone
    ? warningStartRatio
    : segments.progressRatio;
  const lockedSecondaryRatio = isInWarningZone
    ? Math.max(0, segments.progressRatio - warningStartRatio)
    : 0;

  const activeDefaultPalette = useMemo(
    () =>
      PALETTE_OPTIONS.find(
        (palette) => palette.id === selectedDefaultPaletteId,
      ) ?? PALETTE_OPTIONS[0],
    [selectedDefaultPaletteId],
  );
  const visibleCustomColors = useMemo(
    () => customColors.filter((color) => !hiddenColors.includes(color)),
    [customColors, hiddenColors],
  );
  const visibleDefaultPaletteColors = useMemo(
    () =>
      activeDefaultPalette.colors.filter(
        (color) =>
          !hiddenColors.includes(color) && !visibleCustomColors.includes(color),
      ),
    [activeDefaultPalette.colors, hiddenColors, visibleCustomColors],
  );

  const normalizedPresetCustomColor = normalizeHexColor(presetCustomColorDraft);
  const normalizedNewCustomColor = normalizeHexColor(newCustomColorDraft);

  function rememberCustomColor(color: string) {
    const normalized = normalizeHexColor(color);
    if (!normalized || COLOR_OPTIONS.includes(normalized)) {
      return;
    }

    setCustomColors((current) => {
      if (current.includes(normalized)) {
        return current;
      }

      return [normalized, ...current];
    });

    setHiddenColors((current) => current.filter((item) => item !== normalized));
  }

  function restoreDefaultPalette() {
    setHiddenColors((current) =>
      current.filter((color) => !activeDefaultPalette.colors.includes(color)),
    );
  }

  function applyDefaultPalette(paletteId: string) {
    const palette = PALETTE_OPTIONS.find((item) => item.id === paletteId);
    if (!palette) {
      return;
    }

    setSelectedDefaultPaletteId(palette.id);
    setHiddenColors((current) =>
      current.filter((color) => !palette.colors.includes(color)),
    );
    setShowPalettePicker(false);
  }

  function onSelectPreset(nextPreset: TimerPreset) {
    setPreset(nextPreset);
    setTimer(createInitialTimerState(nextPreset));
    setFillBehavior(nextPreset.fillBehavior);
  }

  function onDeletePreset(presetId: string) {
    setPresets((current) => {
      if (current.length <= 1) {
        return current;
      }

      const deletedIndex = current.findIndex((item) => item.id === presetId);
      if (deletedIndex === -1) {
        return current;
      }

      const next = current.filter((item) => item.id !== presetId);

      if (preset.id === presetId) {
        const fallback =
          next[Math.min(deletedIndex, next.length - 1)] ?? next[0];

        if (fallback) {
          setPreset(fallback);
          setTimer(createInitialTimerState(fallback));
          setFillBehavior(fallback.fillBehavior);
        }
      }

      return next;
    });
  }

  function resetNewPresetForm() {
    setNewLabel("");
    setNewHours("0");
    setNewMinutes("5");
    setNewSeconds("0");
    setNewWarningMinutes("1");
    setNewWarningSeconds("0");
    setNewFillBehavior("tick");
    setNewCustomColorDraft("");
    setNewPrimaryColor(DEFAULT_PRIMARY_COLOR);
    setNewSecondaryColor(DEFAULT_SECONDARY_COLOR);
  }

  function onAddPreset() {
    const hours = Math.max(0, Number.parseInt(newHours || "0", 10) || 0);
    const minutes = Math.max(0, Number.parseInt(newMinutes || "0", 10) || 0);
    const seconds = Math.max(0, Number.parseInt(newSeconds || "0", 10) || 0);
    const totalSeconds = Math.max(1, hours * 3600 + minutes * 60 + seconds);
    const warningMinutes = Math.max(
      0,
      Number.parseInt(newWarningMinutes || "0", 10) || 0,
    );
    const warningSecondsPart = Math.max(
      0,
      Math.min(59, Number.parseInt(newWarningSeconds || "0", 10) || 0),
    );
    const warningSeconds = Math.max(
      0,
      Math.min(totalSeconds, warningMinutes * 60 + warningSecondsPart),
    );

    const label = newLabel.trim() || `Custom ${formatSeconds(totalSeconds)}`;
    const nextPreset = normalizeTimerPreset({
      id: `custom-${Date.now()}`,
      label,
      totalSeconds,
      primaryColor: isHexColor(newPrimaryColor)
        ? newPrimaryColor
        : DEFAULT_PRIMARY_COLOR,
      secondaryColor: isHexColor(newSecondaryColor)
        ? newSecondaryColor
        : DEFAULT_SECONDARY_COLOR,
      warningSeconds,
      fillBehavior: newFillBehavior,
    });

    setPresets((current) => [...current, nextPreset]);
    setPreset(nextPreset);
    setFillBehavior(nextPreset.fillBehavior);
    setTimer(createInitialTimerState(nextPreset));
    resetNewPresetForm();
    setShowAddPresetForm(false);
  }

  function updateSelectedPreset(next: Partial<TimerPreset>) {
    const updatedPreset = normalizeTimerPreset({...preset, ...next});
    setPreset(updatedPreset);
    setPresets((current) =>
      current.map((item) =>
        item.id === updatedPreset.id ? updatedPreset : item,
      ),
    );
    setTimer((current) => ({...current, preset: updatedPreset}));
  }

  function getPreciseRemainingSeconds(current: TimerState): number {
    if (current.phase !== "running") {
      return current.remainingSeconds;
    }

    const elapsedSinceStep = Math.max(
      0,
      (Date.now() - lastTimerStepAtRef.current) / 1000,
    );
    return Math.max(0, current.remainingSeconds - elapsedSinceStep);
  }

  return (
    <main className="container">
      <div className="header-row">
        <h1>Visual Timer</h1>
        <select
          value={visualMode}
          onChange={(event) =>
            setVisualMode(event.target.value as TimerVisualMode)
          }
          className="preset-select"
          aria-label="Visual mode"
        >
          <option value="linear">Linear</option>
          <option value="circular">Circular</option>
          <option value="ring">Ring</option>
          <option value="radial">Radial</option>
        </select>
      </div>

      <div className="time-row">
        <p className="time">{formatSeconds(timer.remainingSeconds)}</p>
        <p className="selected-timer-name">
          {getPresetDisplayName(preset.label)}
        </p>
      </div>

      {visualMode === "linear" ? (
        <div className="track">
          <div
            className="fill-primary"
            style={{
              width: `${segments.primaryRatio * 100}%`,
              background: preset.primaryColor,
            }}
          />
          <div
            className="fill-secondary"
            style={{
              left: `${segments.primaryRatio * 100}%`,
              width: `${segments.secondaryRatio * 100}%`,
              background: preset.secondaryColor,
            }}
          />
        </div>
      ) : visualMode === "circular" ? (
        <div className="circle-track">
          <div className="circle-fill-wrap">
            <div
              className="circle-fill-primary"
              style={{
                height: "100%",
                transform: `scaleY(${lockedPrimaryRatio})`,
                transformOrigin: "bottom",
                background: preset.primaryColor,
              }}
            />
            <div
              className="circle-fill-secondary"
              style={{
                bottom: `${lockedPrimaryRatio * 100}%`,
                height: `${lockedSecondaryRatio * 100}%`,
                background: preset.secondaryColor,
              }}
            />
          </div>
        </div>
      ) : visualMode === "ring" ? (
        <div className="ring-track">
          <div
            className="ring-fill"
            style={{
              background: `conic-gradient(${preset.primaryColor} 0deg ${lockedPrimaryRatio * 360}deg, ${preset.secondaryColor} ${lockedPrimaryRatio * 360}deg ${segments.progressRatio * 360}deg, #2b2b2b ${segments.progressRatio * 360}deg 360deg)`,
            }}
          />
          <div className="ring-inner" />
        </div>
      ) : (
        <div
          className="radial-track"
          style={{
            background: `conic-gradient(${preset.primaryColor} 0deg ${lockedPrimaryRatio * 360}deg, ${preset.secondaryColor} ${lockedPrimaryRatio * 360}deg ${segments.progressRatio * 360}deg, #2b2b2b ${segments.progressRatio * 360}deg 360deg)`,
          }}
        />
      )}

      <div className="actions">
        <button
          onClick={() =>
            setTimer((current) =>
              current.phase === "complete"
                ? {...createInitialTimerState(preset), phase: "running"}
                : {...current, phase: "running"},
            )
          }
        >
          {timer.phase === "complete" ? "Restart" : "Start"}
        </button>
        <button
          onClick={() =>
            setTimer((current) => {
              const preciseRemainingSeconds =
                getPreciseRemainingSeconds(current);
              setAnimatedRemainingSeconds(preciseRemainingSeconds);

              return {
                ...current,
                remainingSeconds: preciseRemainingSeconds,
                phase: "paused",
              };
            })
          }
        >
          Pause
        </button>
        <button onClick={() => setTimer(createInitialTimerState(preset))}>
          Reset
        </button>
        <button
          type="button"
          className={showSettings ? "active" : ""}
          onClick={() => setShowSettings((current) => !current)}
          aria-label="Timer settings"
        >
          ⚙
        </button>
      </div>

      {showSettings ? (
        <div className="color-config-panel">
          <label className="color-config-row">
            <span>Fill Motion</span>
            <select
              className="settings-select"
              value={fillBehavior}
              onChange={(event) => {
                const nextFillBehavior = event.target.value as FillBehavior;
                setFillBehavior(nextFillBehavior);
                updateSelectedPreset({fillBehavior: nextFillBehavior});
              }}
            >
              <option value="tick">Tick (1 sec)</option>
              <option value="smooth">Smooth</option>
            </select>
          </label>
          <label className="color-config-row">
            <span>Warning At</span>
            <input
              type="number"
              min={0}
              max={Math.floor(preset.totalSeconds / 60)}
              value={Math.floor(preset.warningSeconds / 60)}
              onChange={(event) => {
                const nextMinutes = Number.parseInt(
                  event.target.value || "0",
                  10,
                );
                const currentSecondsPart = preset.warningSeconds % 60;
                const nextWarningSeconds = Number.isFinite(nextMinutes)
                  ? nextMinutes * 60 + currentSecondsPart
                  : currentSecondsPart;
                updateSelectedPreset({
                  warningSeconds: Math.max(
                    0,
                    Math.min(preset.totalSeconds, nextWarningSeconds),
                  ),
                });
              }}
            />
            <input
              type="number"
              min={0}
              max={59}
              value={preset.warningSeconds % 60}
              onChange={(event) => {
                const nextSecondsPartRaw = Number.parseInt(
                  event.target.value || "0",
                  10,
                );
                const nextSecondsPart = Number.isFinite(nextSecondsPartRaw)
                  ? Math.max(0, Math.min(59, nextSecondsPartRaw))
                  : 0;
                const nextWarningSeconds =
                  Math.floor(preset.warningSeconds / 60) * 60 + nextSecondsPart;
                updateSelectedPreset({
                  warningSeconds: Math.max(
                    0,
                    Math.min(preset.totalSeconds, nextWarningSeconds),
                  ),
                });
              }}
            />
          </label>
          <label className="color-config-row">
            <span>Primary Color</span>
            <input
              type="color"
              value={preset.primaryColor}
              onChange={(event) => {
                const nextColor = event.target.value;
                updateSelectedPreset({primaryColor: nextColor});
                rememberCustomColor(nextColor);
              }}
            />
          </label>
          <div className="color-swatch-row custom-color-swatch-row">
            {visibleCustomColors.map((color) => (
              <button
                key={`preset-primary-custom-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => updateSelectedPreset({primaryColor: color})}
                aria-label={`Primary custom ${color}`}
              />
            ))}
          </div>
          <div className="color-swatch-row">
            {visibleDefaultPaletteColors.map((color) => (
              <button
                key={`preset-primary-default-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => updateSelectedPreset({primaryColor: color})}
                aria-label={`Primary default ${color}`}
              />
            ))}
          </div>
          <div className="custom-color-row">
            <input
              type="text"
              value={presetCustomColorDraft}
              onChange={(event) =>
                setPresetCustomColorDraft(event.target.value)
              }
              placeholder="Custom... #RRGGBB"
            />
            <button
              type="button"
              disabled={!normalizedPresetCustomColor}
              onClick={() => {
                if (!normalizedPresetCustomColor) {
                  return;
                }

                rememberCustomColor(normalizedPresetCustomColor);
                updateSelectedPreset({
                  primaryColor: normalizedPresetCustomColor,
                });
                setPresetCustomColorDraft("");
              }}
            >
              Add
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={restoreDefaultPalette}
            >
              Restore Default Palette
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={() => setShowPalettePicker(true)}
            >
              Select Default Pallette
            </button>
          </div>
          <label className="color-config-row">
            <span>Warning Color</span>
            <input
              type="color"
              value={preset.secondaryColor}
              onChange={(event) => {
                const nextColor = event.target.value;
                updateSelectedPreset({secondaryColor: nextColor});
                rememberCustomColor(nextColor);
              }}
            />
          </label>
          <div className="color-swatch-row custom-color-swatch-row">
            {visibleCustomColors.map((color) => (
              <button
                key={`preset-secondary-custom-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => updateSelectedPreset({secondaryColor: color})}
                aria-label={`Warning custom ${color}`}
              />
            ))}
          </div>
          <div className="color-swatch-row">
            {visibleDefaultPaletteColors.map((color) => (
              <button
                key={`preset-secondary-default-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => updateSelectedPreset({secondaryColor: color})}
                aria-label={`Warning default ${color}`}
              />
            ))}
          </div>
          <div className="custom-color-row">
            <input
              type="text"
              value={presetCustomColorDraft}
              onChange={(event) =>
                setPresetCustomColorDraft(event.target.value)
              }
              placeholder="Custom... #RRGGBB"
            />
            <button
              type="button"
              disabled={!normalizedPresetCustomColor}
              onClick={() => {
                if (!normalizedPresetCustomColor) {
                  return;
                }

                rememberCustomColor(normalizedPresetCustomColor);
                updateSelectedPreset({
                  secondaryColor: normalizedPresetCustomColor,
                });
                setPresetCustomColorDraft("");
              }}
            >
              Add
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={restoreDefaultPalette}
            >
              Restore Default Palette
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={() => setShowPalettePicker(true)}
            >
              Select Default Pallette
            </button>
          </div>
        </div>
      ) : null}

      {showAddPresetForm ? (
        <div className="color-config-panel">
          <label className="color-config-row">
            <span>Name</span>
            <input
              type="text"
              value={newLabel}
              onChange={(event) => setNewLabel(event.target.value)}
              placeholder="Custom timer"
            />
          </label>
          <label className="color-config-row">
            <span>Hours</span>
            <input
              type="number"
              min={0}
              value={newHours}
              onChange={(event) => setNewHours(event.target.value)}
            />
          </label>
          <label className="color-config-row">
            <span>Minutes</span>
            <input
              type="number"
              min={0}
              value={newMinutes}
              onChange={(event) => setNewMinutes(event.target.value)}
            />
          </label>
          <label className="color-config-row">
            <span>Seconds</span>
            <input
              type="number"
              min={0}
              max={59}
              value={newSeconds}
              onChange={(event) => setNewSeconds(event.target.value)}
            />
          </label>
          <label className="color-config-row">
            <span>Warning At</span>
            <input
              type="number"
              min={0}
              value={newWarningMinutes}
              onChange={(event) => setNewWarningMinutes(event.target.value)}
            />
            <input
              type="number"
              min={0}
              max={59}
              value={newWarningSeconds}
              onChange={(event) => setNewWarningSeconds(event.target.value)}
            />
          </label>
          <label className="color-config-row">
            <span>Fill Motion</span>
            <select
              className="settings-select"
              value={newFillBehavior}
              onChange={(event) =>
                setNewFillBehavior(event.target.value as FillBehavior)
              }
            >
              <option value="tick">Tick (1 sec)</option>
              <option value="smooth">Smooth</option>
            </select>
          </label>
          <label className="color-config-row">
            <span>Primary Color</span>
            <input
              type="color"
              value={newPrimaryColor}
              onChange={(event) => {
                const nextColor = event.target.value;
                setNewPrimaryColor(nextColor);
                rememberCustomColor(nextColor);
              }}
            />
          </label>
          <div className="color-swatch-row custom-color-swatch-row">
            {visibleCustomColors.map((color) => (
              <button
                key={`new-primary-custom-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => setNewPrimaryColor(color)}
                aria-label={`New primary custom ${color}`}
              />
            ))}
          </div>
          <div className="color-swatch-row">
            {visibleDefaultPaletteColors.map((color) => (
              <button
                key={`new-primary-default-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => setNewPrimaryColor(color)}
                aria-label={`New primary default ${color}`}
              />
            ))}
          </div>
          <div className="custom-color-row">
            <input
              type="text"
              value={newCustomColorDraft}
              onChange={(event) => setNewCustomColorDraft(event.target.value)}
              placeholder="Custom... #RRGGBB"
            />
            <button
              type="button"
              disabled={!normalizedNewCustomColor}
              onClick={() => {
                if (!normalizedNewCustomColor) {
                  return;
                }

                rememberCustomColor(normalizedNewCustomColor);
                setNewPrimaryColor(normalizedNewCustomColor);
                setNewCustomColorDraft("");
              }}
            >
              Add
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={restoreDefaultPalette}
            >
              Restore Default Palette
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={() => setShowPalettePicker(true)}
            >
              Select Default Pallette
            </button>
          </div>
          <label className="color-config-row">
            <span>Warning Color</span>
            <input
              type="color"
              value={newSecondaryColor}
              onChange={(event) => {
                const nextColor = event.target.value;
                setNewSecondaryColor(nextColor);
                rememberCustomColor(nextColor);
              }}
            />
          </label>
          <div className="color-swatch-row custom-color-swatch-row">
            {visibleCustomColors.map((color) => (
              <button
                key={`new-secondary-custom-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => setNewSecondaryColor(color)}
                aria-label={`New warning custom ${color}`}
              />
            ))}
          </div>
          <div className="color-swatch-row">
            {visibleDefaultPaletteColors.map((color) => (
              <button
                key={`new-secondary-default-${color}`}
                type="button"
                className="color-swatch-btn"
                style={{background: color}}
                onClick={() => setNewSecondaryColor(color)}
                aria-label={`New warning default ${color}`}
              />
            ))}
          </div>
          <div className="custom-color-row">
            <input
              type="text"
              value={newCustomColorDraft}
              onChange={(event) => setNewCustomColorDraft(event.target.value)}
              placeholder="Custom... #RRGGBB"
            />
            <button
              type="button"
              disabled={!normalizedNewCustomColor}
              onClick={() => {
                if (!normalizedNewCustomColor) {
                  return;
                }

                rememberCustomColor(normalizedNewCustomColor);
                setNewSecondaryColor(normalizedNewCustomColor);
                setNewCustomColorDraft("");
              }}
            >
              Add
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={restoreDefaultPalette}
            >
              Restore Default Palette
            </button>
            <button
              type="button"
              className="restore-palette-btn"
              onClick={() => setShowPalettePicker(true)}
            >
              Select Default Pallette
            </button>
          </div>
          <div className="new-preset-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                resetNewPresetForm();
                setShowAddPresetForm(false);
              }}
            >
              Cancel
            </button>
            <button type="button" className="save-btn" onClick={onAddPreset}>
              Save Timer
            </button>
          </div>
        </div>
      ) : null}

      {showPalettePicker ? (
        <div
          className="palette-modal-overlay"
          onClick={() => setShowPalettePicker(false)}
        >
          <div
            className="palette-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Select Default Pallette</h3>
            <div className="palette-modal-list">
              {PALETTE_OPTIONS.map((palette) => (
                <button
                  key={palette.id}
                  type="button"
                  className={`palette-modal-option ${palette.id === selectedDefaultPaletteId ? "active" : ""}`}
                  onClick={() => applyDefaultPalette(palette.id)}
                >
                  {palette.label}
                </button>
              ))}
            </div>
            <div className="palette-modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowPalettePicker(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="preset-panel">
        <div className="preset-header">
          <button
            className="preset-add"
            type="button"
            onClick={() => {
              setShowAddPresetForm((current) => !current);
              setShowSettings(false);
            }}
          >
            +
          </button>
        </div>
        <div className="preset-scroll">
          {presets.map((item) => (
            <div key={item.id} className="preset-row">
              <button
                type="button"
                onClick={() => onSelectPreset(item)}
                className={`preset-item ${item.id === preset.id ? "active" : ""}`}
              >
                <span className="preset-name">
                  {getPresetDisplayName(item.label)}
                </span>
                <span className="preset-duration">
                  {formatSeconds(item.totalSeconds)}
                </span>
              </button>
              <button
                type="button"
                className="preset-action-btn"
                aria-label="Edit timer"
              >
                <span className="icon-edit">✎</span>
              </button>
              <button
                type="button"
                className="preset-action-btn"
                aria-label="Delete timer"
                disabled={presets.length <= 1}
                onClick={() => onDeletePreset(item.id)}
              >
                <span className="icon-delete">🗑︎</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
