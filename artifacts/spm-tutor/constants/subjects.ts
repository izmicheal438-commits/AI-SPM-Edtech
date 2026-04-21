import type { ComponentProps } from "react";
import { Feather } from "@expo/vector-icons";

export type Subject = {
  id: string;
  name: string;
  icon: ComponentProps<typeof Feather>["name"];
  color: string;
};

export const SUBJECTS: Subject[] = [
  { id: "bm", name: "Bahasa Melayu", icon: "book-open", color: "#EF4444" },
  { id: "english", name: "English", icon: "globe", color: "#3B82F6" },
  { id: "math", name: "Mathematics", icon: "hash", color: "#8B5CF6" },
  { id: "addmath", name: "Add Math", icon: "trending-up", color: "#A855F7" },
  { id: "physics", name: "Physics", icon: "zap", color: "#F59E0B" },
  { id: "chemistry", name: "Chemistry", icon: "droplet", color: "#10B981" },
  { id: "biology", name: "Biology", icon: "activity", color: "#22C55E" },
  { id: "history", name: "Sejarah", icon: "clock", color: "#D97706" },
  { id: "geography", name: "Geography", icon: "map", color: "#06B6D4" },
  { id: "moral", name: "Pendidikan Moral", icon: "heart", color: "#EC4899" },
];
