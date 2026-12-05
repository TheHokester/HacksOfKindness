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
- **Badges** (`src/badges.ts`): 10 garden badges that are earned and never lost, with no streaks. They reward the hard things too (*Honest day* for checking in on a bad day, *Reached out*, *Ready for the doctor*), and are private to the device.
- **Done:** the plant gains a leaf. It flowers at 4 of 7 days, and Maya's demo check-in triggers it.
- **My record:** a 4-week mood calendar (dots mark heatwave or poor-air days; tap a day for its details and that day's conditions), the full list of check-ins, and *Prepare a summary* (edit, then review exactly what will be shared, then copy, download or print). Local conditions are left out of the summary unless the user turns them on.
- **Let someone know (opt-in):** after a check-in, or from the Today card, send a trusted person one of three preset statuses. The user sees the exact message first, and it's sent through the phone's own Messages app or share sheet. It never includes mood details, symptoms or notes.
- **Community (opt-in):** channels you join, browse or create, in the style of a Discord server.
  - Members use a pseudonym. Channels are either conversation or places, and posts can include text, videos or photos, place notes, or a shared check-in where the user picks which parts to include.
  - **Privacy steps before posting:** location data is removed, faces can be blurred (simulated), captions encouraged, and an expiry can be set. Place notes can be shared with a delay, and homes and street addresses are blocked.
  - **Moderation on the device** (`src/community/moderation.ts`): rules standing in for an on-device model. They hold posts that look like medical advice, warn about identifying details, block abuse, and show crisis support. A new member's first post is held, and the prototype simulates a moderator approving it.
  - All people, posts and places in it are fictional.
- **Privacy:** a diagram of how information moves, trusted people (up to 3, stored on the device), area choice (city level, not GPS), text size, dark or light appearance, and delete all data.

**SafeTrase integration (illustrative):** `src/data/feed.ts` stands in for the existing SafeTrase health-intelligence service. The privacy model: area alerts are downloaded to the phone for a city the user chose, and nothing the user logs is ever uploaded.

**Safety:** a fixed "call 000" notice appears if a note mentions urgent symptoms. The app never diagnoses or suggests treatment, and it isn't emergency support.
