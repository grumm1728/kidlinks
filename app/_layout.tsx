import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { AppStoreProvider } from "@/data/store";
import { colors } from "@/theme/colors";

export default function RootLayout() {
  return (
    <AppStoreProvider>
      <StatusBar style="dark" />
      <WebPhonePreview>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="kids/add" options={{ title: "Add Child" }} />
          <Stack.Screen name="kids/edit" options={{ title: "Edit Child" }} />
          <Stack.Screen name="friends/add" options={{ title: "Add Friend" }} />
          <Stack.Screen name="friends/edit" options={{ title: "Edit Friend" }} />
          <Stack.Screen name="parents/add" options={{ title: "Add Parent" }} />
          <Stack.Screen name="parents/edit" options={{ title: "Edit Parent" }} />
          <Stack.Screen name="tags/edit" options={{ title: "Edit Tag" }} />
          <Stack.Screen name="child/[id]" options={{ title: "Child Network" }} />
          <Stack.Screen name="friend/[id]" options={{ title: "Friend Detail" }} />
          <Stack.Screen name="parent/[id]" options={{ title: "Parent Overlay" }} />
          <Stack.Screen name="tag/[id]" options={{ title: "Tag Detail" }} />
        </Stack>
      </WebPhonePreview>
    </AppStoreProvider>
  );
}

const WebPhonePreview = ({ children }: PropsWithChildren) => {
  if (Platform.OS !== "web") {
    return <>{children}</>;
  }

  return (
    <View style={styles.previewStage}>
      <View style={styles.phoneFrame}>
        <View style={styles.speaker} />
        <View style={styles.phoneScreen}>{children}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  previewStage: {
    flex: 1,
    minHeight: "100vh" as never,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#DDE6F1"
  },
  phoneFrame: {
    width: "min(390px, 100vw - 32px)" as never,
    height: "min(844px, 100vh - 32px)" as never,
    borderRadius: 44,
    padding: 12,
    paddingTop: 18,
    backgroundColor: colors.ink,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.22,
    shadowRadius: 40
  },
  speaker: {
    position: "absolute",
    top: 8,
    left: "50%" as never,
    width: 72,
    height: 5,
    marginLeft: -36,
    borderRadius: 999,
    backgroundColor: "#394254",
    zIndex: 2
  },
  phoneScreen: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 32,
    backgroundColor: colors.paper
  }
});
