import { StyleSheet, Text, View } from "react-native";

export default function Header() {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>login-app</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 4,
  },
  title: { fontSize: 20, fontWeight: "800", color: "#111827" },
});