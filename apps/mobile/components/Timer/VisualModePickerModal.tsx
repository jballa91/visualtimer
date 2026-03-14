import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {TimerVisualMode} from "@visualtimer/shared";
import {VISUAL_MODE_OPTIONS} from "../../constants/timerOptions";
import {colors, radius} from "../../constants/theme";

interface Props {
  visible: boolean;
  currentMode: TimerVisualMode;
  onSelect: (mode: TimerVisualMode) => void;
  onClose: () => void;
}

export default function VisualModePickerModal({
  visible,
  currentMode,
  onSelect,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Select Visualizer</Text>
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator
          >
            {VISUAL_MODE_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.option,
                  option.value === currentMode ? styles.optionActive : null,
                ]}
                onPress={() => onSelect(option.value)}
              >
                <Text style={styles.optionText}>{option.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  list: {
    maxHeight: 280,
  },
  listContent: {
    gap: 8,
  },
  option: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  optionActive: {
    borderColor: colors.accent,
  },
  optionText: {
    color: colors.text,
    fontWeight: "600",
  },
  cancelBtn: {
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    color: colors.danger,
    fontWeight: "600",
  },
});
