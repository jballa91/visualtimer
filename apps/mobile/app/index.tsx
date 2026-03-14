import {useEffect, useMemo, useRef, useState} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ScreenOrientation from "expo-screen-orientation";
import {
  Animated,
  ActionSheetIOS,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import {SafeAreaView, useSafeAreaInsets} from "react-native-safe-area-context";
import {AddPresetModal} from "../components/Timer/AddPresetModal";
import {ColorPickerModal} from "../components/Timer/ColorPickerModal";
import {DurationPickerModal} from "../components/Timer/DurationPickerModal";
import LandscapeLayout from "../components/Timer/LandscapeLayout";
import PortraitLayout from "../components/Timer/PortraitLayout";
import RestartConfirmModal from "../components/Timer/RestartConfirmModal";
import VisualModePickerModal from "../components/Timer/VisualModePickerModal";
import {VISUAL_MODE_OPTIONS, PALETTE_OPTIONS} from "../constants/timerOptions";
import {normalizeHexColor} from "../utils/timerFormatting";
import {colors} from "../constants/theme";
import {
  DEFAULT_PRESETS,
  createInitialTimerState,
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

type FillBehavior = "tick" | "smooth";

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
  const [customColors, setCustomColors] = useState<string[]>([]);
  const [hiddenColors, setHiddenColors] = useState<string[]>([]);
  const [selectedDefaultPaletteId, setSelectedDefaultPaletteId] =
    useState("default");
  const [fillBehavior, setFillBehavior] = useState<FillBehavior>("tick");
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [activeColorPickerTarget, setActiveColorPickerTarget] = useState<
    "presetPrimary" | "presetSecondary" | null
  >(null);
  const [showPresetWarningPicker, setShowPresetWarningPicker] = useState(false);
  const [showVisualModePicker, setShowVisualModePicker] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [requireResetConfirmation] = useState(true);
  const [animatedRemainingSeconds, setAnimatedRemainingSeconds] = useState(
    DEFAULT_PRESETS[0].totalSeconds,
  );
  const [timer, setTimer] = useState<TimerState>(
    createInitialTimerState(DEFAULT_PRESETS[0]),
  );

  const lastTimerStepAtRef = useRef<number>(Date.now());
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
    if (!storageLoaded) return;
    AsyncStorage.setItem(VISUAL_MODE_KEY, visualMode);
  }, [storageLoaded, visualMode]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  }, [storageLoaded, presets]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(CUSTOM_COLORS_KEY, JSON.stringify(customColors));
  }, [customColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(HIDDEN_COLORS_KEY, JSON.stringify(hiddenColors));
  }, [hiddenColors, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(DEFAULT_PALETTE_KEY, selectedDefaultPaletteId);
  }, [selectedDefaultPaletteId, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.multiSet([
      [PRESET_ID_KEY, preset.id],
      [DURATION_SECONDS_KEY, String(preset.totalSeconds)],
    ]);
  }, [storageLoaded, preset.id, preset.totalSeconds]);

  useEffect(() => {
    if (!storageLoaded) return;
    AsyncStorage.setItem(FILL_BEHAVIOR_KEY, fillBehavior);
  }, [fillBehavior, storageLoaded]);

  useEffect(() => {
    if (timer.phase !== "running") return;
    lastTimerStepAtRef.current = Date.now();
    const id = setInterval(() => {
      setTimer((current) => {
        if (current.phase !== "running") return current;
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
    if (showSettings) return undefined;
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

  const activeColorValue =
    activeColorPickerTarget === "presetPrimary"
      ? preset.primaryColor
      : activeColorPickerTarget === "presetSecondary"
        ? preset.secondaryColor
        : "";

  function onSelectPreset(nextPreset: TimerPreset) {
    setPreset(nextPreset);
    setTimer(createInitialTimerState(nextPreset));
    setFillBehavior(nextPreset.fillBehavior);
  }

  function onDeletePreset(presetId: string) {
    setPresets((current) => {
      const deletedIndex = current.findIndex((item) => item.id === presetId);
      if (deletedIndex === -1) return current;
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
    if (current.phase !== "running") return current.remainingSeconds;
    const elapsedSinceStep = Math.max(
      0,
      (Date.now() - lastTimerStepAtRef.current) / 1000,
    );
    return Math.max(0, current.remainingSeconds - elapsedSinceStep);
  }

  function onAddPreset(newPreset: TimerPreset) {
    setPresets((current) => [...current, newPreset]);
    setPreset(newPreset);
    setFillBehavior(newPreset.fillBehavior);
    setTimer(createInitialTimerState(newPreset));
    setShowAddPresetForm(false);
  }

  function onRestoreDefaults() {
    setPresets(DEFAULT_PRESETS);
    const firstPreset = DEFAULT_PRESETS[0];
    setPreset(firstPreset);
    setFillBehavior(firstPreset.fillBehavior);
    setTimer(createInitialTimerState(firstPreset));
    setAnimatedRemainingSeconds(firstPreset.totalSeconds);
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
      if (current.phase !== "running") return current;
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
      if (current.phase !== "paused" || current.remainingSeconds <= 0)
        return current;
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
        if (buttonIndex < 0 || buttonIndex >= VISUAL_MODE_OPTIONS.length)
          return;
        const selected = VISUAL_MODE_OPTIONS[buttonIndex];
        if (selected) {
          setVisualMode(selected.value);
        }
      },
    );
  }

  function addCustomColor(color: string) {
    setCustomColors((current) =>
      current.includes(color) ? current : [color, ...current],
    );
    setHiddenColors((current) => current.filter((item) => item !== color));
  }

  function removePaletteColor(color: string) {
    setCustomColors((current) => current.filter((item) => item !== color));
    setHiddenColors((current) =>
      current.includes(color) ? current : [color, ...current],
    );
  }

  function restoreDefaultPalette() {
    setHiddenColors((current) =>
      current.filter((color) => !activeDefaultPalette.colors.includes(color)),
    );
  }

  function applyDefaultPalette(paletteId: string) {
    const palette = PALETTE_OPTIONS.find((item) => item.id === paletteId);
    if (!palette) return;
    setSelectedDefaultPaletteId(palette.id);
    setHiddenColors((current) =>
      current.filter((color) => !palette.colors.includes(color)),
    );
  }

  function selectPresetColor(color: string) {
    if (activeColorPickerTarget === "presetPrimary") {
      updateSelectedPreset({primaryColor: color});
    } else if (activeColorPickerTarget === "presetSecondary") {
      updateSelectedPreset({secondaryColor: color});
    }
    setActiveColorPickerTarget(null);
  }

  const currentVisualModeLabel =
    VISUAL_MODE_OPTIONS.find((option) => option.value === visualMode)?.label ??
    "Linear";

  const startPauseLabel =
    timer.phase === "running"
      ? "Pause"
      : timer.phase === "complete"
        ? "Restart"
        : timer.phase === "paused"
          ? "Resume"
          : "Start";

  function handleStartPause() {
    setTimer((current) => {
      if (current.phase === "running") {
        const precise = getPreciseRemainingSeconds(current);
        setAnimatedRemainingSeconds(precise);
        return {...current, remainingSeconds: precise, phase: "paused"};
      }
      if (current.phase === "complete") {
        return {...createInitialTimerState(preset), phase: "running"};
      }
      const precise = getPreciseRemainingSeconds(current);
      setAnimatedRemainingSeconds(precise);
      return {...current, phase: "running"};
    });
  }

  function handleReset() {
    if (requireResetConfirmation && timer.phase !== "complete") {
      requestResetConfirmation();
      return;
    }
    const nextTimer = createInitialTimerState(preset);
    setTimer({...nextTimer, phase: "running"});
    setAnimatedRemainingSeconds(nextTimer.remainingSeconds);
    lastTimerStepAtRef.current = Date.now();
  }

  const resetDisabled =
    timer.phase === "complete" ||
    (timer.phase === "paused" &&
      timer.remainingSeconds >= timer.preset.totalSeconds);

  const sharedColorPickerProps = {
    visibleCustomColors,
    visibleDefaultPaletteColors,
    selectedDefaultPaletteId,
    onAddCustomColor: addCustomColor,
    onRemovePaletteColor: removePaletteColor,
    onRestoreDefaultPalette: restoreDefaultPalette,
    onApplyDefaultPalette: applyDefaultPalette,
  };

  const sharedLayoutProps = {
    hideTimerOnIdle,
    uiChromeOpacity,
    insets,
    timer,
    preset,
    visualMode,
    overlaySegments,
    lockedPrimaryRatio,
    lockedSecondaryRatio,
    nonLinearTimerSize,
    timeFontSize,
    controlButtonWidths,
    showSettings,
    fillBehavior,
    presets,
    startPauseLabel,
    currentVisualModeLabel,
    resetDisabled,
    onStartPause: handleStartPause,
    onReset: handleReset,
    onOpenVisualMode: openVisualModeSelector,
    onToggleSettings: () => {
      setShowSettings((v) => !v);
      setShowAddPresetForm(false);
    },
    onEnterFullscreen: () => setIsFullscreen(true),
    onExitFullscreen: () => setIsFullscreen(false),
    onToggleHideTimer: () => setHideTimerOnIdle((v) => !v),
    onIdleTouch: resetIdleTimer,
    onUpdatePreset: updateSelectedPreset,
    onOpenDurationPicker: () => setShowPresetWarningPicker(true),
    onOpenColorPicker: setActiveColorPickerTarget,
    onToggleAddForm: () => {
      setShowAddPresetForm((v) => !v);
      setShowSettings(false);
    },
    onRestoreDefaults: onRestoreDefaults,
    onSelectPreset: onSelectPreset,
    onDeletePreset: onDeletePreset,
  };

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
        {isLandscapeFullscreen ? (
          <LandscapeLayout isFullscreen width={width} {...sharedLayoutProps} />
        ) : isLandscape ? (
          <LandscapeLayout
            isFullscreen={false}
            width={width}
            {...sharedLayoutProps}
          />
        ) : (
          <PortraitLayout
            isFullscreen={isFullscreen}
            sectionGap={sectionGap}
            visualizerControlsGap={visualizerControlsGap}
            presetPanelHeight={presetPanelHeight}
            presetPanelMaxHeight={presetPanelMaxHeight}
            {...sharedLayoutProps}
          />
        )}

        {/* ── MODALS ── */}

        <AddPresetModal
          visible={showAddPresetForm}
          isLandscape={isLandscape}
          height={height}
          {...sharedColorPickerProps}
          onAdd={onAddPreset}
          onCancel={() => setShowAddPresetForm(false)}
        />

        <ColorPickerModal
          visible={!!activeColorPickerTarget}
          activeColorValue={activeColorValue}
          {...sharedColorPickerProps}
          onClose={() => setActiveColorPickerTarget(null)}
          onSelectColor={selectPresetColor}
        />

        <DurationPickerModal
          visible={showPresetWarningPicker}
          initialSeconds={preset.warningSeconds}
          maxSeconds={preset.totalSeconds}
          onClose={() => setShowPresetWarningPicker(false)}
          onApply={(seconds) => {
            updateSelectedPreset({warningSeconds: seconds});
            setShowPresetWarningPicker(false);
          }}
        />

        <VisualModePickerModal
          visible={showVisualModePicker}
          currentMode={visualMode}
          onSelect={(mode) => {
            setVisualMode(mode);
            setShowVisualModePicker(false);
          }}
          onClose={() => setShowVisualModePicker(false)}
        />

        <RestartConfirmModal
          visible={showRestartConfirm}
          onConfirm={confirmResetTimer}
          onCancel={cancelResetTimer}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootBackground: {
    flex: 1,
    backgroundColor: colors.appBg,
  },
  container: {
    flex: 1,
    backgroundColor: colors.appBg,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: "flex-start",
  },
  containerLandscapeFullscreen: {
    flex: 1,
    flexDirection: "row",
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: "flex-start",
    alignItems: "center",
  },
});
