/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Supa-fast (mostly taken from another project lol)
 * Description: This is just a simple input field that the sign-in page uses. 
 *              A very simple and reusable form component that accepts a name and standard TextInputProps as it's Props.
 */

import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";

type Props = TextInputProps & {
  label: string;
};

const Field = ({ label, ...rest }: Props) => {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94A3B8" {...rest} />
    </View>
  );
};

export default Field;

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
    marginTop: 3
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFF",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#111827",
  },
});
