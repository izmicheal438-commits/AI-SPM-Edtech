import React, { useMemo, useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

import { useColors } from "@/hooks/useColors";
import { ScreenHeader } from "@/components/ScreenHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { AIOutput } from "@/components/AIOutput";
import { SubjectPicker } from "@/components/SubjectPicker";
import { Pressable } from "@/components/Pressable";
import { generateSpm, type SpmTask } from "@/lib/api";
import { loadJSON, saveJSON, uid } from "@/lib/storage";
import { logWeakTopic, recordActivity } from "@/lib/gamification";

type ToolMeta = {
  title: string;
  subtitle: string;
  task: SpmTask;
  inputLabel: string;
  placeholder: string;
  cta: string;
  multiline?: boolean;
  showSubject?: boolean;
  emptyHint: string;
};

const TOOLS: Record<string, ToolMeta> = {
  quiz: {
    title: "Quiz Generator",
    subtitle: "5 SPM-style MCQs with answers",
    task: "quiz",
    inputLabel: "Topic",
    placeholder: "e.g. Photosynthesis, Quadratic equations…",
    cta: "Generate quiz",
    showSubject: true,
    emptyHint: "Pick a subject and enter a topic to start.",
  },
  notes: {
    title: "Smart Notes",
    subtitle: "Concise revision bullets",
    task: "notes",
    inputLabel: "Topic",
    placeholder: "e.g. Newton's Laws, Bab 3 Sejarah…",
    cta: "Make notes",
    showSubject: true,
    emptyHint: "Enter any topic to get tight, exam-ready notes.",
  },
  mark: {
    title: "AI Marker",
    subtitle: "Score and improve your answer",
    task: "mark",
    inputLabel: "Your answer",
    placeholder: "Paste your essay or short answer here…",
    cta: "Mark it",
    multiline: true,
    showSubject: true,
    emptyHint: "Paste an answer and we'll grade it like a teacher.",
  },
  exam: {
    title: "Mock Exam",
    subtitle: "Mini paper + marking scheme",
    task: "exam",
    inputLabel: "Topic / chapter",
    placeholder: "e.g. Form 5 Chapter 2 Chemistry…",
    cta: "Generate paper",
    showSubject: true,
    emptyHint: "Pick a chapter — get 5 practice questions.",
  },
  solve: {
    title: "Step Solver",
    subtitle: "Math & science worked solutions",
    task: "solve",
    inputLabel: "Question",
    placeholder: "e.g. Solve 2x² - 5x + 3 = 0",
    cta: "Solve",
    multiline: true,
    showSubject: false,
    emptyHint: "Type a math or science question.",
  },
};

const SAVED_KEY = "spm:saved:v1";

export default function ToolScreen() {
  const params = useLocalSearchParams<{ id: string; prefill?: string }>();
  const id = (params.id ?? "quiz") as string;
  const meta = TOOLS[id] ?? TOOLS.quiz;
  const c = useColors();
  const insets = useSafeAreaInsets();

  const [subject, setSubject] = useState<string | null>(null);
  const [input, setInput] = useState(
    typeof params.prefill === "string" ? params.prefill : ""
  );
  const [output, setOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [photo, setPhoto] = useState<{ uri: string; base64: string; mime: string } | null>(null);

  const supportsPhoto = id === "solve";
  const canRun = useMemo(
    () => (input.trim().length > 1 || photo != null) && !loading,
    [input, photo, loading]
  );

  const pickImage = async (mode: "camera" | "library") => {
    try {
      if (mode === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (perm.status !== "granted") {
          setError("Camera permission denied. You can still upload from your library.");
          return;
        }
        const r = await ImagePicker.launchCameraAsync({
          base64: true,
          quality: 0.6,
          allowsEditing: true,
        });
        if (!r.canceled && r.assets[0]?.base64) {
          setPhoto({
            uri: r.assets[0].uri,
            base64: r.assets[0].base64,
            mime: r.assets[0].mimeType ?? "image/jpeg",
          });
        }
      } else {
        const r = await ImagePicker.launchImageLibraryAsync({
          base64: true,
          quality: 0.6,
          allowsEditing: true,
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
        });
        if (!r.canceled && r.assets[0]?.base64) {
          setPhoto({
            uri: r.assets[0].uri,
            base64: r.assets[0].base64,
            mime: r.assets[0].mimeType ?? "image/jpeg",
          });
        }
      }
    } catch {
      setError("Couldn't access the image. Try again.");
    }
  };

  const run = async () => {
    if (!canRun) return;
    setLoading(true);
    setError(null);
    setOutput(null);
    setSaved(false);
    try {
      const res = await generateSpm({
        task: meta.task,
        input: input.trim() || (photo ? "Solve the question in this image." : ""),
        subject: subject ?? undefined,
        imageBase64: photo?.base64,
        imageMime: photo?.mime,
      });
      setOutput(res || "(no response)");
      void recordActivity(meta.task, meta.task === "exam" ? 15 : 5);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    } catch (e) {
      setError("Couldn't generate. Check your connection and try again.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    if (!output) return;
    const list = await loadJSON<any[]>(SAVED_KEY, []);
    list.push({
      id: uid(),
      task: meta.task,
      subject: subject ?? undefined,
      topic: input.trim(),
      output,
      createdAt: Date.now(),
    });
    await saveJSON(SAVED_KEY, list);
    setSaved(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };

  const webBottom = Platform.OS === "web" ? 100 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader title={meta.title} subtitle={meta.subtitle} showBack />

      <KeyboardAwareScrollView
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 40 + webBottom,
          gap: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        {meta.showSubject && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.label, { color: c.foreground }]}>Subject</Text>
            <View style={{ marginHorizontal: -20 }}>
              <SubjectPicker selected={subject} onSelect={setSubject} />
            </View>
          </View>
        )}

        <View style={{ gap: 10 }}>
          <Text style={[styles.label, { color: c.foreground }]}>
            {meta.inputLabel}
          </Text>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={meta.placeholder}
            placeholderTextColor={c.mutedForeground}
            multiline={meta.multiline}
            style={[
              styles.input,
              {
                color: c.foreground,
                backgroundColor: c.card,
                borderColor: c.border,
                minHeight: meta.multiline ? 140 : 56,
                textAlignVertical: meta.multiline ? "top" : "center",
              },
            ]}
          />
        </View>

        {supportsPhoto && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.label, { color: c.foreground }]}>
              Or snap a question
            </Text>
            {photo && (
              <View
                style={{
                  borderRadius: 14,
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: c.border,
                  position: "relative",
                }}
              >
                <Image
                  source={{ uri: photo.uri }}
                  style={{ width: "100%", height: 180 }}
                  resizeMode="cover"
                />
                <Pressable
                  onPress={() => setPhoto(null)}
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    backgroundColor: "rgba(0,0,0,0.55)",
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  haptic={false}
                >
                  <Feather name="x" size={16} color="#fff" />
                </Pressable>
              </View>
            )}
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() => pickImage("camera")}
                style={[
                  styles.photoBtn,
                  { backgroundColor: c.card, borderColor: c.border },
                ]}
              >
                <Feather name="camera" size={16} color={c.primary} />
                <Text style={[styles.photoText, { color: c.foreground }]}>
                  Camera
                </Text>
              </Pressable>
              <Pressable
                onPress={() => pickImage("library")}
                style={[
                  styles.photoBtn,
                  { backgroundColor: c.card, borderColor: c.border },
                ]}
              >
                <Feather name="image" size={16} color={c.accent} />
                <Text style={[styles.photoText, { color: c.foreground }]}>
                  Upload photo
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        <PrimaryButton
          label={meta.cta}
          onPress={run}
          loading={loading}
          disabled={!canRun}
          icon="zap"
        />

        <AIOutput
          loading={loading}
          error={error}
          text={output}
          emptyTitle="Ready to generate"
          emptyHint={meta.emptyHint}
        />

        {output && !loading && !error && (
          <View style={{ gap: 10 }}>
            <Pressable
              onPress={save}
              disabled={saved}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: saved ? c.success + "20" : c.card,
                  borderColor: saved ? c.success : c.border,
                },
              ]}
            >
              <Feather
                name={saved ? "check" : "bookmark"}
                size={16}
                color={saved ? c.success : c.foreground}
              />
              <Text
                style={[
                  styles.saveText,
                  { color: saved ? c.success : c.foreground },
                ]}
              >
                {saved ? "Saved to library" : "Save to library"}
              </Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                await logWeakTopic(input.trim(), subject ?? undefined);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                  () => {}
                );
              }}
              style={[
                styles.saveBtn,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Feather name="flag" size={16} color={c.warning} />
              <Text style={[styles.saveText, { color: c.foreground }]}>
                I struggle with this topic
              </Text>
            </Pressable>
          </View>
        )}
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  saveText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  photoBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
});
