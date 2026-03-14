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
  sectionGap: number;
  visualizerControlsGap: number;
  presetPanelHeight: number | undefined;
  presetPanelMaxHeight: number;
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

export default function PortraitLayout({
  isFullscreen,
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
  sectionGap,
  visualizerControlsGap,
  presetPanelHeight,
  presetPanelMaxHeight,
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
        </View>
        <Pressable style={StyleSheet.absoluteFill} onPress={onIdleTouch} />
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
        <View
          style={[
            styles.bottomSection,
            {marginTop: 0, paddingBottom: insets.bottom, flex: 0},
          ]}
        >
          <Animated.View style={{opacity: uiChromeOpacity}}>
            <View style={styles.row}>
              <ActionButton
                label={startPauseLabel}
                buttonStyle={{width: controlButtonWidths.start}}
                onPress={onStartPause}
              />
              <ActionButton
                label="Reset"
                buttonStyle={{width: controlButtonWidths.reset}}
                disabled={resetDisabled}
                onPress={onReset}
              />
              <ActionButton
                label={currentVisualModeLabel}
                buttonStyle={{width: controlButtonWidths.visualizer}}
                onPress={onOpenVisualMode}
              />
            </View>
          </Animated.View>
        </View>
      </>
    );
  }

  return (
    <>
      <View style={styles.topSection}>
        <View style={[styles.topSectionContent, {gap: sectionGap}]}>
          <View style={styles.headerRow}>
            <Text numberOfLines={1} style={styles.title}>
              Visual Timer
            </Text>
            <Pressable style={styles.fullscreenBtn} onPress={onEnterFullscreen}>
              <MaterialIcons name="fullscreen" size={28} color="#fff" />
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
            label={startPauseLabel}
            buttonStyle={{width: controlButtonWidths.start}}
            onPress={onStartPause}
          />
          <ActionButton
            label="Reset"
            buttonStyle={{width: controlButtonWidths.reset}}
            disabled={resetDisabled}
            onPress={onReset}
          />
          <ActionButton
            label={currentVisualModeLabel}
            buttonStyle={{width: controlButtonWidths.visualizer}}
            onPress={onOpenVisualMode}
          />
          <Pressable
            style={[
              actionBtnStyles.actionBtn,
              {width: controlButtonWidths.settings},
              showSettings ? actionBtnStyles.actionBtnActive : null,
            ]}
            onPress={onToggleSettings}
          >
            <MaterialIcons name="settings" size={20} color="#fff" />
          </Pressable>
        </View>
        <View
          style={[
            styles.presetPanel,
            {height: presetPanelHeight, maxHeight: presetPanelMaxHeight},
          ]}
        >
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
    </>
  );
}

const styles = StyleSheet.create({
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
  time: {
    color: colors.text,
    fontWeight: "700",
    textAlign: "center",
  },
  timeBlock: {
    alignItems: "center",
    gap: 2,
  },
  selectedTimerName: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "nowrap",
    alignItems: "center",
  },
  presetPanel: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: "hidden",
    marginTop: 20,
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
  portraitFullscreenExitBtn: {
    position: "absolute",
    right: 8,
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
});
