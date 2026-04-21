import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

type Props = {
  loading?: boolean;
  error?: string | null;
  text?: string | null;
  emptyTitle?: string;
  emptyHint?: string;
};

export function AIOutput({ loading, error, text, emptyTitle, emptyHint }: Props) {
  const c = useColors();

  if (loading) {
    return (
      <View style={[styles.box, { backgroundColor: c.card, borderColor: c.border }]}>
        <ActivityIndicator color={c.primary} />
        <Text style={[styles.muted, { color: c.mutedForeground }]}>
          Thinking…
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          styles.box,
          { backgroundColor: c.card, borderColor: c.destructive },
        ]}
      >
        <Feather name="alert-circle" size={22} color={c.destructive} />
        <Text style={[styles.muted, { color: c.destructive }]}>{error}</Text>
      </View>
    );
  }

  if (!text) {
    return (
      <View style={[styles.box, { backgroundColor: c.card, borderColor: c.border }]}>
        <Feather name="cpu" size={22} color={c.mutedForeground} />
        <Text style={[styles.emptyTitle, { color: c.foreground }]}>
          {emptyTitle ?? "Ready when you are"}
        </Text>
        {emptyHint && (
          <Text style={[styles.muted, { color: c.mutedForeground }]}>
            {emptyHint}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.outBox, { backgroundColor: c.card, borderColor: c.border }]}>
      <Text style={[styles.body, { color: c.foreground }]} selectable>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  outBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    marginTop: 4,
  },
  muted: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center" },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 23,
  },
});
