import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { LoadingView } from "@/components/LoadingView";
import { AppStoreProvider } from "@/data/store";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";

export default function RootLayout() {
  return (
    <AppStoreProvider>
      <AppNavigation />
    </AppStoreProvider>
  );
}

const AppNavigation = () => {
  const { isReady } = useAppStore();

  return (
    <>
      <StatusBar style="dark" />
      <WebPhonePreview>
        {isReady ? (
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="my-kids/add" options={{ title: "Add My Kid" }} />
            <Stack.Screen name="my-kids/edit" options={{ title: "Edit My Kid" }} />
            <Stack.Screen name="other-kids/add" options={{ title: "Add Other Kid" }} />
            <Stack.Screen name="other-kids/edit" options={{ title: "Edit Other Kid" }} />
            <Stack.Screen name="grownups/add" options={{ title: "Add Grownup" }} />
            <Stack.Screen name="grownups/edit" options={{ title: "Edit Grownup" }} />
            <Stack.Screen name="contexts/edit" options={{ title: "Edit Context" }} />
            <Stack.Screen name="my-kid/[id]" options={{ title: "My Kid Network" }} />
            <Stack.Screen name="other-kid/[id]" options={{ title: "Other Kid Detail" }} />
            <Stack.Screen name="grownup-link/[id]" options={{ title: "Grownup Contact" }} />
            <Stack.Screen name="context/[id]" options={{ title: "Context Detail" }} />
          </Stack>
        ) : (
          <LoadingView />
        )}
      </WebPhonePreview>
    </>
  );
};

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
