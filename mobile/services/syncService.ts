/**
 * mobile/services/syncService.ts
 * --------------------------------
 * Demonstrates the offline-first sync pattern:
 *   1. The app works entirely offline using local SQLite.
 *   2. When the user chooses to sync, this service sends the local data to the
 *      backend over HTTP — a one-way "push" for demo purposes.
 *
 * In a real app you would also pull server changes and resolve conflicts here.
 */

import { Quest } from "../db/database";

/**
 * Backend URL.
 *
 * • Android emulator: use 10.0.2.2 to reach the host machine's localhost.
 * • iOS simulator / physical device on the same Wi-Fi: use your machine's
 *   local IP, e.g. http://192.168.1.42:8000
 */
const BACKEND_URL = "http://10.0.2.2:8000";

export interface SyncResult {
  synced: number;
  status: string;
}

/**
 * Sends the given quests to the backend /sync endpoint.
 * Returns the server's response (how many records it accepted).
 */
export async function syncQuests(quests: Quest[]): Promise<SyncResult> {
  const response = await fetch(`${BACKEND_URL}/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // The payload shape must match the FastAPI SyncRequest Pydantic model.
    body: JSON.stringify({ quests }),
  });

  if (!response.ok) {
    throw new Error(`Sync failed: HTTP ${response.status}`);
  }

  return response.json() as Promise<SyncResult>;
}
