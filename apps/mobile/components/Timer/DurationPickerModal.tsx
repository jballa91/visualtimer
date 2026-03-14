import {useEffect, useRef, useState} from "react";
import {Modal, Pressable, StyleSheet, Text, View} from "react-native";
import {Picker} from "@react-native-picker/picker";
import {SECOND_OPTIONS} from "../../constants/timerOptions";
import {colors, radius} from "../../constants/theme";

type Props = {
  visible: boolean;
  initialSeconds: number;
  maxSeconds: number;
  onClose: () => void;
  onApply: (seconds: number) => void;
};

export function DurationPickerModal({
  visible,
  initialSeconds,
  maxSeconds,
  onClose,
  onApply,
}: Props) {
  const [pickerMinutes, setPickerMinutes] = useState("0");
  const [pickerSeconds, setPickerSeconds] = useState("0");
  const prevVisible = useRef(false);

  useEffect(() => {
    if (visible && !prevVisible.current) {
      const bounded = Math.max(0, Math.floor(initialSeconds));
      setPickerMinutes(String(Math.floor(bounded / 60)));
      setPickerSeconds(String(bounded % 60));
    }
    prevVisible.current = visible;
  }, [visible, initialSeconds]);

  const maxMinutes = Math.floor(Math.max(0, maxSeconds) / 60);

  function handleApply() {
    const m = Number.parseInt(pickerMinutes || "0", 10) || 0;
    const s = Number.parseInt(pickerSeconds || "0", 10) || 0;
    const total = Math.max(0, Math.min(maxSeconds, m * 60 + s));
    onApply(total);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.pickerSheet}>
          <View style={styles.pickerToolbar}>
            <Pressable onPress={onClose}>
              <Text style={[styles.pickerToolbarBtn, styles.cancelTextBtn]}>
                Close
              </Text>
            </Pressable>
            <Pressable onPress={handleApply}>
              <Text style={[styles.pickerToolbarBtn, styles.saveTextBtn]}>
                Done
              </Text>
            </Pressable>
          </View>
          <View style={styles.durationPickerRow}>
            <View style={styles.durationPickerColumn}>
              <Text style={styles.durationPickerLabel}>Minutes</Text>
              <Picker
                selectedValue={pickerMinutes}
                onValueChange={(v) => setPickerMinutes(String(v))}
                style={styles.durationPickerWheel}
                dropdownIconColor="#fff"
              >
                {Array.from({length: maxMinutes + 1}, (_, i) => (
                  <Picker.Item
                    key={`m-${i}`}
                    label={String(i).padStart(2, "0")}
                    value={String(i)}
                  />
                ))}
              </Picker>
            </View>
            <View style={styles.durationPickerColumn}>
              <Text style={styles.durationPickerLabel}>Seconds</Text>
              <Picker
                selectedValue={pickerSeconds}
                onValueChange={(v) => setPickerSeconds(String(v))}
                style={styles.durationPickerWheel}
                dropdownIconColor="#fff"
              >
                {SECOND_OPTIONS.map((opt) => (
                  <Picker.Item
                    key={`s-${opt}`}
                    label={opt.padStart(2, "0")}
                    value={opt}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlayLight,
    justifyContent: "flex-end",
  },
  pickerSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingBottom: 16,
  },
  pickerToolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: colors.borderFaint,
    borderBottomWidth: 1,
  },
  pickerToolbarBtn: {color: colors.accent, fontSize: 16, fontWeight: "600"},
  saveTextBtn: {color: colors.accentDeep},
  cancelTextBtn: {color: colors.dangerDeep},
  durationPickerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    gap: 8,
  },
  durationPickerColumn: {flex: 1, alignItems: "center"},
  durationPickerLabel: {color: colors.textMuted, fontSize: 12, marginTop: 8},
  durationPickerWheel: {width: "100%", color: colors.text},
});
