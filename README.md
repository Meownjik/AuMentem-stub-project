# Mental Wellbeing Quests — Stack Demo

This is a **minimal demo** (not a production starter) that shows how a small offline-first mobile app
and a Python backend fit together. A student can read every file in ~30 minutes and understand the
whole picture.

---

## Why this stack?

| Layer | Technology | Why |
|---|---|---|
| Mobile | React Native + Expo + TypeScript | One codebase for iOS & Android; Expo removes native build complexity |
| Local storage | expo-sqlite (SQLite) | Built into every mobile device; works fully offline |
| Backend | Python + FastAPI | Minimal boilerplate, auto-generated docs at `/docs`, async-ready |

The key design principle is **offline-first**: the app reads and writes to a local SQLite database
on the device. The backend is only contacted when the user explicitly taps "Sync demo data".

---

## How React Native + Expo works here

- Expo's **managed workflow** means no Xcode / Android Studio setup is needed for development.
- `App.tsx` is the single entry point. It sets up a `NavigationContainer` with a native stack.
- Two screens (`QuestListScreen`, `QuestDetailScreen`) are plain React components that receive
  navigation props automatically from React Navigation.
- State is kept local to each screen with `useState` / `useEffect` — no global store needed at
  this scale.

```
App.tsx
  └── NavigationContainer
        └── NativeStack.Navigator
              ├── QuestListScreen   (home)
              └── QuestDetailScreen (pushed on quest tap)
```

---

## How SQLite enables offline-first behavior

`mobile/db/database.ts` opens (or creates) `quests.db` on the device using `expo-sqlite`.

On first launch it:
1. Creates the `quests` table if it does not exist.
2. Checks whether the table is empty.
3. If empty, seeds 4 demo quests directly into SQLite — **no network call required**.

From that point on every read (`getQuests`, `getQuestById`) hits local SQLite, so the app works
with no internet connection at all.

---

## How FastAPI fits into the picture

`backend/main.py` exposes two endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Quick liveness check |
| POST | `/sync` | Accepts a JSON list of quests; returns a success response |

The mobile app's `syncService.ts` POSTs the full quest list from SQLite to `/sync`. In a real app
this would be the place to merge device data with a server database. Here it simply echoes back a
count so the student can see the data flowing from device → server in the FastAPI terminal logs.

---

## How to run locally

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API is now available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

### 2. Mobile

```bash
cd mobile
npm install
npx expo start
```

- Press `a` to open in an Android emulator, `i` for iOS simulator, or scan the QR code with the
  **Expo Go** app on a physical device.

> **Tip — sync from a physical device:** open `mobile/services/syncService.ts` and replace
> `localhost` in the `BACKEND_URL` constant with your computer's local IP address
> (e.g. `192.168.1.42`). The emulator can use `localhost` directly.

---

## Project structure

```
project_stub/
├── README.md
├── mobile/
│   ├── App.tsx                      # Entry point; navigation stack
│   ├── app.json                     # Expo config
│   ├── package.json
│   ├── tsconfig.json
│   ├── db/
│   │   └── database.ts              # SQLite init, seed, queries
│   ├── screens/
│   │   ├── QuestListScreen.tsx      # Shows all quests; Sync button
│   │   └── QuestDetailScreen.tsx   # Shows one quest's details
│   └── services/
│       └── syncService.ts           # HTTP call to backend /sync
└── backend/
    ├── requirements.txt
    └── main.py                      # FastAPI app
```
