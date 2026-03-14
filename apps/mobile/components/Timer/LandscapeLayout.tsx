import React from "react";
import {Animated} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {EdgeInsets} from "react-native-safe-area-context";
import {
  TimerPreset,
  TimerState,
  TimerVisualMode,
  TimerFillSegments,
  formatSeconds,
} from "@visualtimer/shared";
import {FillBehavior} from "../../constants/timerOptions";
import {getPresetDisplayName} from "../../utils/timerFormatting";
import {TimerVisualizer} from "./TimerVisualizer";
import {ActionButton, actionBtnStyles} from "./ActionButton";
import {SettingsPanel} from "../SettingsPanel";
import {TimerListPanel} from "../TimerListPanel";
import {colors, radius} from "../../constants/theme";

interface Props {
  isFullscreen: boolean;
  hideTimerOnIdle: boolean;
  uiChromeOpacity: Animated.Value;
  insets: EdgeInsets;
  width: number;
  timer: TimerState;
  preset: TimerPreset;
  visualMode: TimerVisualMode;
  overlaySegments: TimerFillSegments;
  lockedPrimaryRatio: number;
  lockedSecondaryRatio: number;
  nonLinearTimerSize: number;
  timeFontSize: number;
  controlButtonWidths: {
    start: number;
    reset: number;
    visualizer: number;
    settings: number;
  };
  showSettings: boolean;
  fillBehavior: FillBehavior;
  presets: TimerPreset[];
  startPauseLabel: string;
  currentVisualModeLabel: string;
  resetDisabled: boolean;
  onStartPause: () => void;
  onReset: () => void;
  onOpenVisualMode: () => void;
  onToggleSettings: () => void;
  onEnterFullscreen: () => void;
  onExitFullscreen: () => void;
  onToggleHideTimer: () => void;
  onIdleTouch: () => void;
  onUpdatePreset: (updates: Partial<TimerPreset>) => void;
  onOpenDurationPicker: () => void;
  onOpenColorPicker: (target: "presetPrimary" | "presetSecondary") => void;
  onToggleAddForm: () => void;
  onRestoreDefaults: () => void;
  onSelectPreset: (preset: TimerPreset) => void;
  onDeletePreset: (id: string) => void;
}

