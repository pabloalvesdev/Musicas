// app/_layout.tsx
import { StackHeader } from "@/components";
import PlayerSync from "@/components/PlayerSync";
import { usePlayerSync } from "@/hooks/usePlayerSync";
import { setupPlayer } from "@/services/player";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { LogBox } from "react-native";
import MainProvider from "../context/MainContext";

LogBox.ignoreLogs(["Text"]);

export default function RootLayout() {
  usePlayerSync(); // 👈 mantém o store em dia com o player nativo

  useEffect(() => {
    setupPlayer(); // 👈 prepara o player uma vez, no início do app
  }, []);

  return (
    <MainProvider>
      <PlayerSync />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Abas principais do App */}
        <Stack.Screen name="(tabs)" />

        {/* Modal do Player */}
        <Stack.Screen
          name="player"
          options={{
            presentation: "modal", // Abre como Modal
            animation: "slide_from_bottom",
          }}
        />

        <Stack.Screen
          options={{
            headerShown: true,
            header: (props) => (
              <StackHeader
                back={props.back}
                navigation={props.navigation}
                options={props.options}
                route={props.route}
              />
            ),
          }}
          name="settings"
        />
      </Stack>
    </MainProvider>
  );
}
