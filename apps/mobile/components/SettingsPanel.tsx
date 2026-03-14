import {View, Text, Pressable, StyleSheet} from "react-native";
import type {TimerPreset} from "@visualtimer/shared";
import {formatClockMinutesSeconds} from "../utils/timerFormatting";
import {colors, radius} from "../constants/theme";

interface SettingsPanelProps {
  preset: TimerPreset;
  fillBehavior: "tick" | "smooth";
  onUpdatePreset: (updates: Partial<TimerPreset>) => void;
  onOpenDurationPicker: () => void;
  onOpenColorPicker: (target: "presetPrimary" | "presetSecondary") => void;
}

export function SettingsPanel({
  preset,
  fillBehavior,
  onUpdatePreset,
  onOpenDurationPicker,
  onOpenColorPicker,
}: SettingsPanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.colorRow}>
          <Text style={styles.colorLabel}>Fill Motion</Text>
          <View style={styles.fillBehaviorButtons}>
            <Pressable
              style={[
                styles.actionBtn,
                styles.fillBehaviorBtn,
                fillBehavior === "tick" ? styles.actionBtnActive : null,
              ]}
              onPress={() => onUpdatePreset({fillBehavior: "tick"})}
            >
              <Text style={styles.fillBehaviorLabel} numberOfLines={1}>
                Tick
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.actionBtn,
                styles.fillBehaviorBtn,
                fillBehavior === "smooth" ? styles.actionBtnActive : null,
              ]}
              onPress={() => onUpdatePreset({fillBehavior: "smooth"})}
            >
              <Text style={styles.fillBehaviorLabel} numberOfLines={1}>
                Smooth
              </Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.colorRow}>
          <Text style={styles.colorLabel}>Warning At</Text>
          <Pressable
            style={styles.timeTriggerBtn}
            onPress={onOpenDurationPicker}
          >
            <Text
              style={styles.timeTriggerLabel}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {formatClockMinutesSeconds(preset.warningSeconds)}
            </Text>
          </Pressable>
        </View>
        <View style={styles.colorRow}>
          <Text style={styles.colorLabel}>Primary Color</Text>
          <Pressable
            style={styles.colorPickerTrigger}
            onPress={() => onOpenColorPicker("presetPrimary")}
          >
            <View
              style={[
                styles.colorSwatch,
                {backgroundColor: preset.primaryColor},
              ]}
            />
            <Text
              style={styles.colorPickerValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {preset.primaryColor.toUpperCase()}
            </Text>
          </Pressable>
        </View>
        <View style={styles.colorRow}>
          <Text style={styles.colorLabel}>Warning Color</Text>
          <Pressable
            style={styles.colorPickerTrigger}
            onPress={() => onOpenColorPicker("presetSecondary")}
          >
            <View
              style={[
                styles.colorSwatch,
                {backgroundColor: preset.secondaryColor},
              ]}
            />
            <Text
              style={styles.colorPickerValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {preset.secondaryColor.toUpperCase()}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  content: {
    gap: 10,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  colorLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  fillBehaviorButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentBg,
  },
  fillBehaviorBtn: {
    minWidth: 70,
    alignItems: "center",
  },
  fillBehaviorLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  timeTriggerBtn: {
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 80,
    alignItems: "center",
  },
  timeTriggerLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  colorPickerTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#666",
  },
  colorPickerValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    minWidth: 60,
  },
});
