import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { ScreenHeader } from "@/components/ScreenHeader";
import { generateSpm } from "@/lib/api";
import { loadJSON, saveJSON, uid } from "@/lib/storage";
import { recordActivity } from "@/lib/gamification";

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const STORAGE_KEY = "spm:chat:v1";
const SUGGESTIONS = [
  "Explain Newton's 3 laws simply",
  "What's the formula for kinetic energy?",
  "Differentiate x² + 3x with steps",
  "Summarise Bab 1 Sejarah Tingkatan 4",
];

export default function ChatScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string }>();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Msg>>(null);
  const handledQ = useRef<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    loadJSON<Msg[]>(STORAGE_KEY, []).then((m) => {
      setMessages(m);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    saveJSON(STORAGE_KEY, messages);
  }, [messages]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;
      const userMsg: Msg = { id: uid(), role: "user", content: trimmed };
      const next = [...messages, userMsg];
      setMessages(next);
      setInput("");
      setSending(true);
      try {
        const reply = await generateSpm({ task: "chat", input: trimmed });
        setMessages((m) => [
          ...m,
          { id: uid(), role: "assistant", content: reply || "(no response)" },
        ]);
        void recordActivity("chat", 2);
      } catch (e) {
        setMessages((m) => [
          ...m,
          {
            id: uid(),
            role: "assistant",
            content: "Sorry, I couldn't reach the AI. Try again.",
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [messages, sending]
  );

  useEffect(() => {
    const q = typeof params.q === "string" ? params.q.trim() : "";
    if (hydrated && q && handledQ.current !== q) {
      handledQ.current = q;
      void send(q);
    }
  }, [params.q, hydrated, send]);

  const clearChat = () => setMessages([]);

  const data = [...messages].reverse();
  const webBottom = Platform.OS === "web" ? 84 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title="AI Chat"
        subtitle="Ask anything SPM-related"
        showBack
        rightIcon={messages.length ? "trash-2" : undefined}
        onRightPress={clearChat}
      />

      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Feather name="message-circle" size={26} color={c.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: c.foreground }]}>
              Start with a question
            </Text>
            <Text style={[styles.emptyHint, { color: c.mutedForeground }]}>
              Tap a suggestion or type your own.
            </Text>
            <View style={styles.suggestWrap}>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => send(s)}
                  style={[
                    styles.suggestChip,
                    { backgroundColor: c.card, borderColor: c.border },
                  ]}
                >
                  <Text style={[styles.suggestText, { color: c.foreground }]}>
                    {s}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={data}
            inverted
            keyExtractor={(m) => m.id}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 16,
              paddingBottom: 16,
            }}
            ListHeaderComponent={
              sending ? (
                <View
                  style={[
                    styles.bubble,
                    styles.assistant,
                    {
                      backgroundColor: c.card,
                      borderColor: c.border,
                      flexDirection: "row",
                      gap: 8,
                      alignItems: "center",
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={c.primary} />
                  <Text style={{ color: c.mutedForeground, fontFamily: "Inter_400Regular" }}>
                    Thinking…
                  </Text>
                </View>
              ) : null
            }
            renderItem={({ item }) => {
              const isUser = item.role === "user";
              return (
                <View
                  style={[
                    styles.bubble,
                    isUser ? styles.user : styles.assistant,
                    {
                      backgroundColor: isUser ? c.primary : c.card,
                      borderColor: isUser ? c.primary : c.border,
                    },
                  ]}
                >
                  <Text
                    selectable
                    style={[
                      styles.bubbleText,
                      { color: isUser ? "#fff" : c.foreground },
                    ]}
                  >
                    {item.content}
                  </Text>
                </View>
              );
            }}
          />
        )}

        <View
          style={[
            styles.inputBar,
            {
              borderTopColor: c.border,
              backgroundColor: c.background,
              paddingBottom: Math.max(insets.bottom, 12) + webBottom,
            },
          ]}
        >
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask a question…"
              placeholderTextColor={c.mutedForeground}
              style={[styles.input, { color: c.foreground }]}
              multiline
              maxLength={2000}
              editable={!sending}
              onSubmitEditing={() => send(input)}
            />
            <Pressable
              onPress={() => send(input)}
              disabled={!input.trim() || sending}
              style={[
                styles.sendBtn,
                {
                  backgroundColor:
                    !input.trim() || sending ? c.muted : c.primary,
                },
              ]}
            >
              <Feather
                name="arrow-up"
                size={20}
                color={!input.trim() || sending ? c.mutedForeground : "#fff"}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 28,
    paddingTop: 40,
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
    marginBottom: 4,
  },
  emptyHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginBottom: 24,
  },
  suggestWrap: { width: "100%", gap: 10 },
  suggestChip: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  suggestText: { fontFamily: "Inter_500Medium", fontSize: 14 },
  bubble: {
    maxWidth: "88%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    marginVertical: 4,
  },
  user: { alignSelf: "flex-end", borderBottomRightRadius: 4 },
  assistant: { alignSelf: "flex-start", borderBottomLeftRadius: 4 },
  bubbleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
  },
  inputBar: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    borderRadius: 20,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    minHeight: 36,
    maxHeight: 140,
    paddingTop: 8,
    paddingBottom: 8,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
