import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import Header from "../../components/Header";

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/");
      } else {
        setUser(data.user);
      }
      setChecking(false);
    });
  }, [router]);

  async function signOut() {
    setIsSigningOut(true);
    try {
      await supabase.auth.signOut();
      router.replace("/");
    } finally {
      setIsSigningOut(false);
    }
  }

  if (checking) {
    return (
      <SafeAreaView style={styles.screen}>
        <Header />
        <View style={styles.body}>
          <Text style={styles.muted}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) return null;

  return (
    <SafeAreaView style={styles.screen}>
      <Header />
      <View style={styles.body}>
        <Text style={styles.heading}>You're in 🎉</Text>
        <Text style={styles.muted}>Signed in as</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Pressable style={styles.signOut} onPress={signOut} disabled={isSigningOut}>
          {isSigningOut ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.signOutText}>Sign out</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  body: { paddingHorizontal: 24, paddingTop: 40 },
  heading: { fontSize: 24, fontWeight: "bold", color: "#111827", marginBottom: 16 },
  muted: { fontSize: 14, color: "#6b7280" },
  email: { fontSize: 16, fontWeight: "600", color: "#111827", marginTop: 2, marginBottom: 28 },
  signOut: {
    backgroundColor: "#1f2937",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutText: { color: "#ffffff", fontWeight: "700" },
});