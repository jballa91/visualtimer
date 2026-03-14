import {View, StyleSheet} from "react-native";
import type {TimerFillSegments, TimerVisualMode} from "@visualtimer/shared";
import {CircularFillTimer} from "./CircularFillTimer";
import {RingTimer} from "./RingTimer";
import {PieRadialTimer} from "./PieRadialTimer";

type Props = {
  visualMode: TimerVisualMode;
  size: number;
  segments: TimerFillSegments;
  lockedPrimaryRatio: number;
  lockedSecondaryRatio: number;
  primaryColor: string;
  secondaryColor: string;
};

export function TimerVisualizer({
  visualMode,
  size,
  segments,
  lockedPrimaryRatio,
  lockedSecondaryRatio,
  primaryColor,
  secondaryColor,
}: Props) {
  if (visualMode === "circular") {
    return (
      <CircularFillTimer
        size={size}
        primaryRatio={lockedPrimaryRatio}
        secondaryRatio={lockedSecondaryRatio}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
      />
    );
  }

  if (visualMode === "ring") {
    return (
      <RingTimer
        segments={segments}
        size={size}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
      />
    );
  }

  if (visualMode === "radial") {
    return (
      <PieRadialTimer
        segments={segments}
        size={size}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
      />
    );
  }

  // linear
  return (
    <View
      style={{
        height: size,
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      <View style={[styles.track, {width: size}]}>
        <View
          style={[
            styles.fillPrimary,
            {
              width: `${segments.primaryRatio * 100}%`,
              backgroundColor: primaryColor,
            },
          ]}
        />
        <View
          style={[
            styles.fillSecondary,
            {
              left: `${segments.primaryRatio * 100}%`,
              width: `${segments.secondaryRatio * 100}%`,
              backgroundColor: secondaryColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

import {colors} from "../../constants/theme";

const styles = StyleSheet.create({
  track: {
    alignSelf: "center",
    height: 120,
    backgroundColor: colors.borderSubtle,
    borderRadius: 999,
    overflow: "hidden",
    position: "relative",
  },
  fillPrimary: {
    backgroundColor: "#22c55e",
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
  fillSecondary: {
    backgroundColor: "#ef4444",
    position: "absolute",
    top: 0,
    bottom: 0,
  },
});
