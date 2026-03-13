import {useEffect, useMemo, useRef, useState} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ScreenOrientation from "expo-screen-orientation";
import {
  Animated,
  ActionSheetIOS,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";
import {Picker} from "@react-native-picker/picker";
import {SafeAreaView, useSafeAreaInsets} from "react-native-safe-area-context";
import Svg, {Circle, ClipPath, Defs, G, Path, Rect} from "react-native-svg";
import {SettingsPanel} from "../components/SettingsPanel";
import {TimerListPanel} from "../components/TimerListPanel";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_PRESETS,
  DEFAULT_SECONDARY_COLOR,
  createInitialTimerState,
  formatSeconds,
  getTimerFillSegments,
  normalizeTimerPreset,
  type TimerPreset,
  type TimerFillSegments,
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
const VISUAL_MODE_OPTIONS: Array<{label: string; value: TimerVisualMode}> = [
  {label: "Linear", value: "linear"},
  {label: "Circular", value: "circular"},
  {label: "Ring", value: "ring"},
  {label: "Radial", value: "radial"},
];
const HOUR_OPTIONS = Array.from({length: 100}, (_, index) => String(index));
const MINUTE_OPTIONS = Array.from({length: 60}, (_, index) => String(index));
const SECOND_OPTIONS = Array.from({length: 60}, (_, index) => String(index));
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

type DurationPickerTarget = "newDuration" | "newWarning" | "presetWarning";
type FillBehavior = "tick" | "smooth";
type ColorPickerTarget =
  | "presetPrimary"
  | "presetSecondary"
  | "newPrimary"
  | "newSecondary";
type TextEntryTarget = "newLabel" | "customColor";

function normalizeHexColor(value: string) {
  const trimmed = value.trim();
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(normalized) ? normalized.toLowerCase() : null;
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

function formatClockMinutesSeconds(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export default function HomeScreen() {
  const {height, width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [presets, setPresets] = useState<TimerPreset[]>(DEFAULT_PRESETS);
  const [preset, setPreset] = useState<TimerPreset>(DEFAULT_PRESETS[0]);
  const [visualMode, setVisualMode] = useState<TimerVisualMode>("linear");
  const [showSettings, setShowSettings] = useState(false);
  const [showAddPresetForm, setShowAddPresetForm] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hideTimerOnIdle, setHideTimerOnIdle] = useState(true);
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
  const [fillBehavior, setFillBehavior] = useState<FillBehavior>("tick");
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [activeDurationPickerTarget, setActiveDurationPickerTarget] =
    useState<DurationPickerTarget | null>(null);
  const [activeColorPickerTarget, setActiveColorPickerTarget] =
    useState<ColorPickerTarget | null>(null);
  const [activeTextEntryTarget, setActiveTextEntryTarget] =
    useState<TextEntryTarget | null>(null);
  const [textEntryDraft, setTextEntryDraft] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [showVisualModePicker, setShowVisualModePicker] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [requireResetConfirmation] = useState(true);
  const [showCustomColorInput, setShowCustomColorInput] = useState(false);
  const [showColorDeleteMode, setShowColorDeleteMode] = useState(false);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [colorPickerSheetHeight, setColorPickerSheetHeight] = useState<
    number | null
  >(null);
  const [customColorDraft, setCustomColorDraft] = useState("");
  const [pickerHours, setPickerHours] = useState("0");
  const [pickerMinutes, setPickerMinutes] = useState("0");
  const [pickerSeconds, setPickerSeconds] = useState("0");
  const [animatedRemainingSeconds, setAnimatedRemainingSeconds] = useState(
    DEFAULT_PRESETS[0].totalSeconds,
  );
  const [timer, setTimer] = useState<TimerState>(
    createInitialTimerState(DEFAULT_PRESETS[0]),
  );
  const lastTimerStepAtRef = useRef<number>(Date.now());
  const textEntryInputRef = useRef<TextInput | null>(null);
  const previousRemainingSecondsRef = useRef<number>(
    DEFAULT_PRESETS[0].totalSeconds,
  );
  const uiChromeOpacity = useRef(new Animated.Value(1)).current;
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function resetIdleTimer() {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    Animated.timing(uiChromeOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    idleTimerRef.current = setTimeout(() => {
      Animated.timing(uiChromeOpacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 5000);
  }

  useEffect(() => {
    ScreenOrientation.unlockAsync();
  }, []);

  useEffect(() => {
    if (isFullscreen) {
      resetIdleTimer();
    } else {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      uiChromeOpacity.setValue(1);
    }
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen]);

  useEffect(() => {
    async function loadSettings() {
      const [
        storedVisualMode,
        storedPresetId,
        storedDurationRaw,
        storedPresetsRaw,
        storedFillBehavior,
        storedCustomColorsRaw,
        storedHiddenColorsRaw,
        storedDefaultPaletteId,
      ] = await AsyncStorage.multiGet([
        VISUAL_MODE_KEY,
        PRESET_ID_KEY,
        DURATION_SECONDS_KEY,
        PRESETS_KEY,
        FILL_BEHAVIOR_KEY,
        CUSTOM_COLORS_KEY,
        HIDDEN_COLORS_KEY,
        DEFAULT_PALETTE_KEY,
      ]).then((entries) => entries.map((entry) => entry[1]));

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
        storedVisualMode === "linear" ||
        storedVisualMode === "circular" ||
        storedVisualMode === "ring" ||
        storedVisualMode === "radial"
      ) {
        setVisualMode(storedVisualMode);
      }

      if (storedFillBehavior === "tick" || storedFillBehavior === "smooth") {
        setFillBehavior(storedFillBehavior);
      }

      if (
        storedDefaultPaletteId &&
        PALETTE_OPTIONS.some((palette) => palette.id === storedDefaultPaletteId)
      ) {
        setSelectedDefaultPaletteId(storedDefaultPaletteId);
      }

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

      setPresets(parsedPresets);

      const storedDuration = storedDurationRaw
        ? Number.parseInt(storedDurationRaw, 10)
        : Number.NaN;
      const presetById = parsedPresets.find(
        (item) => item.id === storedPresetId,
      );
      const presetByDuration = Number.isFinite(storedDuration)
        ? parsedPresets.find((item) => item.totalSeconds === storedDuration)
        : undefined;
      const restoredPreset = presetById ?? presetByDuration ?? parsedPresets[0];

      if (restoredPreset) {
        setPreset(restoredPreset);
        setTimer(createInitialTimerState(restoredPreset));
        setAnimatedRemainingSeconds(restoredPreset.totalSeconds);
        setFillBehavior(restoredPreset.fillBehavior);
      }

      setStorageLoaded(true);
    }

    loadSettings();
  }, []);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (event) => {
        setKeyboardHeight(event.endCoordinates.height);
      },
    );
    const hideSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
      },
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!activeTextEntryTarget) {
      return;
    }

    const id = setTimeout(() => {
      textEntryInputRef.current?.focus();
    }, 40);

    return () => clearTimeout(id);
  }, [activeTextEntryTarget]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(VISUAL_MODE_KEY, visualMode);
  }, [storageLoaded, visualMode]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  }, [storageLoaded, presets]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(CUSTOM_COLORS_KEY, JSON.stringify(customColors));
  }, [customColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(HIDDEN_COLORS_KEY, JSON.stringify(hiddenColors));
  }, [hiddenColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(DEFAULT_PALETTE_KEY, selectedDefaultPaletteId);
  }, [selectedDefaultPaletteId, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.multiSet([
      [PRESET_ID_KEY, preset.id],
      [DURATION_SECONDS_KEY, String(preset.totalSeconds)],
    ]);
  }, [storageLoaded, preset.id, preset.totalSeconds]);

  useEffect(() => {
    if (!storageLoaded) {
      return;
    }

    AsyncStorage.setItem(FILL_BEHAVIOR_KEY, fillBehavior);
  }, [fillBehavior, storageLoaded]);

  useEffect(() => {
    if (timer.phase !== "running") {
      return;
    }

    lastTimerStepAtRef.current = Date.now();

    const id = setInterval(() => {
      setTimer((current) => {
        if (current.phase !== "running") {
          return current;
        }

        lastTimerStepAtRef.current = Date.now();
        return getNextState(current);
      });
    }, 1000);

    return () => clearInterval(id);
  }, [timer.phase]);

  useEffect(() => {
    if (fillBehavior !== "smooth" || timer.phase !== "running") {
      setAnimatedRemainingSeconds(timer.remainingSeconds);
      return;
    }

    const id = setInterval(() => {
      const now = Date.now();
      const normalizedElapsedSinceStep = Math.max(
        0,
        Math.min(1, (now - lastTimerStepAtRef.current) / 1000),
      );
      const target = Math.max(
        0,
        timer.remainingSeconds - normalizedElapsedSinceStep * 0.999,
      );
      setAnimatedRemainingSeconds((current) =>
        Platform.OS === "android" ? Math.min(current, target) : target,
      );
    }, 16);

    return () => clearInterval(id);
  }, [fillBehavior, timer.phase, timer.remainingSeconds]);

  useEffect(() => {
    if (timer.remainingSeconds > previousRemainingSecondsRef.current) {
      setAnimatedRemainingSeconds(timer.remainingSeconds);
      lastTimerStepAtRef.current = Date.now();
    }

    previousRemainingSecondsRef.current = timer.remainingSeconds;
  }, [timer.remainingSeconds]);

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
  const warningReachedByProgress = segments.progressRatio >= warningStartRatio;
  const warningReachedByTimer = timer.remainingSeconds <= warningSeconds;

  const isInWarningZone =
    Platform.OS === "android"
      ? warningReachedByTimer
      : warningReachedByProgress || warningReachedByTimer;
  const lockedPrimaryRatio = isInWarningZone
    ? warningStartRatio
    : segments.progressRatio;
  const lockedSecondaryRatio = isInWarningZone
    ? Math.max(0, segments.progressRatio - warningStartRatio)
    : 0;
  const overlaySegments = useMemo(
    () => ({
      ...segments,
      primaryRatio: lockedPrimaryRatio,
      secondaryRatio: lockedSecondaryRatio,
    }),
    [lockedPrimaryRatio, lockedSecondaryRatio, segments],
  );

  const isLandscape = width > height;
  const isLandscapeFullscreen = isFullscreen && isLandscape;

  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);

  const timerSize = useMemo(
    () =>
      isFullscreen
        ? Math.round(
            Math.min(
              400,
              Math.max(250, Math.min(shortSide - 50, longSide * 0.5)),
            ),
          )
        : Math.round(
            Math.min(
              220,
              Math.max(150, Math.min(shortSide - 40, longSide * 0.34)),
            ),
          ),
    [longSide, shortSide, isFullscreen],
  );
  const nonLinearTimerSize = useMemo(() => {
    const base = Math.round(timerSize * 1.1);
    if (isLandscapeFullscreen) {
      const availableHeight = height - insets.top - insets.bottom - 8;
      return Math.min(base, availableHeight);
    }
    if (isLandscape) {
      // Cap to screen height minus clock/name block and padding
      const availableHeight = height - insets.top - insets.bottom - 80;
      return Math.min(base, availableHeight);
    }
    return base;
  }, [
    timerSize,
    isLandscapeFullscreen,
    isLandscape,
    height,
    insets.top,
    insets.bottom,
  ]);
  const controlButtonWidths = useMemo(() => {
    const controlCount = 4;
    const horizontalPadding = 56;
    const interButtonGap = 8;
    const totalGap = interButtonGap * (controlCount - 1);
    const availableButtonWidth = Math.max(
      240,
      width - horizontalPadding - totalGap,
    );
    const weightUnit = availableButtonWidth / 7;

    return {
      start: Math.round(weightUnit * 2),
      reset: Math.round(weightUnit * 1.5),
      settings: Math.round(weightUnit * 1),
      visualizer: Math.round(weightUnit * 2.5),
    };
  }, [width]);
  const timeFontSize = useMemo(
    () =>
      isLandscapeFullscreen
        ? Math.round(Math.min(60, Math.max(28, nonLinearTimerSize * 0.17)))
        : Math.round(Math.min(56, Math.max(40, height * 0.07))),
    [height, isLandscapeFullscreen, nonLinearTimerSize],
  );
  const sectionGap = useMemo(
    () => Math.max(20, Math.min(30, Math.round(height * 0.03))),
    [height],
  );
  const visualizerControlsGap = sectionGap;
  const presetPanelMaxHeight = useMemo(() => {
    const bottomPadding = insets.bottom + 10;
    const topPadding = insets.top + 10;
    const availableHeight = height - topPadding - bottomPadding;
    const controlsRowHeight = 50;
    const panelMarginTop = 20;
    const estimatedVisualizerHeight =
      Math.max(timerSize, nonLinearTimerSize) + 60;
    const estimatedTimeFontHeight = timeFontSize + 30;
    const estimatedTopContentHeight =
      estimatedVisualizerHeight +
      estimatedTimeFontHeight +
      visualizerControlsGap;
    const availableForPanel =
      availableHeight -
      estimatedTopContentHeight -
      controlsRowHeight -
      panelMarginTop;
    return Math.max(100, availableForPanel);
  }, [
    height,
    insets.top,
    insets.bottom,
    visualizerControlsGap,
    timerSize,
    nonLinearTimerSize,
    timeFontSize,
  ]);
  const presetPanelHeight = useMemo(() => {
    if (showSettings) {
      return undefined; // Let it size to content
    }
    const headerHeight = 56;
    const rowHeight = 45;
    const bottomPadding = 8;
    const restoreButtonHeight = presets.length === 0 ? 48 : 0;
    const contentHeight =
      headerHeight +
      presets.length * rowHeight +
      bottomPadding +
      restoreButtonHeight;
    return Math.min(contentHeight, presetPanelMaxHeight);
  }, [showSettings, presets.length, presetPanelMaxHeight]);
  const normalizedCustomColor = normalizeHexColor(customColorDraft);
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

  function onSelectPreset(nextPreset: TimerPreset) {
    setPreset(nextPreset);
    setTimer(createInitialTimerState(nextPreset));
    setFillBehavior(nextPreset.fillBehavior);
  }

  function onDeletePreset(presetId: string) {
    setPresets((current) => {
      const deletedIndex = current.findIndex((item) => item.id === presetId);
      if (deletedIndex === -1) {
        return current;
      }

      const next = current.filter((item) => item.id !== presetId);

      if (preset.id === presetId && next.length > 0) {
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

  function onAddPreset() {
    const hours = Math.max(0, Number.parseInt(newHours || "0", 10) || 0);
    const minutes = Math.max(0, Number.parseInt(newMinutes || "0", 10) || 0);
    const seconds = Math.max(0, Number.parseInt(newSeconds || "0", 10) || 0);
    const totalSeconds = Math.max(1, hours * 3600 + minutes * 60 + seconds);
    const warningSelectionSeconds =
      (Number.parseInt(newWarningMinutes || "0", 10) || 0) * 60 +
      (Number.parseInt(newWarningSeconds || "0", 10) || 0);
    const warningSeconds = Math.max(
      0,
      Math.min(totalSeconds, warningSelectionSeconds),
    );

    const label = newLabel.trim() || `Custom ${formatSeconds(totalSeconds)}`;
    const normalizedPrimary = normalizeHexColor(newPrimaryColor);
    const normalizedSecondary = normalizeHexColor(newSecondaryColor);

    const nextPreset = normalizeTimerPreset({
      id: `custom-${Date.now()}`,
      label,
      totalSeconds,
      primaryColor: normalizedPrimary ?? DEFAULT_PRIMARY_COLOR,
      secondaryColor: normalizedSecondary ?? DEFAULT_SECONDARY_COLOR,
      warningSeconds,
      fillBehavior: newFillBehavior,
    });

    setPresets((current) => [...current, nextPreset]);
    setPreset(nextPreset);
    setFillBehavior(nextPreset.fillBehavior);
    setTimer(createInitialTimerState(nextPreset));
    setShowAddPresetForm(false);
    setNewFillBehavior("tick");
  }

  function onRestoreDefaults() {
    setPresets(DEFAULT_PRESETS);
    const firstPreset = DEFAULT_PRESETS[0];
    setPreset(firstPreset);
    setFillBehavior(firstPreset.fillBehavior);
    setTimer(createInitialTimerState(firstPreset));
    setAnimatedRemainingSeconds(firstPreset.totalSeconds);
  }

  function getNewDurationSeconds() {
    const hours = Math.max(0, Number.parseInt(newHours || "0", 10) || 0);
    const minutes = Math.max(0, Number.parseInt(newMinutes || "0", 10) || 0);
    const seconds = Math.max(0, Number.parseInt(newSeconds || "0", 10) || 0);
    return Math.max(1, hours * 3600 + minutes * 60 + seconds);
  }

  function getNewWarningSeconds() {
    const warningSelectionSeconds =
      (Number.parseInt(newWarningMinutes || "0", 10) || 0) * 60 +
      (Number.parseInt(newWarningSeconds || "0", 10) || 0);
    return Math.max(
      0,
      Math.min(getNewDurationSeconds(), warningSelectionSeconds),
    );
  }

  function openDurationPicker(
    target: DurationPickerTarget,
    currentSeconds: number,
  ) {
    const bounded = Math.max(0, Math.floor(currentSeconds));
    if (target === "newDuration") {
      setPickerHours(String(Math.floor(bounded / 3600)));
      setPickerMinutes(String(Math.floor((bounded % 3600) / 60)));
      setPickerSeconds(String(bounded % 60));
    } else {
      setPickerHours("0");
      setPickerMinutes(String(Math.floor(bounded / 60)));
      setPickerSeconds(String(bounded % 60));
    }
    setActiveDurationPickerTarget(target);
  }

  function openColorPicker(target: ColorPickerTarget) {
    const currentColor =
      target === "presetPrimary"
        ? preset.primaryColor
        : target === "presetSecondary"
          ? preset.secondaryColor
          : target === "newPrimary"
            ? newPrimaryColor
            : newSecondaryColor;
    setCustomColorDraft(currentColor.toUpperCase());
    setShowCustomColorInput(false);
    setShowColorDeleteMode(false);
    setColorPickerSheetHeight(null);
    setActiveColorPickerTarget(target);
  }

  function getActiveColorValue() {
    switch (activeColorPickerTarget) {
      case "presetPrimary":
        return preset.primaryColor;
      case "presetSecondary":
        return preset.secondaryColor;
      case "newPrimary":
        return newPrimaryColor;
      case "newSecondary":
        return newSecondaryColor;
      default:
        return "";
    }
  }

  function applyColorSelection(color: string) {
    switch (activeColorPickerTarget) {
      case "presetPrimary":
        updateSelectedPreset({primaryColor: color});
        break;
      case "presetSecondary":
        updateSelectedPreset({secondaryColor: color});
        break;
      case "newPrimary":
        setNewPrimaryColor(color);
        break;
      case "newSecondary":
        setNewSecondaryColor(color);
        break;
      default:
        break;
    }
    setActiveColorPickerTarget(null);
    setShowCustomColorInput(false);
    setShowColorDeleteMode(false);
  }

  function removePaletteColor(color: string) {
    setCustomColors((current) => current.filter((item) => item !== color));
    setHiddenColors((current) =>
      current.includes(color) ? current : [color, ...current],
    );
  }

  function onPaletteColorPress(color: string) {
    if (showColorDeleteMode) {
      removePaletteColor(color);
      return;
    }

    applyColorSelection(color);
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

  function applyCustomColorSelection() {
    if (!normalizedCustomColor) {
      return;
    }

    setCustomColors((current) => {
      if (current.includes(normalizedCustomColor)) {
        return current;
      }

      return [normalizedCustomColor, ...current];
    });
    setHiddenColors((current) =>
      current.filter((item) => item !== normalizedCustomColor),
    );

    applyColorSelection(normalizedCustomColor);
  }

  function openTextEntry(target: TextEntryTarget) {
    setActiveTextEntryTarget(target);
    setTextEntryDraft(target === "newLabel" ? newLabel : customColorDraft);
  }

  function closeTextEntry() {
    setActiveTextEntryTarget(null);
  }

  function submitTextEntry() {
    if (!activeTextEntryTarget) {
      return;
    }

    if (activeTextEntryTarget === "newLabel") {
      setNewLabel(textEntryDraft);
    } else {
      setCustomColorDraft(textEntryDraft.toUpperCase());
    }

    closeTextEntry();
  }

  function applyDurationPickerSelection() {
    if (!activeDurationPickerTarget) {
      return;
    }

    const hours = Number.parseInt(pickerHours || "0", 10) || 0;
    const minutes = Number.parseInt(pickerMinutes || "0", 10) || 0;
    const seconds = Number.parseInt(pickerSeconds || "0", 10) || 0;

    if (activeDurationPickerTarget === "newDuration") {
      const nextDuration = Math.max(1, hours * 3600 + minutes * 60 + seconds);
      setNewHours(String(Math.floor(nextDuration / 3600)));
      setNewMinutes(String(Math.floor((nextDuration % 3600) / 60)));
      setNewSeconds(String(nextDuration % 60));

      const clampedWarningSeconds = Math.min(
        nextDuration,
        getNewWarningSeconds(),
      );
      setNewWarningMinutes(String(Math.floor(clampedWarningSeconds / 60)));
      setNewWarningSeconds(String(clampedWarningSeconds % 60));
      return;
    }

    const pickedWarningSeconds = Math.max(0, minutes * 60 + seconds);

    if (activeDurationPickerTarget === "newWarning") {
      const maxWarningSeconds = getNewDurationSeconds();
      const clampedWarningSeconds = Math.min(
        maxWarningSeconds,
        pickedWarningSeconds,
      );
      setNewWarningMinutes(String(Math.floor(clampedWarningSeconds / 60)));
      setNewWarningSeconds(String(clampedWarningSeconds % 60));
      return;
    }

    const maxWarningSeconds = preset.totalSeconds;
    const clampedWarningSeconds = Math.min(
      maxWarningSeconds,
      pickedWarningSeconds,
    );
    updateSelectedPreset({warningSeconds: Math.max(0, clampedWarningSeconds)});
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
    if (next.fillBehavior) {
      setFillBehavior(next.fillBehavior);
    }
  }

  function requestResetConfirmation() {
    setTimer((current) => {
      if (current.phase !== "running") {
        return current;
      }

      const preciseRemainingSeconds = getPreciseRemainingSeconds(current);
      setAnimatedRemainingSeconds(preciseRemainingSeconds);

      return {
        ...current,
        remainingSeconds: preciseRemainingSeconds,
        phase: "paused",
      };
    });
    setShowRestartConfirm(true);
  }

  function confirmResetTimer() {
    setShowRestartConfirm(false);
    const nextTimer = createInitialTimerState(preset);
    setTimer({...nextTimer, phase: "running"});
    setAnimatedRemainingSeconds(nextTimer.remainingSeconds);
    lastTimerStepAtRef.current = Date.now();
  }

  function cancelResetTimer() {
    setShowRestartConfirm(false);
    setTimer((current) => {
      if (current.phase !== "paused" || current.remainingSeconds <= 0) {
        return current;
      }

      lastTimerStepAtRef.current = Date.now();
      return {...current, phase: "running"};
    });
  }

  function openVisualModeSelector() {
    if (Platform.OS !== "ios") {
      setShowVisualModePicker(true);
      return;
    }

    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: [
          ...VISUAL_MODE_OPTIONS.map((option) => option.label),
          "Cancel",
        ],
        cancelButtonIndex: VISUAL_MODE_OPTIONS.length,
      },
      (buttonIndex) => {
        if (buttonIndex < 0 || buttonIndex >= VISUAL_MODE_OPTIONS.length) {
          return;
        }

        const selected = VISUAL_MODE_OPTIONS[buttonIndex];
        if (selected) {
          setVisualMode(selected.value);
        }
      },
    );
  }

  const currentVisualModeLabel =
    VISUAL_MODE_OPTIONS.find((option) => option.value === visualMode)?.label ??
    "Linear";

  return (
    <View style={styles.rootBackground}>
      <SafeAreaView
        style={[
          styles.container,
          isLandscapeFullscreen
            ? styles.containerLandscapeFullscreen
            : isFullscreen
              ? {justifyContent: "space-between"}
              : null,
        ]}
        edges={isLandscapeFullscreen ? [] : ["top", "left", "right"]}
        onTouchStart={isFullscreen ? resetIdleTimer : undefined}
      >
        {isLandscapeFullscreen && (
          <Pressable
            style={styles.landscapeFullscreenLayout}
            onPress={resetIdleTimer}
          >
            <View
              style={[
                styles.landscapeFullscreenInner,
                {
                  paddingTop: Math.max(insets.top, insets.bottom),
                  paddingBottom: Math.max(insets.top, insets.bottom),
                  paddingLeft: insets.left,
                },
              ]}
            >
              <View style={styles.landscapeTimerColumn}>
                <View
                  style={{
                    width: nonLinearTimerSize,
                    height: nonLinearTimerSize,
                    position: "relative",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {visualMode === "linear" ? (
                    <View
                      style={[
                        styles.track,
                        {width: nonLinearTimerSize, alignSelf: "center"},
                      ]}
                    >
                      <View
                        style={[
                          styles.fillPrimary,
                          {
                            width: `${segments.primaryRatio * 100}%`,
                            backgroundColor: preset.primaryColor,
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.fillSecondary,
                          {
                            left: `${segments.primaryRatio * 100}%`,
                            width: `${segments.secondaryRatio * 100}%`,
                            backgroundColor: preset.secondaryColor,
                          },
                        ]}
                      />
                    </View>
                  ) : visualMode === "circular" ? (
                    <CircularFillTimer
                      size={nonLinearTimerSize}
                      primaryRatio={lockedPrimaryRatio}
                      secondaryRatio={lockedSecondaryRatio}
                      primaryColor={preset.primaryColor}
                      secondaryColor={preset.secondaryColor}
                    />
                  ) : visualMode === "ring" ? (
                    <RingTimer
                      segments={overlaySegments}
                      size={nonLinearTimerSize}
                      primaryColor={preset.primaryColor}
                      secondaryColor={preset.secondaryColor}
                    />
                  ) : (
                    <PieRadialTimer
                      segments={overlaySegments}
                      size={nonLinearTimerSize}
                      primaryColor={preset.primaryColor}
                      secondaryColor={preset.secondaryColor}
                    />
                  )}
                  <Animated.View
                    style={[
                      styles.landscapeTimerOverlay,
                      {opacity: hideTimerOnIdle ? uiChromeOpacity : 1},
                    ]}
                    pointerEvents="none"
                  >
                    <Text
                      style={[styles.time, {fontSize: timeFontSize}]}
                      numberOfLines={1}
                    >
                      {formatSeconds(timer.remainingSeconds)}
                    </Text>
                    <Text style={styles.selectedTimerName} numberOfLines={1}>
                      {getPresetDisplayName(preset.label)}
                    </Text>
                  </Animated.View>
                </View>
              </View>
              <Animated.View
                style={[
                  styles.landscapeFullscreenExitBtn,
                  {
                    top: insets.top + 6,
                    right: Math.max(8, insets.right),
                    opacity: uiChromeOpacity,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                  },
                ]}
              >
                <Pressable onPress={() => setHideTimerOnIdle((v) => !v)}>
                  <Text
                    style={[
                      styles.fullscreenTimerToggle,
                      hideTimerOnIdle && styles.fullscreenTimerToggleActive,
                    ]}
                  >
                    00:00
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setIsFullscreen(false);
                  }}
                >
                  <MaterialIcons
                    name="fullscreen-exit"
                    size={28}
                    color="#fff"
                  />
                </Pressable>
              </Animated.View>
              <Animated.View
                style={[
                  styles.landscapeControlsColumn,
                  {
                    opacity: uiChromeOpacity,
                    paddingRight: Math.max(8, insets.right),
                  },
                ]}
              >
                <ActionButton
                  label={
                    timer.phase === "running"
                      ? "Pause"
                      : timer.phase === "complete"
                        ? "Restart"
                        : timer.phase === "paused"
                          ? "Resume"
                          : "Start"
                  }
                  buttonStyle={styles.landscapeActionBtn}
                  labelStyle={styles.landscapeActionLabel}
                  onPress={() =>
                    setTimer((current) => {
                      if (current.phase === "running") {
                        const preciseRemainingSeconds =
                          getPreciseRemainingSeconds(current);
                        setAnimatedRemainingSeconds(preciseRemainingSeconds);
                        return {
                          ...current,
                          remainingSeconds: preciseRemainingSeconds,
                          phase: "paused",
                        };
                      }
                      if (current.phase === "complete") {
                        return {
                          ...createInitialTimerState(preset),
                          phase: "running",
                        };
                      }
                      const preciseRemainingSeconds =
                        getPreciseRemainingSeconds(current);
                      setAnimatedRemainingSeconds(preciseRemainingSeconds);
                      return {...current, phase: "running"};
                    })
                  }
                />
                <ActionButton
                  label="Reset"
                  buttonStyle={styles.landscapeActionBtn}
                  labelStyle={styles.landscapeActionLabel}
                  disabled={
                    timer.phase === "complete" ||
                    (timer.phase === "paused" &&
                      timer.remainingSeconds >= timer.preset.totalSeconds)
                  }
                  onPress={() => {
                    if (
                      requireResetConfirmation &&
                      timer.phase !== "complete"
                    ) {
                      requestResetConfirmation();
                      return;
                    }
                    const nextTimer = createInitialTimerState(preset);
                    setTimer({...nextTimer, phase: "running"});
                    setAnimatedRemainingSeconds(nextTimer.remainingSeconds);
                    lastTimerStepAtRef.current = Date.now();
                  }}
                />
                <ActionButton
                  label={currentVisualModeLabel}
                  buttonStyle={styles.landscapeActionBtn}
                  labelStyle={styles.landscapeActionLabel}
                  onPress={openVisualModeSelector}
                />
              </Animated.View>
            </View>
          </Pressable>
        )}
        {!isLandscapeFullscreen && (
          <>
            {isFullscreen ? (
              <>
                <View style={[styles.topSection, {flex: 1}]}>
                  <View
                    style={[
                      styles.topSectionContent,
                      {alignItems: "center", justifyContent: "center", flex: 1},
                    ]}
                  >
                    <View
                      style={{
                        width: nonLinearTimerSize,
                        height: nonLinearTimerSize,
                        position: "relative",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {visualMode === "linear" ? (
                        <View
                          style={[
                            styles.track,
                            {width: nonLinearTimerSize, alignSelf: "center"},
                          ]}
                        >
                          <View
                            style={[
                              styles.fillPrimary,
                              {
                                width: `${segments.primaryRatio * 100}%`,
                                backgroundColor: preset.primaryColor,
                              },
                            ]}
                          />
                          <View
                            style={[
                              styles.fillSecondary,
                              {
                                left: `${segments.primaryRatio * 100}%`,
                                width: `${segments.secondaryRatio * 100}%`,
                                backgroundColor: preset.secondaryColor,
                              },
                            ]}
                          />
                        </View>
                      ) : visualMode === "circular" ? (
                        <CircularFillTimer
                          size={nonLinearTimerSize}
                          primaryRatio={lockedPrimaryRatio}
                          secondaryRatio={lockedSecondaryRatio}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      ) : visualMode === "ring" ? (
                        <RingTimer
                          segments={overlaySegments}
                          size={nonLinearTimerSize}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      ) : (
                        <PieRadialTimer
                          segments={overlaySegments}
                          size={nonLinearTimerSize}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      )}
                      <Animated.View
                        style={[
                          styles.landscapeTimerOverlay,
                          {opacity: hideTimerOnIdle ? uiChromeOpacity : 1},
                        ]}
                        pointerEvents="none"
                      >
                        <Text
                          style={[styles.time, {fontSize: timeFontSize}]}
                          numberOfLines={1}
                        >
                          {formatSeconds(timer.remainingSeconds)}
                        </Text>
                        <Text
                          style={styles.selectedTimerName}
                          numberOfLines={1}
                        >
                          {getPresetDisplayName(preset.label)}
                        </Text>
                      </Animated.View>
                    </View>
                  </View>
                </View>
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={resetIdleTimer}
                />
                <Animated.View
                  style={[
                    styles.portraitFullscreenExitBtn,
                    {
                      top: insets.top + 6,
                      opacity: uiChromeOpacity,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    },
                  ]}
                  pointerEvents="box-none"
                >
                  <Pressable onPress={() => setHideTimerOnIdle((v) => !v)}>
                    <Text
                      style={[
                        styles.fullscreenTimerToggle,
                        hideTimerOnIdle && styles.fullscreenTimerToggleActive,
                      ]}
                    >
                      00:00
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => setIsFullscreen(false)}>
                    <MaterialIcons
                      name="fullscreen-exit"
                      size={28}
                      color="#fff"
                    />
                  </Pressable>
                </Animated.View>
                <View
                  style={[
                    styles.bottomSection,
                    {marginTop: 0, paddingBottom: insets.bottom, flex: 0},
                  ]}
                >
                  <Animated.View style={{opacity: uiChromeOpacity}}>
                    <View style={styles.row}>
                      <ActionButton
                        label={
                          timer.phase === "running"
                            ? "Pause"
                            : timer.phase === "complete"
                              ? "Restart"
                              : timer.phase === "paused"
                                ? "Resume"
                                : "Start"
                        }
                        buttonStyle={{width: controlButtonWidths.start}}
                        onPress={() =>
                          setTimer((current) => {
                            if (current.phase === "running") {
                              const preciseRemainingSeconds =
                                getPreciseRemainingSeconds(current);
                              setAnimatedRemainingSeconds(
                                preciseRemainingSeconds,
                              );
                              return {
                                ...current,
                                remainingSeconds: preciseRemainingSeconds,
                                phase: "paused",
                              };
                            }
                            if (current.phase === "complete") {
                              return {
                                ...createInitialTimerState(preset),
                                phase: "running",
                              };
                            }
                            const preciseRemainingSeconds =
                              getPreciseRemainingSeconds(current);
                            setAnimatedRemainingSeconds(
                              preciseRemainingSeconds,
                            );
                            return {...current, phase: "running"};
                          })
                        }
                      />
                      <ActionButton
                        label="Reset"
                        buttonStyle={{width: controlButtonWidths.reset}}
                        disabled={
                          timer.phase === "complete" ||
                          (timer.phase === "paused" &&
                            timer.remainingSeconds >= timer.preset.totalSeconds)
                        }
                        onPress={() => {
                          if (
                            requireResetConfirmation &&
                            timer.phase !== "complete"
                          ) {
                            requestResetConfirmation();
                            return;
                          }
                          const nextTimer = createInitialTimerState(preset);
                          setTimer({...nextTimer, phase: "running"});
                          setAnimatedRemainingSeconds(
                            nextTimer.remainingSeconds,
                          );
                          lastTimerStepAtRef.current = Date.now();
                        }}
                      />
                      <ActionButton
                        label={currentVisualModeLabel}
                        buttonStyle={{width: controlButtonWidths.visualizer}}
                        onPress={openVisualModeSelector}
                      />
                    </View>
                  </Animated.View>
                </View>
              </>
            ) : isLandscape ? (
              <View
                style={[
                  styles.splitLayoutOuter,
                  {paddingBottom: insets.bottom},
                ]}
              >
                <View style={styles.headerRow}>
                  <Text numberOfLines={1} style={styles.title}>
                    Visual Timer
                  </Text>
                  <Pressable
                    style={styles.fullscreenBtn}
                    onPress={() => setIsFullscreen(true)}
                  >
                    <MaterialIcons name="fullscreen" size={28} color="#fff" />
                  </Pressable>
                </View>
                <View style={styles.splitLayout}>
                  {/* LEFT: visual timer with vertical controls to its right */}
                  <View style={styles.splitTimerArea}>
                    <View style={styles.splitTimerCenter}>
                      <View style={styles.timeBlock}>
                        <Text style={[styles.time, {fontSize: timeFontSize}]}>
                          {formatSeconds(timer.remainingSeconds)}
                        </Text>
                        <Text
                          style={styles.selectedTimerName}
                          numberOfLines={1}
                        >
                          {getPresetDisplayName(preset.label)}
                        </Text>
                      </View>
                      {visualMode === "linear" ? (
                        <View
                          style={{
                            height: nonLinearTimerSize,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <View
                            style={[styles.track, {width: nonLinearTimerSize}]}
                          >
                            <View
                              style={[
                                styles.fillPrimary,
                                {
                                  width: `${segments.primaryRatio * 100}%`,
                                  backgroundColor: preset.primaryColor,
                                },
                              ]}
                            />
                            <View
                              style={[
                                styles.fillSecondary,
                                {
                                  left: `${segments.primaryRatio * 100}%`,
                                  width: `${segments.secondaryRatio * 100}%`,
                                  backgroundColor: preset.secondaryColor,
                                },
                              ]}
                            />
                          </View>
                        </View>
                      ) : visualMode === "circular" ? (
                        <CircularFillTimer
                          size={nonLinearTimerSize}
                          primaryRatio={lockedPrimaryRatio}
                          secondaryRatio={lockedSecondaryRatio}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      ) : visualMode === "ring" ? (
                        <RingTimer
                          segments={overlaySegments}
                          size={nonLinearTimerSize}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      ) : (
                        <PieRadialTimer
                          segments={overlaySegments}
                          size={nonLinearTimerSize}
                          primaryColor={preset.primaryColor}
                          secondaryColor={preset.secondaryColor}
                        />
                      )}
                    </View>
                    <View style={styles.splitVerticalControls}>
                      <ActionButton
                        label={
                          timer.phase === "running"
                            ? "Pause"
                            : timer.phase === "complete"
                              ? "Restart"
                              : timer.phase === "paused"
                                ? "Resume"
                                : "Start"
                        }
                        buttonStyle={styles.splitVerticalBtn}
                        onPress={() =>
                          setTimer((current) => {
                            if (current.phase === "running") {
                              const preciseRemainingSeconds =
                                getPreciseRemainingSeconds(current);
                              setAnimatedRemainingSeconds(
                                preciseRemainingSeconds,
                              );
                              return {
                                ...current,
                                remainingSeconds: preciseRemainingSeconds,
                                phase: "paused",
                              };
                            }
                            if (current.phase === "complete") {
                              return {
                                ...createInitialTimerState(preset),
                                phase: "running",
                              };
                            }
                            const preciseRemainingSeconds =
                              getPreciseRemainingSeconds(current);
                            setAnimatedRemainingSeconds(
                              preciseRemainingSeconds,
                            );
                            return {...current, phase: "running"};
                          })
                        }
                      />
                      <ActionButton
                        label="Reset"
                        buttonStyle={styles.splitVerticalBtn}
                        disabled={
                          timer.phase === "complete" ||
                          (timer.phase === "paused" &&
                            timer.remainingSeconds >= timer.preset.totalSeconds)
                        }
                        onPress={() => {
                          if (
                            requireResetConfirmation &&
                            timer.phase !== "complete"
                          ) {
                            requestResetConfirmation();
                            return;
                          }
                          const nextTimer = createInitialTimerState(preset);
                          setTimer({...nextTimer, phase: "running"});
                          setAnimatedRemainingSeconds(
                            nextTimer.remainingSeconds,
                          );
                          lastTimerStepAtRef.current = Date.now();
                        }}
                      />
                      <ActionButton
                        label={currentVisualModeLabel}
                        buttonStyle={styles.splitVerticalBtn}
                        onPress={openVisualModeSelector}
                      />
                      <Pressable
                        style={[
                          styles.actionBtn,
                          styles.splitVerticalBtn,
                          showSettings ? styles.actionBtnActive : null,
                        ]}
                        onPress={() => {
                          setShowSettings((current) => !current);
                          setShowAddPresetForm(false);
                        }}
                      >
                        <MaterialIcons name="settings" size={20} color="#fff" />
                      </Pressable>
                    </View>
                  </View>
                  {/* RIGHT: timer list / settings */}
                  <View
                    style={[styles.splitRight, {width: Math.round(width / 3)}]}
                  >
                    <View style={styles.splitPresetPanel}>
                      {showSettings ? (
                        <SettingsPanel
                          preset={preset}
                          fillBehavior={fillBehavior}
                          onUpdatePreset={updateSelectedPreset}
                          onOpenDurationPicker={() =>
                            openDurationPicker(
                              "presetWarning",
                              preset.warningSeconds,
                            )
                          }
                          onOpenColorPicker={openColorPicker}
                          formatClockMinutesSeconds={formatClockMinutesSeconds}
                        />
                      ) : (
                        <TimerListPanel
                          presets={presets}
                          activePresetId={preset.id}
                          onToggleAddForm={() => {
                            setShowAddPresetForm((current) => !current);
                            setShowSettings(false);
                          }}
                          onRestoreDefaults={onRestoreDefaults}
                          onSelectPreset={onSelectPreset}
                          onDeletePreset={onDeletePreset}
                          getPresetDisplayName={getPresetDisplayName}
                          formatSeconds={formatSeconds}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.topSection}>
                  <View style={[styles.topSectionContent, {gap: sectionGap}]}>
                    <View style={styles.headerRow}>
                      <Text numberOfLines={1} style={styles.title}>
                        Visual Timer
                      </Text>
                      <Pressable
                        style={styles.fullscreenBtn}
                        onPress={() => setIsFullscreen(true)}
                      >
                        <MaterialIcons
                          name="fullscreen"
                          size={28}
                          color="#fff"
                        />
                      </Pressable>
                    </View>
                    <View style={styles.timeBlock}>
                      <Text style={[styles.time, {fontSize: timeFontSize}]}>
                        {formatSeconds(timer.remainingSeconds)}
                      </Text>
                      <Text style={styles.selectedTimerName} numberOfLines={1}>
                        {getPresetDisplayName(preset.label)}
                      </Text>
                    </View>
                    {visualMode === "linear" ? (
                      <View
                        style={{
                          height: nonLinearTimerSize,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <View style={styles.track}>
                          <View
                            style={[
                              styles.fillPrimary,
                              {
                                width: `${segments.primaryRatio * 100}%`,
                                backgroundColor: preset.primaryColor,
                              },
                            ]}
                          />
                          <View
                            style={[
                              styles.fillSecondary,
                              {
                                left: `${segments.primaryRatio * 100}%`,
                                width: `${segments.secondaryRatio * 100}%`,
                                backgroundColor: preset.secondaryColor,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    ) : visualMode === "circular" ? (
                      <CircularFillTimer
                        size={nonLinearTimerSize}
                        primaryRatio={lockedPrimaryRatio}
                        secondaryRatio={lockedSecondaryRatio}
                        primaryColor={preset.primaryColor}
                        secondaryColor={preset.secondaryColor}
                      />
                    ) : visualMode === "ring" ? (
                      <RingTimer
                        segments={overlaySegments}
                        size={nonLinearTimerSize}
                        primaryColor={preset.primaryColor}
                        secondaryColor={preset.secondaryColor}
                      />
                    ) : (
                      <PieRadialTimer
                        segments={overlaySegments}
                        size={nonLinearTimerSize}
                        primaryColor={preset.primaryColor}
                        secondaryColor={preset.secondaryColor}
                      />
                    )}
                  </View>
                </View>
                <View
                  style={[
                    styles.bottomSection,
                    {
                      marginTop: visualizerControlsGap,
                      paddingBottom: insets.bottom,
                      flex: 1,
                    },
                  ]}
                >
                  <View style={styles.row}>
                    <ActionButton
                      label={
                        timer.phase === "running"
                          ? "Pause"
                          : timer.phase === "complete"
                            ? "Restart"
                            : timer.phase === "paused"
                              ? "Resume"
                              : "Start"
                      }
                      buttonStyle={{width: controlButtonWidths.start}}
                      onPress={() =>
                        setTimer((current) => {
                          if (current.phase === "running") {
                            const preciseRemainingSeconds =
                              getPreciseRemainingSeconds(current);
                            setAnimatedRemainingSeconds(
                              preciseRemainingSeconds,
                            );
                            return {
                              ...current,
                              remainingSeconds: preciseRemainingSeconds,
                              phase: "paused",
                            };
                          }
                          if (current.phase === "complete") {
                            return {
                              ...createInitialTimerState(preset),
                              phase: "running",
                            };
                          }
                          const preciseRemainingSeconds =
                            getPreciseRemainingSeconds(current);
                          setAnimatedRemainingSeconds(preciseRemainingSeconds);
                          return {...current, phase: "running"};
                        })
                      }
                    />
                    <ActionButton
                      label="Reset"
                      buttonStyle={{width: controlButtonWidths.reset}}
                      disabled={
                        timer.phase === "complete" ||
                        (timer.phase === "paused" &&
                          timer.remainingSeconds >= timer.preset.totalSeconds)
                      }
                      onPress={() => {
                        if (
                          requireResetConfirmation &&
                          timer.phase !== "complete"
                        ) {
                          requestResetConfirmation();
                          return;
                        }
                        const nextTimer = createInitialTimerState(preset);
                        setTimer({...nextTimer, phase: "running"});
                        setAnimatedRemainingSeconds(nextTimer.remainingSeconds);
                        lastTimerStepAtRef.current = Date.now();
                      }}
                    />
                    <ActionButton
                      label={currentVisualModeLabel}
                      buttonStyle={{width: controlButtonWidths.visualizer}}
                      onPress={openVisualModeSelector}
                    />
                    <Pressable
                      style={[
                        styles.actionBtn,
                        {width: controlButtonWidths.settings},
                        showSettings ? styles.actionBtnActive : null,
                      ]}
                      onPress={() => {
                        setShowSettings((current) => !current);
                        setShowAddPresetForm(false);
                      }}
                    >
                      <MaterialIcons name="settings" size={20} color="#fff" />
                    </Pressable>
                  </View>
                  <View
                    style={[
                      styles.presetPanel,
                      {
                        height: presetPanelHeight,
                        maxHeight: presetPanelMaxHeight,
                      },
                    ]}
                  >
                    {showSettings ? (
                      <SettingsPanel
                        preset={preset}
                        fillBehavior={fillBehavior}
                        onUpdatePreset={updateSelectedPreset}
                        onOpenDurationPicker={() =>
                          openDurationPicker(
                            "presetWarning",
                            preset.warningSeconds,
                          )
                        }
                        onOpenColorPicker={openColorPicker}
                        formatClockMinutesSeconds={formatClockMinutesSeconds}
                      />
                    ) : (
                      <TimerListPanel
                        presets={presets}
                        activePresetId={preset.id}
                        onToggleAddForm={() => {
                          setShowAddPresetForm((current) => !current);
                          setShowSettings(false);
                        }}
                        onRestoreDefaults={onRestoreDefaults}
                        onSelectPreset={onSelectPreset}
                        onDeletePreset={onDeletePreset}
                        getPresetDisplayName={getPresetDisplayName}
                        formatSeconds={formatSeconds}
                      />
                    )}
                  </View>
                </View>
              </>
            )}
          </>
        )}

        {showAddPresetForm ? (
          <Modal
            visible
            transparent
            animationType="fade"
            supportedOrientations={[
              "portrait",
              "portrait-upside-down",
              "landscape",
              "landscape-left",
              "landscape-right",
            ]}
            onRequestClose={() => setShowAddPresetForm(false)}
          >
            <View style={styles.visualModeModalOverlay}>
              <View
                style={[
                  styles.paletteModalCard,
                  isLandscape && {maxWidth: 600},
                ]}
              >
                <ScrollView
                  style={{maxHeight: height * 0.8}}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {isLandscape ? (
                    <View style={{flexDirection: "row", gap: 8}}>
                      <View style={{flex: 1, gap: 6}}>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Name
                          </Text>
                          <Pressable
                            style={[
                              styles.colorInput,
                              styles.flexInput,
                              styles.textInputTrigger,
                            ]}
                            onPress={() => openTextEntry("newLabel")}
                          >
                            <Text
                              style={
                                newLabel
                                  ? styles.textInputValue
                                  : styles.textInputPlaceholder
                              }
                              numberOfLines={1}
                            >
                              {newLabel || "Custom timer"}
                            </Text>
                          </Pressable>
                        </View>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Set Time
                          </Text>
                          <Pressable
                            style={styles.timeTriggerBtn}
                            onPress={() =>
                              openDurationPicker(
                                "newDuration",
                                getNewDurationSeconds(),
                              )
                            }
                          >
                            <Text
                              style={styles.timeTriggerLabel}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.75}
                            >
                              {formatSeconds(getNewDurationSeconds())}
                            </Text>
                          </Pressable>
                        </View>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Warning At
                          </Text>
                          <Pressable
                            style={styles.timeTriggerBtn}
                            onPress={() =>
                              openDurationPicker(
                                "newWarning",
                                getNewWarningSeconds(),
                              )
                            }
                          >
                            <Text
                              style={styles.timeTriggerLabel}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.75}
                            >
                              {formatClockMinutesSeconds(
                                getNewWarningSeconds(),
                              )}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                      <View style={{flex: 1, gap: 6}}>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Fill Motion
                          </Text>
                          <View style={styles.fillBehaviorButtons}>
                            <Pressable
                              style={[
                                styles.actionBtn,
                                styles.fillBehaviorBtn,
                                newFillBehavior === "tick"
                                  ? styles.actionBtnActive
                                  : null,
                              ]}
                              onPress={() => setNewFillBehavior("tick")}
                            >
                              <Text
                                style={styles.fillBehaviorLabel}
                                numberOfLines={1}
                              >
                                Tick
                              </Text>
                            </Pressable>
                            <Pressable
                              style={[
                                styles.actionBtn,
                                styles.fillBehaviorBtn,
                                newFillBehavior === "smooth"
                                  ? styles.actionBtnActive
                                  : null,
                              ]}
                              onPress={() => setNewFillBehavior("smooth")}
                            >
                              <Text
                                style={styles.fillBehaviorLabel}
                                numberOfLines={1}
                              >
                                Smooth
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Primary Color
                          </Text>
                          <Pressable
                            style={styles.colorPickerTrigger}
                            onPress={() => openColorPicker("newPrimary")}
                          >
                            <View
                              style={[
                                styles.colorSwatch,
                                {backgroundColor: newPrimaryColor},
                              ]}
                            />
                            <Text
                              style={styles.colorPickerValue}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.75}
                            >
                              {newPrimaryColor.toUpperCase()}
                            </Text>
                          </Pressable>
                        </View>
                        <View style={styles.colorRow}>
                          <Text
                            style={[styles.colorLabel, styles.colorLabelSm]}
                          >
                            Warning Color
                          </Text>
                          <Pressable
                            style={styles.colorPickerTrigger}
                            onPress={() => openColorPicker("newSecondary")}
                          >
                            <View
                              style={[
                                styles.colorSwatch,
                                {backgroundColor: newSecondaryColor},
                              ]}
                            />
                            <Text
                              style={styles.colorPickerValue}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.75}
                            >
                              {newSecondaryColor.toUpperCase()}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View style={{gap: 8}}>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Name</Text>
                        <Pressable
                          style={[
                            styles.colorInput,
                            styles.flexInput,
                            styles.textInputTrigger,
                          ]}
                          onPress={() => openTextEntry("newLabel")}
                        >
                          <Text
                            style={
                              newLabel
                                ? styles.textInputValue
                                : styles.textInputPlaceholder
                            }
                            numberOfLines={1}
                          >
                            {newLabel || "Custom timer"}
                          </Text>
                        </Pressable>
                      </View>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Set Time</Text>
                        <Pressable
                          style={styles.timeTriggerBtn}
                          onPress={() =>
                            openDurationPicker(
                              "newDuration",
                              getNewDurationSeconds(),
                            )
                          }
                        >
                          <Text
                            style={styles.timeTriggerLabel}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.75}
                          >
                            {formatSeconds(getNewDurationSeconds())}
                          </Text>
                        </Pressable>
                      </View>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Warning At</Text>
                        <Pressable
                          style={styles.timeTriggerBtn}
                          onPress={() =>
                            openDurationPicker(
                              "newWarning",
                              getNewWarningSeconds(),
                            )
                          }
                        >
                          <Text
                            style={styles.timeTriggerLabel}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.75}
                          >
                            {formatClockMinutesSeconds(getNewWarningSeconds())}
                          </Text>
                        </Pressable>
                      </View>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Fill Motion</Text>
                        <View style={styles.fillBehaviorButtons}>
                          <Pressable
                            style={[
                              styles.actionBtn,
                              styles.fillBehaviorBtn,
                              newFillBehavior === "tick"
                                ? styles.actionBtnActive
                                : null,
                            ]}
                            onPress={() => setNewFillBehavior("tick")}
                          >
                            <Text
                              style={styles.fillBehaviorLabel}
                              numberOfLines={1}
                            >
                              Tick
                            </Text>
                          </Pressable>
                          <Pressable
                            style={[
                              styles.actionBtn,
                              styles.fillBehaviorBtn,
                              newFillBehavior === "smooth"
                                ? styles.actionBtnActive
                                : null,
                            ]}
                            onPress={() => setNewFillBehavior("smooth")}
                          >
                            <Text
                              style={styles.fillBehaviorLabel}
                              numberOfLines={1}
                            >
                              Smooth
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Primary Color</Text>
                        <Pressable
                          style={styles.colorPickerTrigger}
                          onPress={() => openColorPicker("newPrimary")}
                        >
                          <View
                            style={[
                              styles.colorSwatch,
                              {backgroundColor: newPrimaryColor},
                            ]}
                          />
                          <Text
                            style={styles.colorPickerValue}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.75}
                          >
                            {newPrimaryColor.toUpperCase()}
                          </Text>
                        </Pressable>
                      </View>
                      <View style={styles.colorRow}>
                        <Text style={styles.colorLabel}>Warning Color</Text>
                        <Pressable
                          style={styles.colorPickerTrigger}
                          onPress={() => openColorPicker("newSecondary")}
                        >
                          <View
                            style={[
                              styles.colorSwatch,
                              {backgroundColor: newSecondaryColor},
                            ]}
                          />
                          <Text
                            style={styles.colorPickerValue}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.75}
                          >
                            {newSecondaryColor.toUpperCase()}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                  <View style={[styles.newPresetActions]}>
                    <ActionButton
                      label="Cancel"
                      onPress={() => setShowAddPresetForm(false)}
                      variant="danger"
                    />
                    <ActionButton
                      label="Save Timer"
                      onPress={onAddPreset}
                      variant="primary"
                    />
                  </View>
                </ScrollView>
              </View>
              {/* Inline sub-pickers – rendered as absolute Views inside this Modal
                  to avoid iOS "already presenting" error with stacked Modals */}
              {activeDurationPickerTarget ? (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0,0,0,0.45)",
                    justifyContent: "flex-end",
                  }}
                >
                  <View style={styles.pickerSheet}>
                    <View style={styles.pickerToolbar}>
                      <Pressable
                        onPress={() => setActiveDurationPickerTarget(null)}
                      >
                        <Text
                          style={[
                            styles.pickerToolbarBtn,
                            styles.cancelTextBtn,
                          ]}
                        >
                          Close
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          applyDurationPickerSelection();
                          setActiveDurationPickerTarget(null);
                        }}
                      >
                        <Text
                          style={[styles.pickerToolbarBtn, styles.saveTextBtn]}
                        >
                          Done
                        </Text>
                      </Pressable>
                    </View>
                    <View style={styles.durationPickerRow}>
                      {activeDurationPickerTarget === "newDuration" ? (
                        <View style={styles.durationPickerColumn}>
                          <Text style={styles.durationPickerLabel}>Hours</Text>
                          <Picker
                            selectedValue={pickerHours}
                            onValueChange={(value) =>
                              setPickerHours(String(value))
                            }
                            style={styles.durationPickerWheel}
                            dropdownIconColor="#fff"
                          >
                            {HOUR_OPTIONS.map((option) => (
                              <Picker.Item
                                key={`fi-dur-h-${option}`}
                                label={option}
                                value={option}
                              />
                            ))}
                          </Picker>
                        </View>
                      ) : null}
                      <View style={styles.durationPickerColumn}>
                        <Text style={styles.durationPickerLabel}>Minutes</Text>
                        <Picker
                          selectedValue={pickerMinutes}
                          onValueChange={(value) =>
                            setPickerMinutes(String(value))
                          }
                          style={styles.durationPickerWheel}
                          dropdownIconColor="#fff"
                        >
                          {activeDurationPickerTarget === "newDuration"
                            ? MINUTE_OPTIONS.map((option) => (
                                <Picker.Item
                                  key={`fi-dur-m-${option}`}
                                  label={option.padStart(2, "0")}
                                  value={option}
                                />
                              ))
                            : Array.from(
                                {
                                  length:
                                    Math.floor(getNewDurationSeconds() / 60) +
                                    1,
                                },
                                (_, index) => (
                                  <Picker.Item
                                    key={`fi-dur-m-${index}`}
                                    label={String(index).padStart(2, "0")}
                                    value={String(index)}
                                  />
                                ),
                              )}
                        </Picker>
                      </View>
                      <View style={styles.durationPickerColumn}>
                        <Text style={styles.durationPickerLabel}>Seconds</Text>
                        <Picker
                          selectedValue={pickerSeconds}
                          onValueChange={(value) =>
                            setPickerSeconds(String(value))
                          }
                          style={styles.durationPickerWheel}
                          dropdownIconColor="#fff"
                        >
                          {SECOND_OPTIONS.map((option) => (
                            <Picker.Item
                              key={`fi-dur-s-${option}`}
                              label={option.padStart(2, "0")}
                              value={option}
                            />
                          ))}
                        </Picker>
                      </View>
                    </View>
                  </View>
                </View>
              ) : null}
              {activeColorPickerTarget ? (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0,0,0,0.45)",
                    justifyContent: "flex-end",
                  }}
                >
                  <View
                    style={[
                      styles.pickerSheet,
                      colorPickerSheetHeight
                        ? {height: colorPickerSheetHeight}
                        : null,
                    ]}
                    onLayout={(event) => {
                      if (colorPickerSheetHeight) {
                        return;
                      }
                      setColorPickerSheetHeight(
                        event.nativeEvent.layout.height,
                      );
                    }}
                  >
                    <View style={styles.pickerToolbar}>
                      <Pressable
                        onPress={() => {
                          setActiveColorPickerTarget(null);
                          setShowCustomColorInput(false);
                          setShowColorDeleteMode(false);
                          setShowPalettePicker(false);
                          setColorPickerSheetHeight(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.pickerToolbarBtn,
                            styles.cancelTextBtn,
                          ]}
                        >
                          Close
                        </Text>
                      </Pressable>
                      <Text style={styles.colorPickerTitle}>Pick Color</Text>
                      <Pressable
                        style={[
                          styles.colorPickerDeleteToggle,
                          showColorDeleteMode
                            ? styles.colorPickerDeleteToggleActive
                            : null,
                        ]}
                        onPress={() =>
                          setShowColorDeleteMode((current) => !current)
                        }
                      >
                        <MaterialIcons
                          name="delete"
                          size={20}
                          color={showColorDeleteMode ? "#f28b96" : "#fff"}
                        />
                      </Pressable>
                    </View>
                    <View
                      style={[
                        styles.colorPickerGrid,
                        styles.colorPickerGridTopRow,
                      ]}
                    >
                      {visibleCustomColors.map((color) => {
                        const isActive = getActiveColorValue() === color;
                        return (
                          <Pressable
                            key={`fi-cus-${color}`}
                            style={[
                              styles.colorPickerSwatch,
                              {backgroundColor: color},
                              isActive ? styles.colorPickerSwatchActive : null,
                            ]}
                            onPress={() => onPaletteColorPress(color)}
                          >
                            {showColorDeleteMode ? (
                              <View style={styles.colorPickerDeleteBadge}>
                                <Text style={styles.colorPickerDeleteBadgeText}>
                                  ✕
                                </Text>
                              </View>
                            ) : null}
                          </Pressable>
                        );
                      })}
                      <Pressable
                        style={styles.colorPickerCustomBtn}
                        onPress={() => {
                          setShowColorDeleteMode(false);
                          setShowCustomColorInput(true);
                          openTextEntry("customColor");
                        }}
                      >
                        <Text style={styles.colorPickerCustomBtnText}>
                          Custom...
                        </Text>
                      </Pressable>
                    </View>
                    <View style={styles.colorPickerGrid}>
                      {visibleDefaultPaletteColors.map((color) => {
                        const isActive = getActiveColorValue() === color;
                        return (
                          <Pressable
                            key={`fi-def-${color}`}
                            style={[
                              styles.colorPickerSwatch,
                              {backgroundColor: color},
                              isActive ? styles.colorPickerSwatchActive : null,
                            ]}
                            onPress={() => onPaletteColorPress(color)}
                          >
                            {showColorDeleteMode ? (
                              <View style={styles.colorPickerDeleteBadge}>
                                <Text style={styles.colorPickerDeleteBadgeText}>
                                  ✕
                                </Text>
                              </View>
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                    <View style={styles.colorPickerActionsRow}>
                      <Pressable
                        style={styles.colorPickerRestoreBtn}
                        onPress={restoreDefaultPalette}
                      >
                        <Text style={styles.colorPickerRestoreBtnText}>
                          Restore Default Palette
                        </Text>
                      </Pressable>
                      <Pressable
                        style={styles.colorPickerRestoreBtn}
                        onPress={() => setShowPalettePicker(true)}
                      >
                        <Text style={styles.colorPickerRestoreBtnText}>
                          Select Default Pallette
                        </Text>
                      </Pressable>
                    </View>
                    {showCustomColorInput ? (
                      <View style={styles.inlineModalOverlay}>
                        <View style={styles.inlineModalCard}>
                          <Text style={styles.inlineModalTitle}>
                            Custom Color
                          </Text>
                          <Pressable
                            style={[
                              styles.customColorInput,
                              styles.textInputTrigger,
                            ]}
                            onPress={() => openTextEntry("customColor")}
                          >
                            <Text
                              style={
                                customColorDraft
                                  ? styles.textInputValue
                                  : styles.textInputPlaceholder
                              }
                              numberOfLines={1}
                            >
                              {customColorDraft || "#RRGGBB"}
                            </Text>
                          </Pressable>
                          <View style={styles.inlineModalActions}>
                            <Pressable
                              style={styles.inlineModalCloseBtn}
                              onPress={() => setShowCustomColorInput(false)}
                            >
                              <Text style={styles.inlineModalCloseText}>
                                Close
                              </Text>
                            </Pressable>
                            <Pressable
                              style={[
                                styles.customColorApplyBtn,
                                !normalizedCustomColor
                                  ? styles.customColorApplyBtnDisabled
                                  : null,
                              ]}
                              disabled={!normalizedCustomColor}
                              onPress={() => {
                                applyCustomColorSelection();
                                setShowCustomColorInput(false);
                              }}
                            >
                              <Text style={styles.customColorApplyLabel}>
                                Apply
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    ) : null}
                  </View>
                  {showPalettePicker ? (
                    <View style={styles.inlineModalOverlay}>
                      <View style={styles.paletteModalCard}>
                        <Text style={styles.paletteModalTitle}>
                          Select Default Pallette
                        </Text>
                        <ScrollView
                          style={styles.paletteModalList}
                          contentContainerStyle={styles.paletteModalListContent}
                          showsVerticalScrollIndicator
                        >
                          {PALETTE_OPTIONS.map((palette) => (
                            <Pressable
                              key={palette.id}
                              style={[
                                styles.paletteModalOption,
                                palette.id === selectedDefaultPaletteId
                                  ? styles.paletteModalOptionActive
                                  : null,
                              ]}
                              onPress={() => applyDefaultPalette(palette.id)}
                            >
                              <Text style={styles.paletteModalOptionText}>
                                {palette.label}
                              </Text>
                            </Pressable>
                          ))}
                        </ScrollView>
                        <Pressable
                          style={styles.paletteModalCancelBtn}
                          onPress={() => setShowPalettePicker(false)}
                        >
                          <Text style={styles.paletteModalCancelText}>
                            Close
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
                </View>
              ) : null}
              {activeTextEntryTarget ? (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0,0,0,0.45)",
                    justifyContent: "flex-end",
                  }}
                >
                  <View
                    style={[
                      styles.textEntryBottomZone,
                      {paddingBottom: keyboardHeight + 12},
                    ]}
                  >
                    <View style={styles.textEntryCard}>
                      <Text style={styles.textEntryTitle}>
                        {activeTextEntryTarget === "newLabel"
                          ? "Timer Name"
                          : "Custom Color"}
                      </Text>
                      <TextInput
                        ref={textEntryInputRef}
                        value={textEntryDraft}
                        onChangeText={setTextEntryDraft}
                        autoCapitalize={
                          activeTextEntryTarget === "newLabel"
                            ? "words"
                            : "characters"
                        }
                        autoCorrect={false}
                        placeholder={
                          activeTextEntryTarget === "newLabel"
                            ? "Custom timer"
                            : "#RRGGBB"
                        }
                        placeholderTextColor="#8a8a8a"
                        style={styles.textEntryInput}
                        autoFocus
                        returnKeyType="done"
                        blurOnSubmit
                        onSubmitEditing={submitTextEntry}
                      />
                      <View style={styles.textEntryActions}>
                        <Pressable
                          style={styles.textEntryCancelBtn}
                          onPress={closeTextEntry}
                        >
                          <Text style={styles.textEntryCancelText}>Cancel</Text>
                        </Pressable>
                        <Pressable
                          style={styles.textEntrySubmitBtn}
                          onPress={submitTextEntry}
                        >
                          <Text style={styles.textEntrySubmitText}>Submit</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ) : null}
            </View>
          </Modal>
        ) : null}

        {showVisualModePicker ? (
          <Modal
            visible
            transparent
            animationType="fade"
            onRequestClose={() => setShowVisualModePicker(false)}
          >
            <View style={styles.visualModeModalOverlay}>
              <View style={styles.paletteModalCard}>
                <Text style={styles.paletteModalTitle}>Select Visualizer</Text>
                <ScrollView
                  style={styles.paletteModalList}
                  contentContainerStyle={styles.paletteModalListContent}
                  showsVerticalScrollIndicator
                >
                  {VISUAL_MODE_OPTIONS.map((option) => (
                    <Pressable
                      key={option.value}
                      style={[
                        styles.paletteModalOption,
                        option.value === visualMode
                          ? styles.paletteModalOptionActive
                          : null,
                      ]}
                      onPress={() => {
                        setVisualMode(option.value);
                        setShowVisualModePicker(false);
                      }}
                    >
                      <Text style={styles.paletteModalOptionText}>
                        {option.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Pressable
                  style={styles.paletteModalCancelBtn}
                  onPress={() => setShowVisualModePicker(false)}
                >
                  <Text style={styles.paletteModalCancelText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        ) : null}

        {showRestartConfirm ? (
          <Modal
            visible
            transparent
            animationType="fade"
            onRequestClose={cancelResetTimer}
          >
            <View style={styles.visualModeModalOverlay}>
              <View style={styles.restartConfirmCard}>
                <Text style={styles.restartConfirmTitle}>Restart Timer?</Text>
                <View style={styles.restartConfirmActions}>
                  <Pressable
                    style={styles.textEntryCancelBtn}
                    onPress={cancelResetTimer}
                  >
                    <Text style={styles.textEntryCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={styles.textEntrySubmitBtn}
                    onPress={confirmResetTimer}
                  >
                    <Text style={styles.textEntrySubmitText}>Confirm</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
        ) : null}

        {activeDurationPickerTarget && !showAddPresetForm ? (
          <Modal
            visible
            transparent
            animationType="slide"
            supportedOrientations={[
              "portrait",
              "portrait-upside-down",
              "landscape",
              "landscape-left",
              "landscape-right",
            ]}
            onRequestClose={() => setActiveDurationPickerTarget(null)}
          >
            <View style={styles.pickerOverlay}>
              <View style={styles.pickerSheet}>
                <View style={styles.pickerToolbar}>
                  <Pressable
                    onPress={() => setActiveDurationPickerTarget(null)}
                  >
                    <Text
                      style={[styles.pickerToolbarBtn, styles.cancelTextBtn]}
                    >
                      Close
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      applyDurationPickerSelection();
                      setActiveDurationPickerTarget(null);
                    }}
                  >
                    <Text style={[styles.pickerToolbarBtn, styles.saveTextBtn]}>
                      Done
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.durationPickerRow}>
                  {activeDurationPickerTarget === "newDuration" ? (
                    <View style={styles.durationPickerColumn}>
                      <Text style={styles.durationPickerLabel}>Hours</Text>
                      <Picker
                        selectedValue={pickerHours}
                        onValueChange={(value) => setPickerHours(String(value))}
                        style={styles.durationPickerWheel}
                        dropdownIconColor="#fff"
                      >
                        {HOUR_OPTIONS.map((option) => (
                          <Picker.Item
                            key={`duration-hour-${option}`}
                            label={option}
                            value={option}
                          />
                        ))}
                      </Picker>
                    </View>
                  ) : null}
                  <View style={styles.durationPickerColumn}>
                    <Text style={styles.durationPickerLabel}>Minutes</Text>
                    <Picker
                      selectedValue={pickerMinutes}
                      onValueChange={(value) => setPickerMinutes(String(value))}
                      style={styles.durationPickerWheel}
                      dropdownIconColor="#fff"
                    >
                      {activeDurationPickerTarget === "newDuration"
                        ? MINUTE_OPTIONS.map((option) => (
                            <Picker.Item
                              key={`duration-minute-${option}`}
                              label={option.padStart(2, "0")}
                              value={option}
                            />
                          ))
                        : Array.from(
                            {
                              length:
                                Math.floor(
                                  (activeDurationPickerTarget === "newWarning"
                                    ? getNewDurationSeconds()
                                    : preset.totalSeconds) / 60,
                                ) + 1,
                            },
                            (_, index) => (
                              <Picker.Item
                                key={`duration-minute-${index}`}
                                label={String(index).padStart(2, "0")}
                                value={String(index)}
                              />
                            ),
                          )}
                    </Picker>
                  </View>
                  <View style={styles.durationPickerColumn}>
                    <Text style={styles.durationPickerLabel}>Seconds</Text>
                    <Picker
                      selectedValue={pickerSeconds}
                      onValueChange={(value) => setPickerSeconds(String(value))}
                      style={styles.durationPickerWheel}
                      dropdownIconColor="#fff"
                    >
                      {SECOND_OPTIONS.map((option) => (
                        <Picker.Item
                          key={`duration-second-${option}`}
                          label={option.padStart(2, "0")}
                          value={option}
                        />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>
            </View>
          </Modal>
        ) : null}

        {activeColorPickerTarget && !showAddPresetForm ? (
          <Modal
            visible
            transparent
            animationType="slide"
            supportedOrientations={[
              "portrait",
              "portrait-upside-down",
              "landscape",
              "landscape-left",
              "landscape-right",
            ]}
            onRequestClose={() => {
              setActiveColorPickerTarget(null);
              setShowCustomColorInput(false);
              setShowColorDeleteMode(false);
              setShowPalettePicker(false);
              setColorPickerSheetHeight(null);
            }}
          >
            <View style={styles.pickerOverlay}>
              <View
                style={[
                  styles.pickerSheet,
                  colorPickerSheetHeight
                    ? {height: colorPickerSheetHeight}
                    : null,
                ]}
                onLayout={(event) => {
                  if (colorPickerSheetHeight) {
                    return;
                  }

                  setColorPickerSheetHeight(event.nativeEvent.layout.height);
                }}
              >
                <View style={styles.pickerToolbar}>
                  <Pressable
                    onPress={() => {
                      setActiveColorPickerTarget(null);
                      setShowCustomColorInput(false);
                      setShowColorDeleteMode(false);
                      setShowPalettePicker(false);
                      setColorPickerSheetHeight(null);
                    }}
                  >
                    <Text
                      style={[styles.pickerToolbarBtn, styles.cancelTextBtn]}
                    >
                      Close
                    </Text>
                  </Pressable>
                  <Text style={styles.colorPickerTitle}>Pick Color</Text>
                  <Pressable
                    style={[
                      styles.colorPickerDeleteToggle,
                      showColorDeleteMode
                        ? styles.colorPickerDeleteToggleActive
                        : null,
                    ]}
                    onPress={() =>
                      setShowColorDeleteMode((current) => !current)
                    }
                  >
                    <MaterialIcons
                      name="delete"
                      size={20}
                      color={showColorDeleteMode ? "#f28b96" : "#fff"}
                    />
                  </Pressable>
                </View>
                <View
                  style={[styles.colorPickerGrid, styles.colorPickerGridTopRow]}
                >
                  {visibleCustomColors.map((color) => {
                    const isActive = getActiveColorValue() === color;
                    return (
                      <Pressable
                        key={`custom-${color}`}
                        style={[
                          styles.colorPickerSwatch,
                          {backgroundColor: color},
                          isActive ? styles.colorPickerSwatchActive : null,
                        ]}
                        onPress={() => onPaletteColorPress(color)}
                      >
                        {showColorDeleteMode ? (
                          <View style={styles.colorPickerDeleteBadge}>
                            <Text style={styles.colorPickerDeleteBadgeText}>
                              ✕
                            </Text>
                          </View>
                        ) : null}
                      </Pressable>
                    );
                  })}
                  <Pressable
                    style={styles.colorPickerCustomBtn}
                    onPress={() => {
                      setShowColorDeleteMode(false);
                      setShowCustomColorInput(true);
                      openTextEntry("customColor");
                    }}
                  >
                    <Text style={styles.colorPickerCustomBtnText}>
                      Custom...
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.colorPickerGrid}>
                  {visibleDefaultPaletteColors.map((color) => {
                    const isActive = getActiveColorValue() === color;
                    return (
                      <Pressable
                        key={`default-${color}`}
                        style={[
                          styles.colorPickerSwatch,
                          {backgroundColor: color},
                          isActive ? styles.colorPickerSwatchActive : null,
                        ]}
                        onPress={() => onPaletteColorPress(color)}
                      >
                        {showColorDeleteMode ? (
                          <View style={styles.colorPickerDeleteBadge}>
                            <Text style={styles.colorPickerDeleteBadgeText}>
                              ✕
                            </Text>
                          </View>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.colorPickerActionsRow}>
                  <Pressable
                    style={styles.colorPickerRestoreBtn}
                    onPress={restoreDefaultPalette}
                  >
                    <Text style={styles.colorPickerRestoreBtnText}>
                      Restore Default Palette
                    </Text>
                  </Pressable>
                  <Pressable
                    style={styles.colorPickerRestoreBtn}
                    onPress={() => setShowPalettePicker(true)}
                  >
                    <Text style={styles.colorPickerRestoreBtnText}>
                      Select Default Pallette
                    </Text>
                  </Pressable>
                </View>
                {showCustomColorInput ? (
                  <View style={styles.inlineModalOverlay}>
                    <View style={styles.inlineModalCard}>
                      <Text style={styles.inlineModalTitle}>Custom Color</Text>
                      <Pressable
                        style={[
                          styles.customColorInput,
                          styles.textInputTrigger,
                        ]}
                        onPress={() => openTextEntry("customColor")}
                      >
                        <Text
                          style={
                            customColorDraft
                              ? styles.textInputValue
                              : styles.textInputPlaceholder
                          }
                          numberOfLines={1}
                        >
                          {customColorDraft || "#RRGGBB"}
                        </Text>
                      </Pressable>
                      <View style={styles.inlineModalActions}>
                        <Pressable
                          style={styles.inlineModalCloseBtn}
                          onPress={() => setShowCustomColorInput(false)}
                        >
                          <Text style={styles.inlineModalCloseText}>Close</Text>
                        </Pressable>
                        <Pressable
                          style={[
                            styles.customColorApplyBtn,
                            !normalizedCustomColor
                              ? styles.customColorApplyBtnDisabled
                              : null,
                          ]}
                          disabled={!normalizedCustomColor}
                          onPress={() => {
                            applyCustomColorSelection();
                            setShowCustomColorInput(false);
                          }}
                        >
                          <Text style={styles.customColorApplyLabel}>
                            Apply
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ) : null}
              </View>
              {showPalettePicker ? (
                <View style={styles.inlineModalOverlay}>
                  <View style={styles.paletteModalCard}>
                    <Text style={styles.paletteModalTitle}>
                      Select Default Pallette
                    </Text>
                    <ScrollView
                      style={styles.paletteModalList}
                      contentContainerStyle={styles.paletteModalListContent}
                      showsVerticalScrollIndicator
                    >
                      {PALETTE_OPTIONS.map((palette) => (
                        <Pressable
                          key={palette.id}
                          style={[
                            styles.paletteModalOption,
                            palette.id === selectedDefaultPaletteId
                              ? styles.paletteModalOptionActive
                              : null,
                          ]}
                          onPress={() => applyDefaultPalette(palette.id)}
                        >
                          <Text style={styles.paletteModalOptionText}>
                            {palette.label}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                    <Pressable
                      style={styles.paletteModalCancelBtn}
                      onPress={() => setShowPalettePicker(false)}
                    >
                      <Text style={styles.paletteModalCancelText}>Close</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </View>
          </Modal>
        ) : null}

        {activeTextEntryTarget && !showAddPresetForm ? (
          <Modal
            visible
            transparent
            animationType="fade"
            supportedOrientations={[
              "portrait",
              "portrait-upside-down",
              "landscape",
              "landscape-left",
              "landscape-right",
            ]}
            onRequestClose={closeTextEntry}
          >
            <View style={styles.textEntryOverlay}>
              <View
                style={[
                  styles.textEntryBottomZone,
                  {paddingBottom: keyboardHeight + 12},
                ]}
              >
                <View style={styles.textEntryCard}>
                  <Text style={styles.textEntryTitle}>
                    {activeTextEntryTarget === "newLabel"
                      ? "Timer Name"
                      : "Custom Color"}
                  </Text>
                  <TextInput
                    ref={textEntryInputRef}
                    value={textEntryDraft}
                    onChangeText={setTextEntryDraft}
                    autoCapitalize={
                      activeTextEntryTarget === "newLabel"
                        ? "words"
                        : "characters"
                    }
                    autoCorrect={false}
                    placeholder={
                      activeTextEntryTarget === "newLabel"
                        ? "Custom timer"
                        : "#RRGGBB"
                    }
                    placeholderTextColor="#8a8a8a"
                    style={styles.textEntryInput}
                    autoFocus
                    returnKeyType="done"
                    blurOnSubmit
                    onSubmitEditing={submitTextEntry}
                  />
                  <View style={styles.textEntryActions}>
                    <Pressable
                      style={styles.textEntryCancelBtn}
                      onPress={closeTextEntry}
                    >
                      <Text style={styles.textEntryCancelText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      style={styles.textEntrySubmitBtn}
                      onPress={submitTextEntry}
                    >
                      <Text style={styles.textEntrySubmitText}>Submit</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </Modal>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  active,
  variant,
  buttonStyle,
  labelStyle,
  disabled,
}: {
  label: string;
  onPress: () => void;
  active?: boolean;
  variant?: "default" | "primary" | "danger";
  buttonStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<import("react-native").TextStyle>;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionBtn,
        buttonStyle,
        variant === "primary" ? styles.actionBtnPrimary : null,
        variant === "danger" ? styles.actionBtnDanger : null,
        active ? styles.actionBtnActive : null,
        disabled ? styles.actionBtnDisabled : null,
      ]}
    >
      <Text
        style={[
          styles.actionLabel,
          variant === "primary" ? styles.actionLabelPrimary : null,
          variant === "danger" ? styles.actionLabelDanger : null,
          labelStyle,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function CircularFillTimer({
  size,
  primaryRatio,
  secondaryRatio,
  primaryColor,
  secondaryColor,
}: {
  size: number;
  primaryRatio: number;
  secondaryRatio: number;
  primaryColor: string;
  secondaryColor: string;
}) {
  const ringWidth = 6;
  const radius = size / 2 - ringWidth / 2;
  const clipId = `circular-fill-clip-${Math.round(size)}`;
  const boundedPrimary = Math.max(0, Math.min(1, primaryRatio));
  const boundedSecondary = Math.max(
    0,
    Math.min(1 - boundedPrimary, secondaryRatio),
  );
  const primaryHeight = size * boundedPrimary;
  const secondaryHeight = size * boundedSecondary;
  const primaryY = size - primaryHeight;
  const secondaryY = primaryY - secondaryHeight;

  return (
    <View
      style={[styles.circleTrack, {width: size, height: size, borderWidth: 0}]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id={clipId}>
            <Circle cx={size / 2} cy={size / 2} r={radius} />
          </ClipPath>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={radius} fill="#2a2a2a" />
        <Rect
          x={0}
          y={0}
          width={size}
          height={size}
          fill="#2a2a2a"
          clipPath={`url(#${clipId})`}
        />
        <Rect
          x={0}
          y={primaryY}
          width={size}
          height={primaryHeight}
          fill={primaryColor}
          clipPath={`url(#${clipId})`}
        />
        <Rect
          x={0}
          y={secondaryY}
          width={size}
          height={secondaryHeight}
          fill={secondaryColor}
          clipPath={`url(#${clipId})`}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2a2a2a"
          strokeWidth={ringWidth}
          fill="none"
        />
      </Svg>
    </View>
  );
}

function RingTimer({
  segments,
  size,
  primaryColor,
  secondaryColor,
}: {
  segments: TimerFillSegments;
  size: number;
  primaryColor: string;
  secondaryColor: string;
}) {
  const strokeWidth = Math.max(12, Math.round(size * 0.07));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const primaryLength = circumference * segments.primaryRatio;
  const secondaryLength = circumference * segments.secondaryRatio;

  return (
    <View style={styles.radialWrap}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2a2a2a"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={primaryColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${primaryLength} ${circumference}`}
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={secondaryColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${secondaryLength} ${circumference}`}
            strokeDashoffset={-primaryLength}
          />
        </G>
      </Svg>
    </View>
  );
}

function PieRadialTimer({
  segments,
  size,
  primaryColor,
  secondaryColor,
}: {
  segments: TimerFillSegments;
  size: number;
  primaryColor: string;
  secondaryColor: string;
}) {
  const radius = size / 2;
  const center = size / 2;
  const fullCircle = 1;

  const primaryPath = getSectorPath({
    startRatio: 0,
    endRatio: segments.primaryRatio,
    center,
    radius,
  });

  const secondaryPath = getSectorPath({
    startRatio: segments.primaryRatio,
    endRatio: segments.progressRatio,
    center,
    radius,
  });

  return (
    <View style={styles.radialWrap}>
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} fill="#2a2a2a" />
        {segments.primaryRatio >= fullCircle ? (
          <Circle cx={center} cy={center} r={radius} fill={primaryColor} />
        ) : primaryPath ? (
          <Path d={primaryPath} fill={primaryColor} />
        ) : null}
        {segments.secondaryRatio >= fullCircle ? (
          <Circle cx={center} cy={center} r={radius} fill={secondaryColor} />
        ) : secondaryPath ? (
          <Path d={secondaryPath} fill={secondaryColor} />
        ) : null}
      </Svg>
    </View>
  );
}

function getSectorPath({
  startRatio,
  endRatio,
  center,
  radius,
}: {
  startRatio: number;
  endRatio: number;
  center: number;
  radius: number;
}) {
  const start = Math.max(0, Math.min(1, startRatio));
  const end = Math.max(0, Math.min(1, endRatio));
  const span = end - start;

  if (span <= 0) {
    return "";
  }

  if (span >= 1) {
    return "";
  }

  const startTheta = -Math.PI / 2 + start * Math.PI * 2;
  const endTheta = -Math.PI / 2 + end * Math.PI * 2;

  const startX = center + radius * Math.cos(startTheta);
  const startY = center + radius * Math.sin(startTheta);
  const endX = center + radius * Math.cos(endTheta);
  const endY = center + radius * Math.sin(endTheta);
  const largeArcFlag = span > 0.5 ? 1 : 0;

  return `M ${center} ${center} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
}

const styles = StyleSheet.create({
  rootBackground: {
    flex: 1,
    backgroundColor: "#111",
  },
  container: {
    flex: 1,
    backgroundColor: "#111",
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: "flex-start",
  },
  topSection: {},
  topSectionContent: {},
  bottomSection: {
    gap: 0,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "700",
    flex: 1,
  },
  fullscreenBtn: {
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  modeSelectWrap: {
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    minWidth: 140,
    overflow: "hidden",
  },
  modeSelect: {
    color: "#fff",
    height: 42,
    width: 150,
  },
  modeSelectButton: {
    width: 150,
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  modeSelectLabel: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  modeSelectChevron: {
    color: "#fff",
    fontSize: 14,
  },
  time: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
  },
  timeBlock: {
    alignItems: "center",
    gap: 2,
  },
  selectedTimerName: {
    color: "#d1d5db",
    fontSize: 12,
    textAlign: "center",
  },
  track: {
    width: "90%",
    alignSelf: "center",
    height: 120,
    backgroundColor: "#2a2a2a",
    borderRadius: 999,
    overflow: "hidden",
    position: "relative",
  },
  fillPrimary: {
    backgroundColor: "#22c55e",
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
  fillSecondary: {
    backgroundColor: "#ef4444",
    position: "absolute",
    top: 0,
    bottom: 0,
  },
  circleFillPrimary: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#22c55e",
  },
  circleFillSecondary: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#ef4444",
  },
  circleFillWrap: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  circleFill: {
    height: "100%",
  },
  circleTrack: {
    width: 220,
    height: 220,
    borderRadius: 999,
    borderWidth: 6,
    borderColor: "#2a2a2a",
    overflow: "hidden",
    alignSelf: "center",
  },
  radialWrap: {
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "nowrap",
    alignItems: "center",
  },
  actionBtn: {
    backgroundColor: "#252525",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
  },
  actionBtnPrimary: {
    borderColor: "#60a5fa",
  },
  actionBtnDanger: {
    borderColor: "#f28b96",
  },
  actionBtnActive: {
    borderColor: "#4f9cff",
  },
  actionBtnDisabled: {
    opacity: 0.45,
  },
  actionLabel: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
  },
  actionLabelPrimary: {
    color: "#60a5fa",
  },
  actionLabelDanger: {
    color: "#f28b96",
  },
  colorPanel: {
    borderColor: "#3a3a3a",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 15,
  },
  colorLabel: {
    color: "#fff",
    flex: 1,
    paddingLeft: 15,
    fontSize: 18,
    lineHeight: 36,
    fontWeight: "600",
    textAlignVertical: "center",
  },
  colorLabelSm: {
    fontSize: 13,
    lineHeight: 22,
    paddingLeft: 6,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderColor: "#444",
    borderWidth: 1,
  },
  colorPickerTrigger: {
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 8,
    paddingHorizontal: 10,
    width: 150,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  colorPickerValue: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  colorInput: {
    color: "#fff",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 10,
    paddingVertical: 10,
    minWidth: 98,
  },
  textInputTrigger: {
    justifyContent: "center",
  },
  textInputValue: {
    color: "#fff",
  },
  textInputPlaceholder: {
    color: "#8a8a8a",
  },
  timeTriggerBtn: {
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 10,
    paddingHorizontal: 12,
    width: 150,
    alignItems: "center",
  },
  timeTriggerLabel: {
    color: "#fff",
    fontWeight: "600",
  },
  fillBehaviorButtons: {
    flexDirection: "row",
    gap: 8,
    width: 150,
  },
  fillBehaviorBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 8,
  },
  fillBehaviorLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 17,
    textAlign: "center",
    includeFontPadding: false,
  },
  flexInput: {
    width: 150,
    minWidth: 120,
  },
  newPresetActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingRight: 15,
    marginTop: 8,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  pickerSheet: {
    backgroundColor: "#1c1c1e",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 16,
  },
  pickerToolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: "#333",
    borderBottomWidth: 1,
  },
  pickerToolbarBtn: {
    color: "#4f9cff",
    fontSize: 16,
    fontWeight: "600",
  },
  saveTextBtn: {
    color: "#1e3a8a",
  },
  cancelTextBtn: {
    color: "#b23a48",
  },
  durationPickerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    gap: 8,
  },
  durationPickerColumn: {
    flex: 1,
    alignItems: "center",
  },
  durationPickerLabel: {
    color: "#d1d5db",
    fontSize: 12,
    marginTop: 8,
  },
  durationPickerWheel: {
    width: "100%",
    color: "#fff",
  },
  colorPickerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  colorPickerDeleteToggle: {
    width: 34,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#444",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#252525",
  },
  colorPickerDeleteToggleActive: {
    borderColor: "#4f9cff",
  },
  colorPickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    justifyContent: "center",
  },
  colorPickerGridTopRow: {
    borderBottomWidth: 1,
    borderBottomColor: "#2f2f2f",
    marginBottom: 2,
  },
  colorPickerActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  colorPickerSwatch: {
    width: 38,
    height: 38,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#3a3a3a",
  },
  colorPickerSwatchActive: {
    borderColor: "#fff",
  },
  colorPickerDeleteBadge: {
    position: "absolute",
    right: -2,
    top: -2,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: "#b23a48",
    alignItems: "center",
    justifyContent: "center",
    borderColor: "#111",
    borderWidth: 1,
  },
  colorPickerDeleteBadgeText: {
    color: "#fff",
    fontSize: 10,
    lineHeight: 10,
    fontWeight: "700",
  },
  colorPickerCustomBtn: {
    width: 90,
    height: 38,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#444",
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  colorPickerCustomBtnText: {
    color: "#d1d5db",
    fontWeight: "600",
    fontSize: 12,
  },
  colorPickerRestoreBtn: {
    height: 38,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#444",
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  colorPickerRestoreBtnText: {
    color: "#d1d5db",
    fontWeight: "600",
    fontSize: 12,
  },
  inlineModalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  visualModeModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  inlineModalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
    backgroundColor: "#1c1c1e",
    padding: 12,
    gap: 10,
  },
  inlineModalTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  inlineModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  inlineModalCloseBtn: {
    borderColor: "#f28b96",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inlineModalCloseText: {
    color: "#f28b96",
    fontWeight: "600",
  },
  customColorInput: {
    color: "#fff",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  textEntryOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  textEntryBottomZone: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  textEntryCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
    backgroundColor: "#1c1c1e",
    padding: 12,
    gap: 10,
  },
  textEntryTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  textEntryInput: {
    color: "#fff",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  textEntryActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  textEntryCancelBtn: {
    borderColor: "#f28b96",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textEntryCancelText: {
    color: "#f28b96",
    fontWeight: "600",
  },
  textEntrySubmitBtn: {
    borderColor: "#60a5fa",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textEntrySubmitText: {
    color: "#60a5fa",
    fontWeight: "600",
  },
  customColorApplyBtn: {
    borderColor: "#60a5fa",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  customColorApplyBtnDisabled: {
    opacity: 0.5,
  },
  customColorApplyLabel: {
    color: "#60a5fa",
    fontWeight: "600",
  },
  restartConfirmCard: {
    width: "100%",
    maxWidth: 280,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
    backgroundColor: "#1c1c1e",
    padding: 12,
    gap: 12,
  },
  restartConfirmTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  restartConfirmActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  paletteModalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
    backgroundColor: "#1c1c1e",
    padding: 12,
    gap: 10,
  },
  paletteModalTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  paletteModalList: {
    maxHeight: 280,
  },
  paletteModalListContent: {
    gap: 8,
  },
  paletteModalOption: {
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  paletteModalOptionActive: {
    borderColor: "#4f9cff",
  },
  paletteModalOptionText: {
    color: "#fff",
    fontWeight: "600",
  },
  paletteModalCancelBtn: {
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: "#f28b96",
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  paletteModalCancelText: {
    color: "#f28b96",
    fontWeight: "600",
  },
  presetPanel: {
    borderColor: "#3a3a3a",
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 20,
  },
  splitLayoutOuter: {
    flex: 1,
    flexDirection: "column",
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  splitLayout: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
  },
  splitLeft: {
    flex: 1,
    flexDirection: "column",
    alignItems: "stretch",
    gap: 8,
  },
  splitTimerArea: {
    flex: 1,
    position: "relative",
  },
  splitTimerCenter: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingRight: 82,
  },
  splitVerticalControls: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 82,
    flexDirection: "column",
    gap: 6,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    padding: 16,
  },
  splitVerticalBtn: {
    width: "100%",
    minHeight: 42,
  },
  splitRight: {
    flexShrink: 0,
    flexDirection: "column",
    borderLeftWidth: 1,
    borderLeftColor: "#2a2a2a",
    paddingLeft: 10,
  },
  splitActionBtn: {
    flex: 1,
    minWidth: 0,
  },
  splitRightScroll: {
    flex: 1,
  },
  splitRightScrollContent: {
    flexGrow: 1,
  },
  splitPresetPanel: {
    flex: 1,
  },
  presetHeader: {
    paddingHorizontal: 8,
    paddingTop: 8,
    backgroundColor: "#111",
  },
  presetScroll: {
    paddingHorizontal: 8,
  },
  presetScrollSettings: {
    paddingHorizontal: 8,
  },
  presetScrollSettingsContent: {
    flexGrow: 1,
    justifyContent: "flex-start",
    paddingTop: 10,
  },
  presetSettingsContent: {
    paddingVertical: 8,
    gap: 10,
  },
  presetAddBtn: {
    backgroundColor: "#252525",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    marginBottom: 8,
  },
  presetRestoreBtn: {
    backgroundColor: "#252525",
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  presetRestoreBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  presetAddLabel: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 22,
  },
  presetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  presetBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  presetBtnActive: {
    borderColor: "#4f9cff",
  },
  presetName: {
    color: "#fff",
    flex: 1,
  },
  presetDuration: {
    color: "#fff",
    marginLeft: 8,
  },
  presetActionBtn: {
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#252525",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  presetEditIcon: {
    color: "#fff",
    fontSize: 16,
    lineHeight: 16,
  },
  presetDeleteIcon: {
    color: "#fff",
    fontSize: 16,
    lineHeight: 16,
  },
  containerLandscapeFullscreen: {
    flex: 1,
    flexDirection: "row",
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  landscapeFullscreenLayout: {
    flex: 1,
    position: "relative",
  },
  landscapeFullscreenInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  landscapeFullscreenExitBtn: {
    position: "absolute",
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  portraitFullscreenExitBtn: {
    position: "absolute",
    right: 8,
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  fullscreenTimerToggle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    padding: 4,
    opacity: 0.85,
  },
  fullscreenTimerToggleActive: {
    textDecorationLine: "line-through",
  },
  landscapeTimerColumn: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  landscapeTimerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  landscapeControlsColumn: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    width: 130,
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "center",
    gap: 14,
    paddingLeft: 8,
  },
  landscapeActionBtn: {
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  landscapeActionLabel: {
    fontSize: 17,
  },
});
