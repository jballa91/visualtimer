import {useEffect, useRef, useState} from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";
import {PALETTE_OPTIONS} from "../../constants/timerOptions";
import {normalizeHexColor} from "../../utils/timerFormatting";
import {colors, radius} from "../../constants/theme";

type Props = {
  visible: boolean;
  activeColorValue: string;
  visibleCustomColors: string[];
  visibleDefaultPaletteColors: string[];
  selectedDefaultPaletteId: string;
  onClose: () => void;
  onSelectColor: (color: string) => void;
  onAddCustomColor: (color: string) => void;
  onRemovePaletteColor: (color: string) => void;
  onRestoreDefaultPalette: () => void;
  onApplyDefaultPalette: (paletteId: string) => void;
};

export function ColorPickerModal({
  visible,
  activeColorValue,
  visibleCustomColors,
  visibleDefaultPaletteColors,
  selectedDefaultPaletteId,
  onClose,
  onSelectColor,
  onAddCustomColor,
  onRemovePaletteColor,
  onRestoreDefaultPalette,
  onApplyDefaultPalette,
}: Props) {
  const [showColorDeleteMode, setShowColorDeleteMode] = useState(false);
  const [showCustomColorInput, setShowCustomColorInput] = useState(false);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [customColorDraft, setCustomColorDraft] = useState("");
  const [sheetHeight, setSheetHeight] = useState<number | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const customInputRef = useRef<TextInput | null>(null);

  const normalizedCustomColor = normalizeHexColor(customColorDraft);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => setKeyboardHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardHeight(0),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  function handleClose() {
    setShowColorDeleteMode(false);
    setShowCustomColorInput(false);
    setShowPalettePicker(false);
    setSheetHeight(null);
    onClose();
  }

  function onPaletteColorPress(color: string) {
    if (showColorDeleteMode) {
      onRemovePaletteColor(color);
      return;
    }
    onSelectColor(color);
    handleClose();
  }

  function applyCustomColor() {
    if (!normalizedCustomColor) return;
    onAddCustomColor(normalizedCustomColor);
    onSelectColor(normalizedCustomColor);
    handleClose();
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
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.pickerSheet,
            sheetHeight ? {height: sheetHeight} : null,
          ]}
          onLayout={(e) => {
            if (!sheetHeight) setSheetHeight(e.nativeEvent.layout.height);
          }}
        >
          <View style={styles.pickerToolbar}>
            <Pressable onPress={handleClose}>
              <Text style={[styles.pickerToolbarBtn, styles.cancelTextBtn]}>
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
              onPress={() => setShowColorDeleteMode((v) => !v)}
            >
              <MaterialIcons
                name="delete"
                size={20}
                color={showColorDeleteMode ? "#f28b96" : "#fff"}
              />
            </Pressable>
          </View>

          <View style={[styles.colorPickerGrid, styles.colorPickerGridTopRow]}>
            {visibleCustomColors.map((color) => (
              <Pressable
                key={`cus-${color}`}
                style={[
                  styles.colorPickerSwatch,
                  {backgroundColor: color},
                  activeColorValue === color
                    ? styles.colorPickerSwatchActive
                    : null,
                ]}
                onPress={() => onPaletteColorPress(color)}
              >
                {showColorDeleteMode ? (
                  <View style={styles.colorPickerDeleteBadge}>
                    <Text style={styles.colorPickerDeleteBadgeText}>✕</Text>
                  </View>
                ) : null}
              </Pressable>
            ))}
            <Pressable
              style={styles.colorPickerCustomBtn}
              onPress={() => {
                setShowColorDeleteMode(false);
                setShowCustomColorInput(true);
                setTimeout(() => customInputRef.current?.focus(), 40);
              }}
            >
              <Text style={styles.colorPickerCustomBtnText}>Custom...</Text>
            </Pressable>
          </View>

          <View style={styles.colorPickerGrid}>
            {visibleDefaultPaletteColors.map((color) => (
              <Pressable
                key={`def-${color}`}
                style={[
                  styles.colorPickerSwatch,
                  {backgroundColor: color},
                  activeColorValue === color
                    ? styles.colorPickerSwatchActive
                    : null,
                ]}
                onPress={() => onPaletteColorPress(color)}
              >
                {showColorDeleteMode ? (
                  <View style={styles.colorPickerDeleteBadge}>
                    <Text style={styles.colorPickerDeleteBadgeText}>✕</Text>
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>

          <View style={styles.colorPickerActionsRow}>
            <Pressable
              style={styles.colorPickerRestoreBtn}
              onPress={onRestoreDefaultPalette}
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
                Select Default Palette
              </Text>
            </Pressable>
          </View>

          {showCustomColorInput ? (
            <View
              style={[
                styles.textEntryBottomZone,
                {paddingBottom: keyboardHeight + 12},
              ]}
            >
              <View style={styles.textEntryCard}>
                <Text style={styles.textEntryTitle}>Custom Color</Text>
                <TextInput
                  ref={customInputRef}
                  value={customColorDraft}
                  onChangeText={(v) => setCustomColorDraft(v.toUpperCase())}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder="#RRGGBB"
                  placeholderTextColor="#8a8a8a"
                  style={styles.textEntryInput}
                  returnKeyType="done"
                  blurOnSubmit
                  onSubmitEditing={() => {
                    if (normalizedCustomColor) applyCustomColor();
                  }}
                />
                <View style={styles.textEntryActions}>
                  <Pressable
                    style={styles.textEntryCancelBtn}
                    onPress={() => setShowCustomColorInput(false)}
                  >
                    <Text style={styles.textEntryCancelText}>Close</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.textEntrySubmitBtn,
                      !normalizedCustomColor
                        ? styles.textEntrySubmitBtnDisabled
                        : null,
                    ]}
                    disabled={!normalizedCustomColor}
                    onPress={applyCustomColor}
                  >
                    <Text style={styles.textEntrySubmitText}>Apply</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {showPalettePicker ? (
          <View style={styles.inlineOverlay}>
            <View style={styles.paletteCard}>
              <Text style={styles.paletteTitle}>Select Default Palette</Text>
              <ScrollView
                style={styles.paletteList}
                contentContainerStyle={styles.paletteListContent}
                showsVerticalScrollIndicator
              >
                {PALETTE_OPTIONS.map((palette) => (
                  <Pressable
                    key={palette.id}
                    style={[
                      styles.paletteOption,
                      palette.id === selectedDefaultPaletteId
                        ? styles.paletteOptionActive
                        : null,
                    ]}
                    onPress={() => {
                      onApplyDefaultPalette(palette.id);
                      setShowPalettePicker(false);
                    }}
                  >
                    <Text style={styles.paletteOptionText}>
                      {palette.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable
                style={styles.paletteCancelBtn}
                onPress={() => setShowPalettePicker(false)}
              >
                <Text style={styles.paletteCancelText}>Close</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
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
  inlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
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
  cancelTextBtn: {color: colors.dangerDeep},
  colorPickerTitle: {color: colors.text, fontSize: 16, fontWeight: "600"},
  colorPickerDeleteToggle: {
    width: 34,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceElevated,
  },
  colorPickerDeleteToggleActive: {borderColor: colors.accent},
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
    borderBottomColor: colors.borderPicker,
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
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
  },
  colorPickerSwatchActive: {borderColor: colors.text},
  colorPickerDeleteBadge: {
    position: "absolute",
    right: -2,
    top: -2,
    width: 16,
    height: 16,
    borderRadius: radius.full,
    backgroundColor: colors.dangerDeep,
    alignItems: "center",
    justifyContent: "center",
    borderColor: colors.appBg,
    borderWidth: 1,
  },
  colorPickerDeleteBadgeText: {
    color: colors.text,
    fontSize: 10,
    lineHeight: 10,
    fontWeight: "700",
  },
  colorPickerCustomBtn: {
    width: 90,
    height: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    backgroundColor: colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  colorPickerCustomBtnText: {
    color: colors.textMuted,
    fontWeight: "600",
    fontSize: 12,
  },
  colorPickerRestoreBtn: {
    height: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    backgroundColor: colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  colorPickerRestoreBtnText: {
    color: colors.textMuted,
    fontWeight: "600",
    fontSize: 12,
  },
  // Custom color / text entry
  textEntryBottomZone: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  textEntryCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  textEntryTitle: {color: colors.text, fontSize: 16, fontWeight: "700"},
  textEntryInput: {
    color: colors.text,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  textEntryActions: {flexDirection: "row", justifyContent: "flex-end", gap: 8},
  textEntryCancelBtn: {
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textEntryCancelText: {color: colors.danger, fontWeight: "600"},
  textEntrySubmitBtn: {
    borderColor: colors.confirm,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textEntrySubmitBtnDisabled: {opacity: 0.5},
  textEntrySubmitText: {color: colors.confirm, fontWeight: "600"},
  // Palette picker
  paletteCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  paletteTitle: {color: colors.text, fontSize: 16, fontWeight: "700"},
  paletteList: {maxHeight: 280},
  paletteListContent: {gap: 8},
  paletteOption: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  paletteOptionActive: {borderColor: colors.accent},
  paletteOptionText: {color: colors.text, fontWeight: "600"},
  paletteCancelBtn: {
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  paletteCancelText: {color: colors.danger, fontWeight: "600"},
});
