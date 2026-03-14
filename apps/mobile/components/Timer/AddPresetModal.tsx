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
import {Picker} from "@react-native-picker/picker";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  formatSeconds,
  normalizeTimerPreset,
  type TimerPreset,
} from "@visualtimer/shared";
import {ActionButton} from "./ActionButton";
import {
  HOUR_OPTIONS,
  MINUTE_OPTIONS,
  PALETTE_OPTIONS,
  SECOND_OPTIONS,
  type FillBehavior,
} from "../../constants/timerOptions";
import {
  formatClockMinutesSeconds,
  normalizeHexColor,
} from "../../utils/timerFormatting";
import {colors, radius} from "../../constants/theme";

type ColorTarget = "newPrimary" | "newSecondary";
type DurationTarget = "newDuration" | "newWarning";

type Props = {
  visible: boolean;
  isLandscape: boolean;
  height: number;
  visibleCustomColors: string[];
  visibleDefaultPaletteColors: string[];
  selectedDefaultPaletteId: string;
  onAddCustomColor: (color: string) => void;
  onRemovePaletteColor: (color: string) => void;
  onRestoreDefaultPalette: () => void;
  onApplyDefaultPalette: (paletteId: string) => void;
  onAdd: (preset: TimerPreset) => void;
  onCancel: () => void;
};

