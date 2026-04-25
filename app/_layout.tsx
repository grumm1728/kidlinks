import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AppStoreProvider } from "@/data/store";

export default function RootLayout() {
  return (
    <AppStoreProvider>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="kids/add" options={{ title: "Add Child" }} />
        <Stack.Screen name="friends/add" options={{ title: "Add Friend" }} />
        <Stack.Screen name="parents/add" options={{ title: "Add Parent" }} />
        <Stack.Screen name="child/[id]" options={{ title: "Child Network" }} />
        <Stack.Screen name="friend/[id]" options={{ title: "Friend Detail" }} />
        <Stack.Screen name="parent/[id]" options={{ title: "Parent Overlay" }} />
        <Stack.Screen name="tag/[id]" options={{ title: "Tag Detail" }} />
      </Stack>
    </AppStoreProvider>
  );
}
