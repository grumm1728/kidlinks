import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/theme/colors";

export const LoadingView = () => (
  <View style={styles.wrap}>
    <ActivityIndicator size="large" color={colors.sky} />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper
  }
});
