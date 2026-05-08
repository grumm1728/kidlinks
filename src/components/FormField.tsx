import { StyleSheet, Text, TextInput, View } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const FormField = ({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  onSubmitEditing
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  onSubmitEditing?: () => void;
}) => (
  <View style={styles.wrap}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      multiline={multiline}
      onSubmitEditing={onSubmitEditing}
      style={[styles.input, multiline && styles.multiline]}
      placeholderTextColor={colors.slate}
    />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs
  },
  label: {
    fontWeight: "600",
    color: colors.ink
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "white",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.ink
  },
  multiline: {
    minHeight: 92,
    textAlignVertical: "top"
  }
});
