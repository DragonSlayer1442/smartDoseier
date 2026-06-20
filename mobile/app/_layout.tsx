import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AdminAuthProvider } from "@/context/AdminAuth";
import { CitizenProvider } from "@/context/CitizenContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AdminAuthProvider>
        <CitizenProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#0B1F3A" },
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="citizen" />
            <Stack.Screen name="admin" />
          </Stack>
        </CitizenProvider>
      </AdminAuthProvider>
    </SafeAreaProvider>
  );
}
