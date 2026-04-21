import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { SUBJECTS, Subject } from "@/constants/subjects";
import { Pressable } from "./Pressable";

type Props = {
  selected: string | null;
  onSelect: (id: string) => void;
  compact?: boolean;
};

export function SubjectPicker({ selected, onSelect, compact }: Props) {
  const c = useColors();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {SUBJECTS.map((s: Subject) => {
        const active = selected === s.name;
        return (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.name)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? s.color : c.card,
                borderColor: active ? s.color : c.border,
                paddingVertical: compact ? 8 : 10,
              },
            ]}
          >
            <Feather
              name={s.icon}
              size={14}
              color={active ? "#fff" : s.color}
            />
            <Text
              style={[
                styles.chipText,
                { color: active ? "#fff" : c.foreground },
              ]}
              numberOfLines={1}
            >
              {s.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 8, flexDirection: "row" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
