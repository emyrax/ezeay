import { StyleSheet, Text, View } from "react-native";
import Svg, { Defs, Line, Pattern, Rect } from "react-native-svg";

import { useThemeColors } from "../../hooks/useTheme";

interface HatchedProgressBarProps {
  progress: number;
  height?: number;
}

export default function HatchedProgressBar({
  progress,
  height = 10,
}: HatchedProgressBarProps) {
  const theme = useThemeColors();
  const pct = Math.max(0, Math.min(100, progress));

  return (
    <View style={[styles.wrap, { height: height + 6 }]}>
      <Svg width="100%" height={height}>
        <Defs>
          <Pattern
            id="quest-track"
            width={8}
            height={8}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <Rect width={8} height={8} fill={theme.surfaceAlt} />
            <Line x1={0} y1={0} x2={0} y2={8} stroke={theme.border} strokeWidth={4} />
          </Pattern>
          <Pattern
            id="quest-fill"
            width={6}
            height={6}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <Rect width={6} height={6} fill={theme.primary} />
            <Line x1={0} y1={0} x2={0} y2={6} stroke={theme.accent} strokeWidth={3} />
          </Pattern>
        </Defs>
        <Rect
          x={0}
          y={0}
          width="100%"
          height={height}
          rx={height / 2}
          fill="url(#quest-track)"
        />
        <Rect
          x={0}
          y={0}
          width={`${pct}%`}
          height={height}
          rx={height / 2}
          fill="url(#quest-fill)"
        />
      </Svg>
      <View
        style={[
          styles.pill,
          {
            left: `${pct}%`,
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.pillText, { color: theme.text }]}>
          {Math.round(pct)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "relative",
    justifyContent: "center",
  },
  pill: {
    position: "absolute",
    top: 0,
    transform: [{ translateX: -18 }],
    minWidth: 34,
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: 9999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  pillText: {
    fontSize: 9,
    fontWeight: "800",
  },
});
