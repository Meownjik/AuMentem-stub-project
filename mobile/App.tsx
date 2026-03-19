/**
 * mobile/App.tsx
 * ---------------
 * Application entry point.  Demonstrates:
 *   - expo-sqlite database initialization before the UI renders
 *   - React Navigation native stack setup with TypeScript-typed params
 *   - How two screens slot together into a navigation hierarchy
 */

import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import { initDatabase } from "./db/database";
import QuestListScreen from "./screens/QuestListScreen";
import QuestDetailScreen from "./screens/QuestDetailScreen";

// ── Navigation types ────────────────────────────────────────────────────────────
// Defining the param list here gives full TypeScript autocomplete when calling
// navigation.navigate() or reading route.params in any screen.

export type RootStackParamList = {
  QuestList: undefined;          // no params needed
  QuestDetail: { questId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// ── App component ───────────────────────────────────────────────────────────────

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    // Initialize (and seed) the SQLite database before showing any UI.
    // This is synchronous in expo-sqlite v15, but we wrap it in an effect
    // so the loading indicator renders first.
    initDatabase();
    setDbReady(true);
  }, []);

  // Show a spinner while the database is being prepared.
  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      {/*
        NativeStack uses native platform navigation components under the hood.
        Each 'Screen' maps a route name to a React component.
      */}
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: "#6366f1" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Stack.Screen
          name="QuestList"
          component={QuestListScreen}
          options={{ title: "My Quests" }}
        />
        <Stack.Screen
          name="QuestDetail"
          component={QuestDetailScreen}
          options={{ title: "Quest Details" }} // overridden dynamically in the screen
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
});
