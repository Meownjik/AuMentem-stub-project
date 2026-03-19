/**
 * mobile/screens/QuestListScreen.tsx
 * ------------------------------------
 * Home screen.  Demonstrates:
 *   - Reading data from local SQLite (no network required)
 *   - Navigating to a detail screen with a typed param
 *   - Triggering a backend sync from the UI
 */

import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";

import { getQuests, Quest } from "../db/database";
import { syncQuests } from "../services/syncService";
import { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "QuestList">;

// Status badge color map — purely cosmetic.
const STATUS_COLORS: Record<Quest["status"], string> = {
  not_started: "#94a3b8",
  in_progress: "#f59e0b",
  completed: "#22c55e",
};

export default function QuestListScreen({ navigation }: Props) {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [syncing, setSyncing] = useState(false);

  // useFocusEffect re-runs whenever the screen comes into focus.
  // This ensures the list updates if you return from the detail screen.
  useFocusEffect(
    useCallback(() => {
      // All reads go to local SQLite — works offline.
      setQuests(getQuests());
    }, [])
  );

  async function handleSync() {
    setSyncing(true);
    try {
      const result = await syncQuests(quests);
      Alert.alert(
        "Sync complete",
        `${result.synced} quest(s) sent to the backend.`
      );
    } catch (err) {
      Alert.alert(
        "Sync failed",
        "Could not reach the backend. Is it running?\n\n" + String(err)
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={quests}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No quests found.</Text>
        }
        renderItem={({ item }) => (
          // Tapping a row navigates to QuestDetailScreen and passes the quest id.
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate("QuestDetail", { questId: item.id })
            }
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: STATUS_COLORS[item.status] },
              ]}
            >
              <Text style={styles.badgeText}>
                {item.status.replace("_", " ")}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Sync button — triggers the HTTP call to the FastAPI backend. */}
      <TouchableOpacity
        style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
        onPress={handleSync}
        disabled={syncing}
      >
        {syncing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.syncButtonText}>Sync demo data</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  empty: {
    textAlign: "center",
    color: "#94a3b8",
    marginTop: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    flex: 1,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  syncButton: {
    margin: 16,
    backgroundColor: "#6366f1",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
