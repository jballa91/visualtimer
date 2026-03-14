import {View, StyleSheet} from "react-native";
import Svg, {Circle, Path} from "react-native-svg";
import type {TimerFillSegments} from "@visualtimer/shared";

type Props = {
  segments: TimerFillSegments;
  size: number;
  primaryColor: string;
  secondaryColor: string;
};

function getSectorPath({
  startRatio,
  endRatio,
  center,
  radius,
}: {
  startRatio: number;
  endRatio: number;
  center: number;
  radius: number;
}) {
  const start = Math.max(0, Math.min(1, startRatio));
  const end = Math.max(0, Math.min(1, endRatio));
  const span = end - start;

  if (span <= 0 || span >= 1) return "";

  const startTheta = -Math.PI / 2 + start * Math.PI * 2;
  const endTheta = -Math.PI / 2 + end * Math.PI * 2;
  const startX = center + radius * Math.cos(startTheta);
  const startY = center + radius * Math.sin(startTheta);
  const endX = center + radius * Math.cos(endTheta);
  const endY = center + radius * Math.sin(endTheta);
  const largeArcFlag = span > 0.5 ? 1 : 0;

  return `M ${center} ${center} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
}

export function PieRadialTimer({
  segments,
  size,
  primaryColor,
  secondaryColor,
}: Props) {
  const radius = size / 2;
  const center = size / 2;
  const fullCircle = 1;

  const primaryPath = getSectorPath({
    startRatio: 0,
    endRatio: segments.primaryRatio,
    center,
    radius,
  });
  const secondaryPath = getSectorPath({
    startRatio: segments.primaryRatio,
    endRatio: segments.progressRatio,
    center,
    radius,
  });

  return (
    <View style={styles.radialWrap}>
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} fill="#2a2a2a" />
        {segments.primaryRatio >= fullCircle ? (
          <Circle cx={center} cy={center} r={radius} fill={primaryColor} />
        ) : primaryPath ? (
          <Path d={primaryPath} fill={primaryColor} />
        ) : null}
        {segments.secondaryRatio >= fullCircle ? (
          <Circle cx={center} cy={center} r={radius} fill={secondaryColor} />
        ) : secondaryPath ? (
          <Path d={secondaryPath} fill={secondaryColor} />
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  radialWrap: {alignSelf: "center"},
});
