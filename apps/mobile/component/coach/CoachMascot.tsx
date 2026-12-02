import { StyleSheet, View } from "react-native";
import { CoachMascot3DRN } from "../ui3d/Mobile3DSvg";

interface CoachMascotProps {
  size?: number;
  halo?: boolean;
  state?: "idle" | "listening" | "thinking" | "responding";
  accessibilityLabel?: string;
}

export default function CoachMascot({
  size = 88,
  halo = false,
  state = "idle",
  accessibilityLabel = "Yuinx AI coach",
}: CoachMascotProps) {
  const renderSize = halo ? Math.round(size * 1.45) : size;

  return (
    <View
      style={[styles.wrap, { width: renderSize, height: renderSize }]}
      accessibilityLabel={accessibilityLabel}
    >
      <CoachMascot3DRN size={renderSize} state={state} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
