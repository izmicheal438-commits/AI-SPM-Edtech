import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  REWARDS,
  availableXP,
  claimReward,
  getRewardState,
} from "@/lib/rewards";

export default function RewardsScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [available, setAvailable] = useState(0);
  const [claimed, setClaimed] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = useCallback(() => {
    Promise.all([availableXP(), getRewardState()]).then(([xp, st]) => {
      setAvailable(xp);
      setClaimed(st.claimed);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const onClaim = async (id: string) => {
    setBusy(id);
    const res = await claimReward(id);
    setBusy(null);
    if (res.ok) {
      refresh();
      if (Platform.OS !== "web") {
        Alert.alert("Unlocked!", "Reward claimed successfully.");
      }
    } else if (res.reason === "not_enough") {
      if (Platform.OS !== "web") {
        Alert.alert("Not enough XP", "Keep studying to earn more.");
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title="Rewards Shop"
        subtitle="Spend XP to unlock perks"
        showBack
      />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 32,
          gap: 14,
        }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[c.primary, c.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balance}
        >
          <Feather name="zap" size={22} color="#fff" />
          <View style={{ flex: 1 }}>
            <Text style={styles.balanceLabel}>Available XP</Text>
            <Text style={styles.balanceValue}>{available} XP</Text>
          </View>
          <Text style={styles.balanceHint}>
            {claimed.length}/{REWARDS.length} unlocked
          </Text>
        </LinearGradient>

        {REWARDS.map((r) => {
          const got = claimed.includes(r.id);
          const can = available >= r.cost && !got;
          return (
            <View
              key={r.id}
              style={[
                styles.card,
                {
                  backgroundColor: c.card,
                  borderColor: got ? c.success : r.premium ? c.accent : c.border,
                },
              ]}
            >
              <View
                style={[
                  styles.icon,
                  {
                    backgroundColor: got
                      ? c.success + "22"
                      : c.primary + "18",
                  },
                ]}
              >
                <Feather
                  name={got ? "check" : r.icon}
                  size={20}
                  color={got ? c.success : c.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.title, { color: c.foreground }]}
                    numberOfLines={1}
                  >
                    {r.title}
                  </Text>
                  {r.premium && (
                    <View
                      style={[
                        styles.premiumChip,
                        { backgroundColor: c.accent + "22" },
                      ]}
                    >
                      <Text style={[styles.premiumChipText, { color: c.accent }]}>
                        Premium
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[styles.desc, { color: c.mutedForeground }]}
                  numberOfLines={2}
                >
                  {r.desc}
                </Text>
              </View>
              <Pressable
                onPress={() => onClaim(r.id)}
                disabled={!can || busy === r.id}
                style={[
                  styles.claim,
                  {
                    backgroundColor: got
                      ? c.success + "22"
                      : can
                      ? c.primary
                      : c.muted,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.claimText,
                    {
                      color: got
                        ? c.success
                        : can
                        ? "#fff"
                        : c.mutedForeground,
                    },
                  ]}
                >
                  {got ? "Owned" : `${r.cost} XP`}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <Text style={[styles.footnote, { color: c.mutedForeground }]}>
          XP spent in the shop doesn't reduce your level — your level still
          counts your lifetime XP.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  balance: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 18,
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.4,
  },
  balanceValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 22 },
  balanceHint: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { fontFamily: "Inter_700Bold", fontSize: 14, flexShrink: 1 },
  premiumChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  premiumChipText: { fontFamily: "Inter_700Bold", fontSize: 10 },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 16,
  },
  claim: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    minWidth: 78,
    alignItems: "center",
  },
  claimText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  footnote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 16,
  },
});
