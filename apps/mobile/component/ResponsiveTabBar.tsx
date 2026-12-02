import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useSegments } from "expo-router";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { images } from "../constants/images";
import { NAV } from "../constants/layout";
import {
  COACH_HREF,
  NOTES_HREF,
  TAB_ITEMS,
  TUTOR_HREF,
  type TabItem,
} from "../constants/navigation";
import { useFeatureFlags } from "../hooks/useFeatureFlags";
import { isCoachRoute, isTabBarHidden } from "../lib/navigation";
import { MobileNav3DIcon, type MobileNav3DKind } from "./ui3d/Mobile3DSvg";

const DOCK = {
  bgStart: "#093037",
  bgEnd: "#062228",
  border: "rgba(75, 225, 200, 0.24)",
  activeBg: "#1B4950",
  activeBorder: "rgba(72, 216, 184, 0.55)",
  activeText: "#74E8CF",
  inactiveBg: "rgba(255, 255, 255, 0.06)",
  inactiveBorder: "rgba(255, 255, 255, 0.08)",
  inactiveText: "#94B3AF",
} as const;

function routeToNavKind(name: string): MobileNav3DKind {
  if (name === "quests") return "quests";
  if (name === "explore") return "explore";
  if (name === "profile") return "profile";
  return "camp";
}

function TabButton({
  route,
  isFocused,
  isCenterActive,
  onPress,
  tab,
}: {
  route: { name: string };
  isFocused: boolean;
  isCenterActive: boolean;
  onPress: () => void;
  tab: TabItem | undefined;
}) {
  const showActive = isFocused && !isCenterActive;
  const kind = routeToNavKind(route.name);

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      accessibilityLabel={tab?.accessibilityLabel}
      accessibilityRole="tab"
      accessibilityState={{ selected: showActive }}
    >
      <View
        style={[
          styles.iconBox,
          showActive ? styles.iconBoxActive : styles.iconBoxInactive,
        ]}
      >
        <MobileNav3DIcon kind={kind} active={showActive} size={20} />
      </View>
      <Text
        style={[
          styles.tabLabel,
          {
            color: showActive ? DOCK.activeText : DOCK.inactiveText,
            fontWeight: showActive ? "700" : "500",
          },
        ]}
      >
        {tab?.title || route.name}
      </Text>
    </Pressable>
  );
}

function CenterNavButton({
  isActive,
  onPress,
  centerKind,
  title,
  accessibilityLabel,
  isCoach,
}: {
  isActive: boolean;
  onPress: () => void;
  centerKind: MobileNav3DKind;
  title: string;
  accessibilityLabel: string;
  isCoach?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <View
        style={[
          styles.centerOrbWrap,
          isActive && styles.centerOrbWrapActive,
        ]}
      >
        <LinearGradient
          colors={["#1FA89A", "#115D63", "#082A30"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.centerGradient}
        >
          {isCoach ? (
            <Image
              source={images.gradientQMark}
              style={styles.coachLogo}
              contentFit="contain"
            />
          ) : (
            <MobileNav3DIcon kind={centerKind} active={isActive} size={22} />
          )}
        </LinearGradient>
      </View>
      <Text
        style={[
          styles.tabLabel,
          {
            color: isActive ? DOCK.activeText : "#D4ECE8",
            fontWeight: "700",
            marginTop: 3,
          },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export default function ResponsiveTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const segments = useSegments() as string[];
  const { tutor: tutorEnabled, agent: agentEnabled } = useFeatureFlags();

  if (isTabBarHidden(segments)) return null;

  const isCenterActive = agentEnabled
    ? isCoachRoute(segments)
    : tutorEnabled
      ? segments[0] === "(tutor)"
      : segments[0] === "(notes)";
  const centerHref = agentEnabled
    ? COACH_HREF
    : tutorEnabled
      ? TUTOR_HREF
      : NOTES_HREF;

  const centerTitle = agentEnabled ? "COACH" : tutorEnabled ? "TUTOR" : "NOTES";
  const centerKind: MobileNav3DKind = agentEnabled
    ? "coach"
    : tutorEnabled
      ? "tutor"
      : "notes";
  const centerAccessibilityLabel = agentEnabled
    ? "Open AI Coach"
    : tutorEnabled
      ? "Open AI Tutor"
      : "Open Notes";

  const visibleRoutes = state.routes
    .map((route, index) => ({ route, index }))
    .filter(({ route }) => route.name !== "coach");
  const leftRoutes = visibleRoutes.slice(0, 2);
  const rightRoutes = visibleRoutes.slice(2);

  const renderTab = ({
    route,
    index,
  }: (typeof visibleRoutes)[number]) => {
    const isFocused = state.index === index;
    const tab = TAB_ITEMS.find((item) => item.name === route.name);

    const onPress = () => {
      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TabButton
        key={route.key}
        route={route}
        isFocused={isFocused}
        isCenterActive={isCenterActive}
        onPress={onPress}
        tab={tab}
      />
    );
  };

  return (
    <View
      style={[
        styles.wrap,
        {
          bottom:
            insets.bottom > 0
              ? insets.bottom + NAV.tabBarBottomInset
              : NAV.tabBarBottomInset,
        },
      ]}
      pointerEvents="box-none"
    >
      <LinearGradient
        colors={[DOCK.bgStart, DOCK.bgEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.container}
      >
        {leftRoutes.map((entry) => renderTab(entry))}

        <CenterNavButton
          isActive={isCenterActive}
          onPress={() => {
            if (!isCenterActive) {
              router.push(centerHref as never);
            }
          }}
          centerKind={centerKind}
          title={centerTitle}
          accessibilityLabel={centerAccessibilityLabel}
          isCoach={agentEnabled}
        />

        {rightRoutes.map((entry) => renderTab(entry))}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: NAV.tabBarSideInset,
    zIndex: 20,
  },
  container: {
    width: "100%",
    maxWidth: NAV.tabBarMaxWidth,
    height: NAV.tabBarHeight,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: DOCK.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    shadowColor: "#04181C",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.36,
    shadowRadius: 18,
    elevation: 10,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingVertical: 6,
  },
  iconBox: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  iconBoxActive: {
    borderRadius: 20,
    backgroundColor: DOCK.activeBg,
    borderWidth: 1.5,
    borderColor: DOCK.activeBorder,
    shadowColor: "#48D8B8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    elevation: 6,
  },
  iconBoxInactive: {
    borderRadius: 13,
    backgroundColor: DOCK.inactiveBg,
    borderWidth: 1,
    borderColor: DOCK.inactiveBorder,
  },
  centerOrbWrap: {
    width: 46,
    height: 46,
    borderRadius: 15,
    marginTop: -10,
    borderWidth: 1.5,
    borderColor: "rgba(116, 232, 207, 0.55)",
    shadowColor: "#04181C",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
    overflow: "hidden",
  },
  centerOrbWrapActive: {
    borderColor: "#74E8CF",
    shadowColor: "#4BE1C8",
    shadowOpacity: 0.55,
  },
  centerGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  coachLogo: {
    width: 26,
    height: 26,
  },
  tabLabel: {
    fontSize: 9.5,
    marginTop: 4,
    letterSpacing: 0.4,
  },
});
