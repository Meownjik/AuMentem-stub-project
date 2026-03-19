/**
 * mobile/db/database.ts
 * ---------------------
 * Demonstrates expo-sqlite for offline-first storage.
 *
 * The database lives on the device — no network is required for any of these
 * operations.  The app can read and write quests even in airplane mode.
 */

import * as SQLite from "expo-sqlite";

// expo-sqlite opens (or creates) a file in the app's private storage directory.
const db = SQLite.openDatabaseSync("quests.db");

// ── Types ──────────────────────────────────────────────────────────────────────

export type QuestStatus = "not_started" | "in_progress" | "completed";

export interface Quest {
  id: number;
  title: string;
  description: string;
  status: QuestStatus;
}

// ── Seed data ──────────────────────────────────────────────────────────────────

const SEED_QUESTS: Omit<Quest, "id">[] = [
  {
    title: "Morning Mindfulness",
    description: "Spend 5 minutes focusing on your breath before checking your phone.",
    status: "not_started",
  },
  {
    title: "Gratitude Journal",
    description: "Write down three things you are grateful for today.",
    status: "in_progress",
  },
  {
    title: "Digital Detox Hour",
    description: "Put all screens away for one hour and do something analog.",
    status: "not_started",
  },
  {
    title: "Kind Act Challenge",
    description: "Do one small unexpected kind thing for someone around you.",
    status: "completed",
  },
];

// ── Initialization ─────────────────────────────────────────────────────────────

/**
 * initDatabase
 * Creates the `quests` table if it does not exist, then seeds demo data on the
 * very first launch (when the table is empty).
 *
 * Call this once at app startup (see App.tsx).
 */
export function initDatabase(): void {
  // execSync runs DDL synchronously — fine for startup.
  db.execSync(`
    CREATE TABLE IF NOT EXISTS quests (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      description TEXT    NOT NULL,
      status      TEXT    NOT NULL DEFAULT 'not_started'
    );
  `);

  // Check if the table already has rows so we don't re-seed on every launch.
  const row = db.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM quests;"
  );

  if (row && row.count === 0) {
    // Seed demo quests using a prepared statement.
    const insert = db.prepareSync(
      "INSERT INTO quests (title, description, status) VALUES (?, ?, ?);"
    );
    for (const q of SEED_QUESTS) {
      insert.executeSync([q.title, q.description, q.status]);
    }
    insert.finalizeSync();
    console.log("[db] Seeded", SEED_QUESTS.length, "demo quests.");
  }
}

// ── Queries ────────────────────────────────────────────────────────────────────

/** Returns all quests from the local database (no network call). */
export function getQuests(): Quest[] {
  return db.getAllSync<Quest>("SELECT * FROM quests ORDER BY id;");
}

/** Returns a single quest by id, or null if not found. */
export function getQuestById(id: number): Quest | null {
  return (
    db.getFirstSync<Quest>("SELECT * FROM quests WHERE id = ?;", [id]) ?? null
  );
}
