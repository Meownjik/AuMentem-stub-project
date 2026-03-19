/**
 * mobile/screens/QuestDetailScreen.tsx
 * --------------------------------------
 * Detail screen.  Demonstrates:
 *   - Receiving a typed navigation param (questId)
 *   - Fetching a single row from local SQLite by id
 *   - Rendering a clean detail view with no network dependency
 */

import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { getQuestById, Quest } from "../db/database";
import { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "QuestDetail">;

const STATUS_LABELS: Record<Quest["status"], string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

const STATUS_COLORS: Record<Quest["status"], string> = {
  not_started: "#94a3b8",
  in_progress: "#f59e0b",
  completed: "#22c55e",
};

export default function QuestDetailScreen({ route, navigation }: Props) {
  const { questId } = route.params;
  const [quest, setQuest] = useState<Quest | null>(null);

  useEffect(() => {
    // Single-row lookup from local SQLite — synchronous and instant.
    const found = getQuestById(questId);
    setQuest(found);

    // Set the header title dynamically once we have the quest.
    if (found) {
      navigation.setOptions({ title: found.title });
    }
  }, [questId, navigation]);

  if (!quest) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{quest.title}</Text>

        {/* Status chip */}
        <View
          style={[
            styles.statusChip,
            { backgroundColor: STATUS_COLORS[quest.status] },
          ]}
        >
          <Text style={styles.statusText}>{STATUS_LABELS[quest.status]}</Text>
        </View>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>{quest.description}</Text>

        <Text style={styles.sectionLabel}>Quest ID</Text>
        <Text style={styles.meta}>#{quest.id} — stored in local SQLite</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  statusChip: {
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 20,
  },
  statusText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
    marginTop: 16,
  },
  description: {
    fontSize: 16,
    color: "#334155",
    lineHeight: 24,
  },
  meta: {
    fontSize: 14,
    color: "#64748b",
    fontStyle: "italic",
  },
});