export default function LandscapeLayout({
  isFullscreen,
  hideTimerOnIdle,
  uiChromeOpacity,
  insets,
  width,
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
  onStartPause,
  onReset,
  onOpenVisualMode,
  onToggleSettings,
  onEnterFullscreen,
  onExitFullscreen,
  onToggleHideTimer,
  onIdleTouch,
  onUpdatePreset,
  onOpenDurationPicker,
  onOpenColorPicker,
  onToggleAddForm,
  onRestoreDefaults,
  onSelectPreset,
  onDeletePreset,
}: Props) {
  if (isFullscreen) {
    return (
      <Pressable style={styles.fullscreenLayout} onPress={onIdleTouch}>
        <View
          style={[
            styles.fullscreenInner,
            {
              paddingTop: Math.max(insets.top, insets.bottom),
              paddingBottom: Math.max(insets.top, insets.bottom),
              paddingLeft: insets.left,
            },
          ]}
        >
          <View style={styles.timerColumn}>
            <View
              style={{
                width: nonLinearTimerSize,
                height: nonLinearTimerSize,
                position: "relative",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TimerVisualizer
                visualMode={visualMode}
                size={nonLinearTimerSize}
                segments={overlaySegments}
                lockedPrimaryRatio={lockedPrimaryRatio}
                lockedSecondaryRatio={lockedSecondaryRatio}
                primaryColor={preset.primaryColor}
                secondaryColor={preset.secondaryColor}
              />
              <Animated.View
                style={[
                  styles.timerOverlay,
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
              styles.fullscreenExitBtn,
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
            <Pressable onPress={onToggleHideTimer}>
              <Text
                style={[
                  styles.fullscreenTimerToggle,
                  hideTimerOnIdle && styles.fullscreenTimerToggleActive,
                ]}
              >
                00:00
              </Text>
            </Pressable>
            <Pressable onPress={onExitFullscreen}>
              <MaterialIcons name="fullscreen-exit" size={28} color="#fff" />
            </Pressable>
          </Animated.View>
          <Animated.View
            style={[
              styles.controlsColumn,
              {
                opacity: uiChromeOpacity,
                paddingRight: Math.max(8, insets.right),
              },
            ]}
          >
            <ActionButton
              label={startPauseLabel}
              buttonStyle={styles.actionBtn}
              labelStyle={styles.actionLabel}
              onPress={onStartPause}
            />
            <ActionButton
              label="Reset"
              buttonStyle={styles.actionBtn}
              labelStyle={styles.actionLabel}
              disabled={resetDisabled}
              onPress={onReset}
            />
            <ActionButton
              label={currentVisualModeLabel}
              buttonStyle={styles.actionBtn}
              labelStyle={styles.actionLabel}
              onPress={onOpenVisualMode}
            />
          </Animated.View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={[styles.splitOuter, {paddingBottom: insets.bottom}]}>
      <View style={styles.headerRow}>
        <Text numberOfLines={1} style={styles.title}>
          Visual Timer
        </Text>
        <Pressable style={styles.fullscreenBtn} onPress={onEnterFullscreen}>
          <MaterialIcons name="fullscreen" size={28} color="#fff" />
        </Pressable>
      </View>
      <View style={styles.split}>
        <View style={styles.splitTimerArea}>
          <View style={styles.splitTimerCenter}>
            <View style={styles.timeBlock}>
              <Text style={[styles.time, {fontSize: timeFontSize}]}>
                {formatSeconds(timer.remainingSeconds)}
              </Text>
              <Text style={styles.selectedTimerName} numberOfLines={1}>
                {getPresetDisplayName(preset.label)}
              </Text>
            </View>
            <TimerVisualizer
              visualMode={visualMode}
              size={nonLinearTimerSize}
              segments={overlaySegments}
              lockedPrimaryRatio={lockedPrimaryRatio}
              lockedSecondaryRatio={lockedSecondaryRatio}
              primaryColor={preset.primaryColor}
              secondaryColor={preset.secondaryColor}
            />
          </View>
          <View style={styles.splitVerticalControls}>
            <ActionButton
              label={startPauseLabel}
              buttonStyle={styles.splitVerticalBtn}
              onPress={onStartPause}
            />
            <ActionButton
              label="Reset"
              buttonStyle={styles.splitVerticalBtn}
              disabled={resetDisabled}
              onPress={onReset}
            />
            <ActionButton
              label={currentVisualModeLabel}
              buttonStyle={styles.splitVerticalBtn}
              onPress={onOpenVisualMode}
            />
            <Pressable
              style={[
                actionBtnStyles.actionBtn,
                styles.splitVerticalBtn,
                showSettings ? actionBtnStyles.actionBtnActive : null,
              ]}
              onPress={onToggleSettings}
            >
              <MaterialIcons name="settings" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>
        <View style={[styles.splitRight, {width: Math.round(width / 3)}]}>
          <View style={styles.splitPresetPanel}>
            {showSettings ? (
              <SettingsPanel
                preset={preset}
                fillBehavior={fillBehavior}
                onUpdatePreset={onUpdatePreset}
                onOpenDurationPicker={onOpenDurationPicker}
                onOpenColorPicker={onOpenColorPicker}
              />
            ) : (
              <TimerListPanel
                presets={presets}
                activePresetId={preset.id}
                onToggleAddForm={onToggleAddForm}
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
  );
}

const styles = StyleSheet.create({
  fullscreenLayout: {
    flex: 1,
    position: "relative",
  },
  fullscreenInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  timerColumn: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  timerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  fullscreenExitBtn: {
    position: "absolute",
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  fullscreenTimerToggle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    padding: 4,
    opacity: 0.85,
  },
  fullscreenTimerToggleActive: {
    textDecorationLine: "line-through",
  },
  controlsColumn: {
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
  actionBtn: {
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  actionLabel: {
    fontSize: 17,
  },
  splitOuter: {
    flex: 1,
    flexDirection: "column",
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "700",
    flex: 1,
  },
  fullscreenBtn: {
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  split: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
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
  timeBlock: {
    alignItems: "center",
    gap: 2,
  },
  time: {
    color: colors.text,
    fontWeight: "700",
    textAlign: "center",
  },
  selectedTimerName: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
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
    borderLeftColor: colors.borderSubtle,
    paddingLeft: 10,
  },
  splitPresetPanel: {
    flex: 1,
  },
});
