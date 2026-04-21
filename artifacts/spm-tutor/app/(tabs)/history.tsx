import React, { useCallback, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Pressable } from "@/components/Pressable";
import { loadJSON, saveJSON } from "@/lib/storage";

type Saved = {
  id: string;
  task: string;
  subject?: string;
  topic: string;
  output: string;
  createdAt: number;
};

const KEY = "spm:saved:v1";

const TASK_LABEL: Record<string, string> = {
  quiz: "Quiz",
  notes: "Notes",
  mark: "Marker",
  exam: "Mock Exam",
  solve: "Solver",
  chat: "Chat",
};

const TASK_ICON: Record<string, React.ComponentProps<typeof Feather>["name"]> = {
  quiz: "help-circle",
  notes: "file-text",
  mark: "check-circle",
  exam: "clipboard",
  solve: "trending-up",
  chat: "message-circle",
};

export default function HistoryScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Saved[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadJSON<Saved[]>(KEY, []).then((arr) =>
        setItems([...arr].sort((a, b) => b.createdAt - a.createdAt))
      );
    }, [])
  );

  const remove = async (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    await saveJSON(KEY, next);
  };

  const webBottom = Platform.OS === "web" ? 100 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title="Saved"
        subtitle={items.length ? `${items.length} item${items.length > 1 ? "s" : ""}` : "Your library"}
      />

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Feather name="bookmark" size={26} color={c.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: c.foreground }]}>
            Nothing saved yet
          </Text>
          <Text style={[styles.emptyHint, { color: c.mutedForeground }]}>
            Generate notes, quizzes or exams and tap save to keep them here.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 80 + webBottom,
            gap: 12,
          }}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item) => {
            const isOpen = open === item.id;
            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  { backgroundColor: c.card, borderColor: c.border },
                ]}
              >
                <Pressable
                  onPress={() => setOpen(isOpen ? null : item.id)}
                  haptic={false}
                  style={styles.cardHead}
                >
                  <View
                    style={[
                      styles.taskIcon,
                      { backgroundColor: c.primary + "22" },
                    ]}
                  >
                    <Feather
                      name={TASK_ICON[item.task] ?? "file"}
                      size={16}
                      color={c.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.cardTitle, { color: c.foreground }]}
                      numberOfLines={1}
                    >
                      {item.topic}
                    </Text>
                    <Text
                      style={[styles.cardMeta, { color: c.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {TASK_LABEL[item.task] ?? item.task}
                      {item.subject ? `  ·  ${item.subject}` : ""}
                      {`  ·  ${formatDate(item.createdAt)}`}
                    </Text>
                  </View>
                  <Feather
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={c.mutedForeground}
                  />
                </Pressable>

                {isOpen && (
                  <View style={[styles.cardBody, { borderTopColor: c.border }]}>
                    <Text
                      selectable
                      style={[styles.bodyText, { color: c.foreground }]}
                    >
                      {item.output}
                    </Text>
                    <Pressable
                      onPress={() => remove(item.id)}
                      style={[
                        styles.deleteBtn,
                        { backgroundColor: c.destructive + "15" },
                      ]}
                    >
                      <Feather name="trash-2" size={14} color={c.destructive} />
                      <Text style={[styles.deleteText, { color: c.destructive }]}>
                        Delete
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    marginBottom: 6,
  },
  emptyHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  taskIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    marginBottom: 2,
  },
  cardMeta: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  cardBody: {
    padding: 16,
    borderTopWidth: 1,
    gap: 14,
  },
  bodyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22,
  },
  deleteBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  deleteText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
});
