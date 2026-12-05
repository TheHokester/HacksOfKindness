# HacksOfKindness
hackathon 5/12/26

## SafeTrase Wellbeing: check-in MVP

A 30-second daily wellbeing check-in for people with weakened immune systems, built as a feature of SafeTrase. It works on phone (bottom tab bar) and tablet or desktop (side navigation rail).

```bash
cd app
npm install
npm run dev        # open http://localhost:5173/?demo to load fictional persona "Maya"
```

**Screens**
- **Today:** tap a face to start the check-in straight from the home screen, or log a rough day in one tap (that goes straight back to the dashboard). Also shows your rhythm (a plant plus the week strip) and *Near you today*, the SafeTrase integration.
- **Check-in:** a full-screen, 2-step flow: mood, then optional symptoms, a note and voice typing. Each check-in saves a snapshot of that day's local conditions, on the device only.
- **Done:** the plant gains a leaf. It flowers at 4 of 7 days, and Maya's demo check-in triggers it.
- **My record:** a 4-week mood calendar (dots mark heatwave or poor-air days; tap a day for its details and that day's conditions), the full list of check-ins, and *Prepare a summary* (edit, then review exactly what will be shared, then copy, download or print). Local conditions are left out of the summary unless the user turns them on.
- **Let someone know (opt-in):** after a check-in, or from the Today card, send a trusted person one of three preset statuses. The user sees the exact message first, and it's sent through the phone's own Messages app or share sheet. It never includes mood details, symptoms or notes.
- **Privacy:** a diagram of how information moves, trusted people (up to 3, stored on the device), area choice (city level, not GPS), text size, dark or light appearance, and delete all data.

**SafeTrase integration (illustrative):** `src/data/feed.ts` stands in for the existing SafeTrase health-intelligence service. The privacy model: area alerts are downloaded to the phone for a city the user chose, and nothing the user logs is ever uploaded.

**Safety:** a fixed "call 000" notice appears if a note mentions urgent symptoms. The app never diagnoses or suggests treatment, and it isn't emergency support.
