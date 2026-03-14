import {View, Text, Pressable, StyleSheet, ScrollView} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";
import type {TimerPreset} from "@visualtimer/shared";
import {colors, radius} from "../constants/theme";

interface TimerListPanelProps {
  presets: TimerPreset[];
  activePresetId: string;
  onToggleAddForm: () => void;
  onRestoreDefaults: () => void;
  onSelectPreset: (preset: TimerPreset) => void;
  onDeletePreset: (presetId: string) => void;
  getPresetDisplayName: (label: string) => string;
  formatSeconds: (seconds: number) => string;
}

export function TimerListPanel({
  presets,
  activePresetId,
  onToggleAddForm,
  onRestoreDefaults,
  onSelectPreset,
  onDeletePreset,
  getPresetDisplayName,
  formatSeconds,
}: TimerListPanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.addBtn} onPress={onToggleAddForm}>
          <MaterialIcons name="add" size={28} color="#fff" />
        </Pressable>
        {presets.length === 0 && (
          <Pressable style={styles.restoreBtn} onPress={onRestoreDefaults}>
            <Text style={styles.restoreBtnText}>Restore Default Timers</Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContainer}
        nestedScrollEnabled={true}
      >
        {presets.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.row,
              index === presets.length - 1 && {marginBottom: 0},
            ]}
          >
            <Pressable
              onPress={() => onSelectPreset(item)}
              style={[
                styles.btn,
                item.id === activePresetId ? styles.btnActive : null,
              ]}
            >
              <Text style={styles.name} numberOfLines={1}>
                {getPresetDisplayName(item.label)}
              </Text>
              <Text style={styles.duration}>
                {formatSeconds(item.totalSeconds)}
              </Text>
            </Pressable>
            <Pressable style={styles.actionBtn}>
              <MaterialIcons name="edit" size={18} color="#fff" />
            </Pressable>
            <Pressable
              style={styles.actionBtn}
              onPress={() => onDeletePreset(item.id)}
            >
              <MaterialIcons name="delete" size={18} color="#f28b96" />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.appBg,
  },
  addBtn: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    marginBottom: 8,
  },
  restoreBtn: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  restoreBtnText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  btnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentBg,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  duration: {
    color: colors.textFaint,
    fontSize: 13,
    fontWeight: "500",
    minWidth: 50,
    textAlign: "right",
  },
  actionBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    backgroundColor: colors.surfaceElevated,
  },
});
