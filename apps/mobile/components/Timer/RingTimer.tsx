import {View, StyleSheet} from "react-native";
import Svg, {Circle, G} from "react-native-svg";
import type {TimerFillSegments} from "@visualtimer/shared";

type Props = {
  segments: TimerFillSegments;
  size: number;
  primaryColor: string;
  secondaryColor: string;
};

export function RingTimer({
  segments,
  size,
  primaryColor,
  secondaryColor,
}: Props) {
  const strokeWidth = Math.max(12, Math.round(size * 0.07));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const primaryLength = circumference * segments.primaryRatio;
  const secondaryLength = circumference * segments.secondaryRatio;

  return (
    <View style={styles.radialWrap}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          {" "}
          // DEPRECATED
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2a2a2a"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={primaryColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${primaryLength} ${circumference}`}
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={secondaryColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${secondaryLength} ${circumference}`}
            strokeDashoffset={-primaryLength}
          />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  radialWrap: {alignSelf: "center"},
});