export function AddPresetModal({
  visible,
  isLandscape,
  height,
  visibleCustomColors,
  visibleDefaultPaletteColors,
  selectedDefaultPaletteId,
  onAddCustomColor,
  onRemovePaletteColor,
  onRestoreDefaultPalette,
  onApplyDefaultPalette,
  onAdd,
  onCancel,
}: Props) {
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

  // Duration picker
  const [activeDurationTarget, setActiveDurationTarget] =
    useState<DurationTarget | null>(null);
  const [pickerHours, setPickerHours] = useState("0");
  const [pickerMinutes, setPickerMinutes] = useState("0");
  const [pickerSeconds, setPickerSeconds] = useState("0");

  // Color picker
  const [activeColorTarget, setActiveColorTarget] =
    useState<ColorTarget | null>(null);
  const [showColorDeleteMode, setShowColorDeleteMode] = useState(false);
  const [showCustomColorInput, setShowCustomColorInput] = useState(false);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [customColorDraft, setCustomColorDraft] = useState("");
  const [colorPickerSheetHeight, setColorPickerSheetHeight] = useState<
    number | null
  >(null);

  // Text entry (label)
  const [showLabelEntry, setShowLabelEntry] = useState(false);
  const [labelDraft, setLabelDraft] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const labelInputRef = useRef<TextInput | null>(null);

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

  useEffect(() => {
    if (!showLabelEntry) return;
    const id = setTimeout(() => labelInputRef.current?.focus(), 40);
    return () => clearTimeout(id);
  }, [showLabelEntry]);

  function getNewDurationSeconds() {
    const h = Math.max(0, Number.parseInt(newHours || "0", 10) || 0);
    const m = Math.max(0, Number.parseInt(newMinutes || "0", 10) || 0);
    const s = Math.max(0, Number.parseInt(newSeconds || "0", 10) || 0);
    return Math.max(1, h * 3600 + m * 60 + s);
  }

  function getNewWarningSeconds() {
    const total = getNewDurationSeconds();
    const ws =
      (Number.parseInt(newWarningMinutes || "0", 10) || 0) * 60 +
      (Number.parseInt(newWarningSeconds || "0", 10) || 0);
    return Math.max(0, Math.min(total, ws));
  }

  function openDurationPicker(target: DurationTarget, currentSeconds: number) {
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
    setActiveDurationTarget(target);
  }

  function applyDurationPickerSelection() {
    if (!activeDurationTarget) return;
    const h = Number.parseInt(pickerHours || "0", 10) || 0;
    const m = Number.parseInt(pickerMinutes || "0", 10) || 0;
    const s = Number.parseInt(pickerSeconds || "0", 10) || 0;

    if (activeDurationTarget === "newDuration") {
      const next = Math.max(1, h * 3600 + m * 60 + s);
      setNewHours(String(Math.floor(next / 3600)));
      setNewMinutes(String(Math.floor((next % 3600) / 60)));
      setNewSeconds(String(next % 60));
      const clampedWarn = Math.min(next, getNewWarningSeconds());
      setNewWarningMinutes(String(Math.floor(clampedWarn / 60)));
      setNewWarningSeconds(String(clampedWarn % 60));
    } else {
      const maxWarn = getNewDurationSeconds();
      const clamped = Math.min(maxWarn, Math.max(0, m * 60 + s));
      setNewWarningMinutes(String(Math.floor(clamped / 60)));
      setNewWarningSeconds(String(clamped % 60));
    }
  }

  function openColorPicker(target: ColorTarget) {
    const current =
      target === "newPrimary" ? newPrimaryColor : newSecondaryColor;
    setCustomColorDraft(current.toUpperCase());
    setShowCustomColorInput(false);
    setShowColorDeleteMode(false);
    setColorPickerSheetHeight(null);
    setActiveColorTarget(target);
  }

  function closeColorPicker() {
    setActiveColorTarget(null);
    setShowCustomColorInput(false);
    setShowColorDeleteMode(false);
    setShowPalettePicker(false);
    setColorPickerSheetHeight(null);
  }

  function getActiveColorValue() {
    return activeColorTarget === "newPrimary"
      ? newPrimaryColor
      : newSecondaryColor;
  }

  function applyColorSelection(color: string) {
    if (activeColorTarget === "newPrimary") {
      setNewPrimaryColor(color);
    } else {
      setNewSecondaryColor(color);
    }
    closeColorPicker();
  }

  function onPaletteColorPress(color: string) {
    if (showColorDeleteMode) {
      onRemovePaletteColor(color);
      return;
    }
    applyColorSelection(color);
  }

  const normalizedCustomColor = normalizeHexColor(customColorDraft);

  function applyCustomColorSelection() {
    if (!normalizedCustomColor) return;
    onAddCustomColor(normalizedCustomColor);
    applyColorSelection(normalizedCustomColor);
  }

  function handleSave() {
    const hours = Math.max(0, Number.parseInt(newHours || "0", 10) || 0);
    const minutes = Math.max(0, Number.parseInt(newMinutes || "0", 10) || 0);
    const seconds = Math.max(0, Number.parseInt(newSeconds || "0", 10) || 0);
    const totalSeconds = Math.max(1, hours * 3600 + minutes * 60 + seconds);
    const warningSeconds = Math.max(
      0,
      Math.min(totalSeconds, getNewWarningSeconds()),
    );
    const label = newLabel.trim() || `Custom ${formatSeconds(totalSeconds)}`;
    const normalizedPrimary = normalizeHexColor(newPrimaryColor);
    const normalizedSecondary = normalizeHexColor(newSecondaryColor);

    const preset = normalizeTimerPreset({
      id: `custom-${Date.now()}`,
      label,
      totalSeconds,
      primaryColor: normalizedPrimary ?? DEFAULT_PRIMARY_COLOR,
      secondaryColor: normalizedSecondary ?? DEFAULT_SECONDARY_COLOR,
      warningSeconds,
      fillBehavior: newFillBehavior,
    });

    setNewFillBehavior("tick");
    onAdd(preset);
  }

  const durationDisplay = formatSeconds(getNewDurationSeconds());
  const warningDisplay = formatClockMinutesSeconds(getNewWarningSeconds());

  function renderFormFields(compact: boolean) {
    const labelStyle = compact ? styles.colorLabelSm : styles.colorLabel;
    return (
      <>
        <View style={styles.colorRow}>
          <Text style={labelStyle}>Name</Text>
          <Pressable
            style={[
              styles.colorInput,
              styles.flexInput,
              styles.textInputTrigger,
            ]}
            onPress={() => {
              setLabelDraft(newLabel);
              setShowLabelEntry(true);
            }}
          >
            <Text
              style={
                newLabel ? styles.textInputValue : styles.textInputPlaceholder
              }
              numberOfLines={1}
            >
              {newLabel || "Custom timer"}
            </Text>
          </Pressable>
        </View>
        <View style={styles.colorRow}>
          <Text style={labelStyle}>Set Time</Text>
          <Pressable
            style={styles.timeTriggerBtn}
            onPress={() =>
              openDurationPicker("newDuration", getNewDurationSeconds())
            }
          >
            <Text
              style={styles.timeTriggerLabel}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {durationDisplay}
            </Text>
          </Pressable>
        </View>
        <View style={styles.colorRow}>
          <Text style={labelStyle}>Warning At</Text>
          <Pressable
            style={styles.timeTriggerBtn}
            onPress={() =>
              openDurationPicker("newWarning", getNewWarningSeconds())
            }
          >
            <Text
              style={styles.timeTriggerLabel}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {warningDisplay}
            </Text>
          </Pressable>
        </View>
        <View style={styles.colorRow}>
          <Text style={labelStyle}>Fill Motion</Text>
          <View style={styles.fillBehaviorButtons}>
            <Pressable
              style={[
                styles.actionBtn,
                styles.fillBehaviorBtn,
                newFillBehavior === "tick" ? styles.actionBtnActive : null,
              ]}
              onPress={() => setNewFillBehavior("tick")}
            >
              <Text style={styles.fillBehaviorLabel} numberOfLines={1}>
                Tick
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.actionBtn,
                styles.fillBehaviorBtn,
                newFillBehavior === "smooth" ? styles.actionBtnActive : null,
              ]}
              onPress={() => setNewFillBehavior("smooth")}
            >
              <Text style={styles.fillBehaviorLabel} numberOfLines={1}>
                Smooth
              </Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.colorRow}>
          <Text style={labelStyle}>Primary Color</Text>
          <Pressable
            style={styles.colorPickerTrigger}
            onPress={() => openColorPicker("newPrimary")}
          >
            <View
              style={[styles.colorSwatch, {backgroundColor: newPrimaryColor}]}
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
          <Text style={labelStyle}>Warning Color</Text>
          <Pressable
            style={styles.colorPickerTrigger}
            onPress={() => openColorPicker("newSecondary")}
          >
            <View
              style={[styles.colorSwatch, {backgroundColor: newSecondaryColor}]}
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
      </>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={[styles.card, isLandscape && {maxWidth: 600}]}>
          <ScrollView
            style={{maxHeight: height * 0.8}}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {isLandscape ? (
              <View style={{flexDirection: "row", gap: 8}}>
                <View style={{flex: 1, gap: 6}}>{renderFormFields(true)}</View>
              </View>
            ) : (
              <View style={{gap: 8}}>{renderFormFields(false)}</View>
            )}
            <View style={styles.actions}>
              <ActionButton
                label="Cancel"
                onPress={onCancel}
                variant="danger"
              />
              <ActionButton
                label="Save Timer"
                onPress={handleSave}
                variant="primary"
              />
            </View>
          </ScrollView>
        </View>

        {/* Inline duration picker overlay */}
        {activeDurationTarget ? (
          <View style={styles.inlineOverlay}>
            <View style={styles.pickerSheet}>
              <View style={styles.pickerToolbar}>
                <Pressable onPress={() => setActiveDurationTarget(null)}>
                  <Text style={[styles.pickerToolbarBtn, styles.cancelTextBtn]}>
                    Close
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    applyDurationPickerSelection();
                    setActiveDurationTarget(null);
                  }}
                >
                  <Text style={[styles.pickerToolbarBtn, styles.saveTextBtn]}>
                    Done
                  </Text>
                </Pressable>
              </View>
              <View style={styles.durationPickerRow}>
                {activeDurationTarget === "newDuration" ? (
                  <View style={styles.durationPickerColumn}>
                    <Text style={styles.durationPickerLabel}>Hours</Text>
                    <Picker
                      selectedValue={pickerHours}
                      onValueChange={(v) => setPickerHours(String(v))}
                      style={styles.durationPickerWheel}
                      dropdownIconColor="#fff"
                    >
                      {HOUR_OPTIONS.map((o) => (
                        <Picker.Item key={`h-${o}`} label={o} value={o} />
                      ))}
                    </Picker>
                  </View>
                ) : null}
                <View style={styles.durationPickerColumn}>
                  <Text style={styles.durationPickerLabel}>Minutes</Text>
                  <Picker
                    selectedValue={pickerMinutes}
                    onValueChange={(v) => setPickerMinutes(String(v))}
                    style={styles.durationPickerWheel}
                    dropdownIconColor="#fff"
                  >
                    {activeDurationTarget === "newDuration"
                      ? MINUTE_OPTIONS.map((o) => (
                          <Picker.Item
                            key={`m-${o}`}
                            label={o.padStart(2, "0")}
                            value={o}
                          />
                        ))
                      : Array.from(
                          {
                            length:
                              Math.floor(getNewDurationSeconds() / 60) + 1,
                          },
                          (_, i) => (
                            <Picker.Item
                              key={`m-${i}`}
                              label={String(i).padStart(2, "0")}
                              value={String(i)}
                            />
                          ),
                        )}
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
                    {SECOND_OPTIONS.map((o) => (
                      <Picker.Item
                        key={`s-${o}`}
                        label={o.padStart(2, "0")}
                        value={o}
                      />
                    ))}
                  </Picker>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {/* Inline color picker overlay */}
        {activeColorTarget ? (
          <View style={styles.inlineOverlay}>
            <View
              style={[
                styles.pickerSheet,
                colorPickerSheetHeight
                  ? {height: colorPickerSheetHeight}
                  : null,
              ]}
              onLayout={(e) => {
                if (!colorPickerSheetHeight) {
                  setColorPickerSheetHeight(e.nativeEvent.layout.height);
                }
              }}
            >
              <View style={styles.pickerToolbar}>
                <Pressable onPress={closeColorPicker}>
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
              <View
                style={[styles.colorPickerGrid, styles.colorPickerGridTopRow]}
              >
                {visibleCustomColors.map((color) => {
                  const isActive = getActiveColorValue() === color;
                  return (
                    <Pressable
                      key={`cus-${color}`}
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
                  }}
                >
                  <Text style={styles.colorPickerCustomBtnText}>Custom...</Text>
                </Pressable>
              </View>
              <View style={styles.colorPickerGrid}>
                {visibleDefaultPaletteColors.map((color) => {
                  const isActive = getActiveColorValue() === color;
                  return (
                    <Pressable
                      key={`def-${color}`}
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
                <View style={styles.inlineModalOverlay}>
                  <View style={styles.inlineModalCard}>
                    <Text style={styles.inlineModalTitle}>Custom Color</Text>
                    <TextInput
                      value={customColorDraft}
                      onChangeText={(v) => setCustomColorDraft(v.toUpperCase())}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      placeholder="#RRGGBB"
                      placeholderTextColor="#8a8a8a"
                      style={styles.textEntryInput}
                      autoFocus
                      returnKeyType="done"
                      blurOnSubmit
                      onSubmitEditing={() => {
                        if (normalizedCustomColor) {
                          applyCustomColorSelection();
                          setShowCustomColorInput(false);
                        }
                      }}
                    />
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
                        <Text style={styles.customColorApplyLabel}>Apply</Text>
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
                    Select Default Palette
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
                        onPress={() => onApplyDefaultPalette(palette.id)}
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
        ) : null}

        {/* Inline label text entry overlay */}
        {showLabelEntry ? (
          <View style={styles.inlineOverlay}>
            <View
              style={[
                styles.textEntryBottomZone,
                {paddingBottom: keyboardHeight + 12},
              ]}
            >
              <View style={styles.textEntryCard}>
                <Text style={styles.textEntryTitle}>Timer Name</Text>
                <TextInput
                  ref={labelInputRef}
                  value={labelDraft}
                  onChangeText={setLabelDraft}
                  autoCapitalize="words"
                  autoCorrect={false}
                  placeholder="Custom timer"
                  placeholderTextColor="#8a8a8a"
                  style={styles.textEntryInput}
                  autoFocus
                  returnKeyType="done"
                  blurOnSubmit
                  onSubmitEditing={() => {
                    setNewLabel(labelDraft);
                    setShowLabelEntry(false);
                  }}
                />
                <View style={styles.textEntryActions}>
                  <Pressable
                    style={styles.textEntryCancelBtn}
                    onPress={() => setShowLabelEntry(false)}
                  >
                    <Text style={styles.textEntryCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={styles.textEntrySubmitBtn}
                    onPress={() => {
                      setNewLabel(labelDraft);
                      setShowLabelEntry(false);
                    }}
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
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingRight: 15,
    marginTop: 8,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 15,
  },
  colorLabel: {
    color: colors.text,
    flex: 1,
    paddingLeft: 15,
    fontSize: 18,
    lineHeight: 36,
    fontWeight: "600",
    textAlignVertical: "center",
  },
  colorLabelSm: {
    color: colors.text,
    flex: 1,
    paddingLeft: 6,
    fontSize: 13,
    lineHeight: 22,
    fontWeight: "600",
    textAlignVertical: "center",
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderColor: colors.borderMuted,
    borderWidth: 1,
  },
  colorPickerTrigger: {
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 10,
    width: 150,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  colorPickerValue: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  colorInput: {
    color: colors.text,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 10,
    minWidth: 98,
  },
  textInputTrigger: {justifyContent: "center"},
  textInputValue: {color: colors.text},
  textInputPlaceholder: {color: colors.textPlaceholder},
  flexInput: {width: 150, minWidth: 120},
  timeTriggerBtn: {
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 10,
    paddingHorizontal: 12,
    width: 150,
    alignItems: "center",
  },
  timeTriggerLabel: {color: colors.text, fontWeight: "600"},
  fillBehaviorButtons: {flexDirection: "row", gap: 8, width: 150},
  fillBehaviorBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 8,
  },
  fillBehaviorLabel: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 17,
    textAlign: "center",
    includeFontPadding: false,
  },
  actionBtn: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
  },
  actionBtnActive: {borderColor: colors.accent},
  // Inline overlay (absolute cover for sub-pickers)
  inlineOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
  inlineModalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  inlineModalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  inlineModalTitle: {color: colors.text, fontSize: 16, fontWeight: "700"},
  inlineModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  inlineModalCloseBtn: {
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inlineModalCloseText: {color: colors.danger, fontWeight: "600"},
  customColorApplyBtn: {
    borderColor: colors.confirm,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  customColorApplyBtnDisabled: {opacity: 0.5},
  customColorApplyLabel: {color: colors.confirm, fontWeight: "600"},
  paletteModalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  paletteModalTitle: {color: colors.text, fontSize: 16, fontWeight: "700"},
  paletteModalList: {maxHeight: 280},
  paletteModalListContent: {gap: 8},
  paletteModalOption: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  paletteModalOptionActive: {borderColor: colors.accent},
  paletteModalOptionText: {color: colors.text, fontWeight: "600"},
  paletteModalCancelBtn: {
    alignSelf: "flex-end",
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  paletteModalCancelText: {color: colors.danger, fontWeight: "600"},
  // Text entry
  textEntryBottomZone: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 16,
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
  textEntrySubmitText: {color: colors.confirm, fontWeight: "600"},
});
