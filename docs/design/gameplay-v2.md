# Gameplay v2 - Make “Shared Pet Care” Feel Alive

## Goal
Evolve CozyPet from a task list + pet into a delightful couples game by adding:
- Mochi has needs (daily quest)
- Interdependence (co-op actions)
- Surprise + collecting
- Gentle drift (no punishment)

Constraints:
- Local storage only (AsyncStorage)
- No real sync yet, but design data so sync can be added later

---

## v2 Core Loop (Player Facing)
1) Open app → See Mochi + Today’s Care Card
2) Each partner checks in mood (quick)
3) Complete Today’s Care Card (a specific “need”)
4) If both partners engage today → trigger a special co-op reward
5) Mochi finds a collectible → decorate / unlock small cozy visuals
6) Us screen shows a cute recap + any notes

Return reasons (no guilt):
- Daily Care Card changes every day
- Surprise collectible
- Co-op reward when both participate

---

## Feature 1: Daily Care Card (Quest-style Need)
Each day Mochi generates 1 care request:
Examples:
- “Sunbeam Time” (open a window / step outside 2 minutes)
- “Cozy Nest” (tidy one tiny thing)
- “Shell Story” (answer a prompt: “What’s one small win today?”)
- “Sips of Water” (drink water)
- “Tiny Walk” (5 min movement)

Completion Reward (visible):
- New decor item appears (plant, pillow accent, tiny sticker)
OR
- Short new Mochi animation
OR
- Unique line of dialogue

Rules:
- One main care card per day
- Optional “bonus” if both partners complete/confirm
- Must work fully offline

---

## Feature 2: Two-key (Co-op) Actions
Some actions require both partners to trigger the best outcome:
- Both check in today → “Double-pet” animation unlock
- Care Card marked done by both → “Cozy Harmony” reward

No sync yet:
- Implement “Partner Confirmation” as a local placeholder toggle (for testing)
- Store the data as if it could be per-user later (structure for eventual sync)

---

## Feature 3: Surprise Collectibles
When a care card is completed (or co-op triggers), Mochi finds an item:
- Pebble / Leaf / Sticker variants
- Rarity tiers (common/uncommon/rare) are optional, but keep it simple

Uses:
- Spend items to unlock decor OR
- Items automatically place as decor after milestones

---

## Feature 4: Gentle Care Drift (Not Punitive Decay)
If users miss a day:
- Mochi becomes sleepier/quieter (cosmetic + copy only)
- Rewards temporarily smaller until re-engaged
- Copy is welcoming (“Glad you’re back”) not scolding

---

## Mochi “Memory Nuggets” (Light personalization)
Mochi can reference yesterday in simple ways:
- “Yesterday felt calm—today can be gentle too.”
- “I liked seeing both of you here.”

Limitations:
- Keep it lightweight: store last 1–3 days of summary only
- Do not build complex journaling yet

---

## Acceptance Criteria (High-level)
Daily Care:
- New care card appears each day
- Completion updates state + unlocks a reward

Co-op:
- A co-op condition can be met (both confirmed)
- Triggers a distinct reward + feed entry

Collectibles:
- Item generated on completion
- Inventory visible (simple list) or at least stored and used for decor unlocks

Drift:
- Missing days changes Mochi vibe/copy but does not punish harshly
- Re-engagement restores normal state quickly
