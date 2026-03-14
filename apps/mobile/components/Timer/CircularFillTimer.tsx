import {View, StyleSheet} from "react-native";
import Svg, {Circle, ClipPath, Defs, Rect} from "react-native-svg";

type Props = {
  size: number;
  primaryRatio: number;
  secondaryRatio: number;
  primaryColor: string;
  secondaryColor: string;
};

export function CircularFillTimer({
  size,
  primaryRatio,
  secondaryRatio,
  primaryColor,
  secondaryColor,
}: Props) {
  const ringWidth = 6;
  const radius = size / 2 - ringWidth / 2;
  const clipId = `circular-fill-clip-${Math.round(size)}`;
  const boundedPrimary = Math.max(0, Math.min(1, primaryRatio));
  const boundedSecondary = Math.max(
    0,
    Math.min(1 - boundedPrimary, secondaryRatio),
  );
  const primaryHeight = size * boundedPrimary;
  const secondaryHeight = size * boundedSecondary;
  const primaryY = size - primaryHeight;
  const secondaryY = primaryY - secondaryHeight;

  return (
    <View
      style={[styles.circleTrack, {width: size, height: size, borderWidth: 0}]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id={clipId}>
            <Circle cx={size / 2} cy={size / 2} r={radius} />
          </ClipPath>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={radius} fill="#2a2a2a" />
        <Rect
          x={0}
          y={0}
          width={size}
          height={size}
          fill="#2a2a2a"
          clipPath={`url(#${clipId})`}
        />
        <Rect
          x={0}
          y={primaryY}
          width={size}
          height={primaryHeight}
          fill={primaryColor}
          clipPath={`url(#${clipId})`}
        />
        <Rect
          x={0}
          y={secondaryY}
          width={size}
          height={secondaryHeight}
          fill={secondaryColor}
          clipPath={`url(#${clipId})`}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2a2a2a"
          strokeWidth={ringWidth}
          fill="none"
        />
      </Svg>
    </View>
  );
}

import {colors} from "../../constants/theme";

const styles = StyleSheet.create({
  circleTrack: {
    borderRadius: 999,
    borderWidth: 6,
    borderColor: colors.borderSubtle,
    overflow: "hidden",
    alignSelf: "center",
  },
});
