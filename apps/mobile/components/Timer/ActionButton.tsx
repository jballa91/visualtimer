import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import {colors, radius} from "../../constants/theme";

export type ActionButtonProps = {
  label: string;
  onPress: () => void;
  active?: boolean;
  variant?: "default" | "primary" | "danger";
  buttonStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
};

export function ActionButton({
  label,
  onPress,
  active,
  variant,
  buttonStyle,
  labelStyle,
  disabled,
}: ActionButtonProps) {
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

export const actionBtnStyles = StyleSheet.create({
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
});

const styles = StyleSheet.create({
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
  actionBtnPrimary: {borderColor: colors.confirm},
  actionBtnDanger: {borderColor: colors.danger},
  actionBtnActive: {borderColor: colors.accent},
  actionBtnDisabled: {opacity: 0.45},
  actionLabel: {color: colors.text, fontWeight: "600", textAlign: "center"},
  actionLabelPrimary: {color: colors.confirm},
  actionLabelDanger: {color: colors.danger},
});
