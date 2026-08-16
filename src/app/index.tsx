import { zodResolver } from "@hookform/resolvers/zod";
import type { Session } from "@supabase/supabase-js";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";
import { supabase } from "../lib/supabase";
import { authSchema, type AuthFormValues } from "../lib/validation";

export default function LoginScreen() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/home");
      } else {
        setCheckingSession(false);
      }
    });
  }, [router]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      (_event: string, session: Session | null) => {
        if (session) router.replace("/home");
      },
    );
    return () => data.subscription.unsubscribe();
  }, [router]);

  function friendlyError(error: unknown): string {
    const raw = error instanceof Error ? error.message : String(error);
    const msg = raw.toLowerCase();
    if (msg.includes("network") || msg.includes("fetch")) {
      return "Network error — check your connection and try again.";
    }
    if (msg.includes("invalid login credentials")) {
      return "Wrong email or password.";
    }
    if (msg.includes("password should be at least")) {
      return "Password is too short. Use at least 6 characters.";
    }
    if (msg.includes("already registered") || msg.includes("already exists")) {
      return "An account with this email already exists.";
    }
    if (msg.includes("email not confirmed")) {
      return "Please confirm your email before logging in.";
    }
    return raw || "Something went wrong. Please try again.";
  }

  async function onLogIn(values: AuthFormValues) {
    setMessage("");
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword(values);
      if (error) setMessage(friendlyError(error));
    } catch (error) {
      setMessage(friendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function onSignUp(values: AuthFormValues) {
    setMessage("");
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signUp(values);
      setMessage(error ? friendlyError(error) : "Account created! Now tap Log in.");
    } catch (error) {
      setMessage(friendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#208AEF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Header />
      <View style={styles.body}>
        <Text style={styles.heading}>Log in or sign up</Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                style={styles.input}
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.email ? (
                <Text style={styles.fieldError}>{errors.email.message}</Text>
              ) : null}
            </>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
              {errors.password ? (
                <Text style={styles.fieldError}>{errors.password.message}</Text>
              ) : null}
            </>
          )}
        />

        <View style={styles.row}>
          <Pressable
            style={[styles.btn, styles.login]}
            onPress={handleSubmit(onLogIn)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.loginText}>Log in</Text>
            )}
          </Pressable>
          <Pressable
            style={[styles.btn, styles.signup]}
            onPress={handleSubmit(onSignUp)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#374151" />
            ) : (
              <Text style={styles.signupText}>Sign up</Text>
            )}
          </Pressable>
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: { paddingHorizontal: 24, paddingTop: 32 },
  heading: { fontSize: 22, fontWeight: "bold", color: "#111827", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
    backgroundColor: "#ffffff",
  },
  fieldError: { color: "#dc2626", fontSize: 12, marginBottom: 10 },
  row: { flexDirection: "row", gap: 12, marginTop: 10 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  login: { backgroundColor: "#2563eb" },
  loginText: { color: "#ffffff", fontWeight: "700" },
  signup: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#d1d5db" },
  signupText: { color: "#374151", fontWeight: "700" },
  message: { marginTop: 16, color: "#4b5563", fontSize: 14 },
});