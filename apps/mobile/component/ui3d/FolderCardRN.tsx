import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { MobileBadge3DIcon, type MobileBadge3DKind } from "./Mobile3DSvg";

interface FolderCardRNProps {
  title: string;
  subtitle?: string;
  icon: MobileBadge3DKind;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  style?: ViewStyle;
  dark?: boolean;
}

export default function FolderCardRN({
  title,
  subtitle,
  icon,
  headerRight,
  children,
  style,
  dark = false,
}: FolderCardRNProps) {
  const surfaceColor = dark ? "#062D30" : "#DDE1DF";
  const notchBorder = dark ? "#0B3B41" : "#D1D8D5";
  const textColor = dark ? "#FFFFFF" : "#102024";
  const subColor = dark ? "#93C5C1" : "#5B6F6E";

  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.tabRow}>
        <View style={[styles.tabCap, { backgroundColor: surfaceColor, borderColor: notchBorder }]}>
          <MobileBadge3DIcon kind={icon} size={22} />
          <View style={styles.tabText}>
            <Text style={[styles.tabTitle, { color: textColor }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.tabSubtitle, { color: subColor }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <Svg width={24} height={36} viewBox="0 0 24 36" style={styles.shoulderSvg}>
          <Path d="M0 0 C10 0 12 36 24 36 L0 36 Z" fill={surfaceColor} />
        </Svg>

        {headerRight ? <View style={styles.rightSlot}>{headerRight}</View> : null}
      </View>

      <View
        style={[
          styles.body,
          { backgroundColor: surfaceColor, borderColor: notchBorder },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  tabRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingRight: 4,
  },
  tabCap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 8,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    flexShrink: 1,
    maxWidth: "74%",
  },
  tabText: {
    minWidth: 0,
    flexShrink: 1,
  },
  tabTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  tabSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  shoulderSvg: {
    marginLeft: -2,
  },
  rightSlot: {
    flex: 1,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingBottom: 6,
  },
  body: {
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
});
