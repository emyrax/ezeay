import { StyleSheet, Text, View } from "react-native";

type SpikeCardProps = {
  title: string;
};

export function SpikeCard({ title }: SpikeCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>
        Rendered from @yuinx/ui via react-native-web.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#152A4D",
    borderWidth: 1,
    borderColor: "#1F293D",
    gap: 8,
  },
  title: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "700",
  },
  body: {
    color: "#E2E8F0",
    fontSize: 14,
  },
});