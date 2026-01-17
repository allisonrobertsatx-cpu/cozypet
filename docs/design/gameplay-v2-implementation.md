# Gameplay v2 Implementation Plan

## 1. Proposed Data Models (TypeScript)

```typescript
// ============================================
// SCHEMA VERSION
// ============================================

/** Current schema version - increment on breaking changes */
export const SCHEMA_VERSION = 2;

// ============================================
// CARE CARD TYPES (Feature 1)
// ============================================

/** Care card category determines icon + vibe */
export type CareCardType =
  | 'sunbeam'    // Go outside / light
  | 'nest'       // Tidy something
  | 'story'      // Reflection prompt
  | 'sips'       // Hydration
  | 'walk'       // Movement
  | 'snuggle';   // Connection / rest

/** A single daily care card */
export interface CareCard {
  id: string;              // Unique ID (date-based: "2024-01-15")
  type: CareCardType;
  title: string;           // "Sunbeam Time"
  description: string;     // "Step outside for 2 minutes"
  prompt?: string;         // Optional reflection question
  dateKey: string;         // "2024-01-15" for easy lookup

  // Completion tracking (designed for future per-user sync)
  myCompletion: boolean;
  partnerCompletion: boolean;  // Placeholder toggle for now
  completedAt?: number;

  // Reward unlocked on completion
  rewardId?: string;       // Links to collectible
}

// ============================================
// COLLECTIBLE TYPES (Feature 3)
// ============================================

export type CollectibleRarity = 'common' | 'uncommon' | 'rare';
export type CollectibleType = 'pebble' | 'leaf' | 'sticker' | 'shell' | 'flower';

export interface Collectible {
  id: string;
  type: CollectibleType;
  name: string;            // "Smooth River Pebble"
  rarity: CollectibleRarity;
  earnedAt: number;
  earnedFrom: 'care_card' | 'coop_bonus' | 'streak_milestone';
  isNew: boolean;          // For "new item" badge
}

// ============================================
// CO-OP STATE (Feature 2)
// ============================================

export interface CoopState {
  // Today's co-op status
  todayBothCheckedIn: boolean;
  todayBothCompletedCard: boolean;

  // Lifetime stats
  totalCoopDays: number;
  lastCoopDate?: string;   // "2024-01-15"
}

// ============================================
// DRIFT STATE (Feature 4)
// ============================================

export type MochiMood = 'energetic' | 'content' | 'sleepy' | 'drowsy';

export interface DriftState {
  currentMood: MochiMood;
  daysSinceLastInteraction: number;
  lastInteractionDate?: string;  // "2024-01-15"
}

// ============================================
// MEMORY NUGGETS (Light personalization)
// ============================================

export interface DaySummary {
  dateKey: string;         // "2024-01-15"
  careCardCompleted: boolean;
  coopAchieved: boolean;
  moodEmoji?: MoodEmoji;
  collectibleEarned?: string;
}

// ============================================
// UPDATED APP STATE (v2)
// ============================================

export interface AppStateV2 {
  // Schema version for migrations
  _version: number;

  // Existing (unchanged)
  pet: PetState;
  tasks: Task[];
  myMoods: MoodEntry[];
  partnerMoods: MoodEntry[];
  streak: StreakState;

  // New v2 fields
  careCard: {
    current: CareCard | null;
    history: CareCard[];     // Last 7 days max
  };
  collectibles: Collectible[];
  coop: CoopState;
  drift: DriftState;
  recentDays: DaySummary[];  // Last 3 days for memory nuggets
}
```

---

## 2. AsyncStorage Schema + Versioned Migration

### Storage Keys
```typescript
const STORAGE_KEYS = {
  STATE: '@cozypet_state',
  VERSION: '@cozypet_version',  // Separate key for quick version check
};
```

### Migration Strategy

```typescript
// hooks/migrations.ts

interface MigrationFn {
  (oldState: any): any;
}

const migrations: Record<number, MigrationFn> = {
  // v1 → v2: Add care cards, collectibles, coop, drift
  2: (state) => ({
    ...state,
    _version: 2,
    careCard: {
      current: null,
      history: [],
    },
    collectibles: [],
    coop: {
      todayBothCheckedIn: false,
      todayBothCompletedCard: false,
      totalCoopDays: 0,
    },
    drift: {
      currentMood: 'content',
      daysSinceLastInteraction: 0,
    },
    recentDays: [],
  }),
};

export function migrateState(state: any): AppStateV2 {
  let currentVersion = state._version || 1;
  let migratedState = { ...state };

  while (currentVersion < SCHEMA_VERSION) {
    const nextVersion = currentVersion + 1;
    const migrationFn = migrations[nextVersion];

    if (migrationFn) {
      migratedState = migrationFn(migratedState);
      currentVersion = nextVersion;
    } else {
      break;
    }
  }

  return migratedState as AppStateV2;
}
```

### Default State (v2)

```typescript
function getDefaultStateV2(): AppStateV2 {
  return {
    _version: SCHEMA_VERSION,
    pet: {
      name: 'Mochi',
      happiness: 50,
      startDate: Date.now(),
    },
    tasks: getStarterTasks(),
    myMoods: [],
    partnerMoods: [],
    streak: { current: 0, lastCheckIn: 0, longest: 0 },
    careCard: { current: null, history: [] },
    collectibles: [],
    coop: {
      todayBothCheckedIn: false,
      todayBothCompletedCard: false,
      totalCoopDays: 0,
    },
    drift: {
      currentMood: 'content',
      daysSinceLastInteraction: 0,
    },
    recentDays: [],
  };
}
```

---

## 3. UI Changes (Minimal)

### Home Screen Changes

```
┌────────────────────────────────┐
│  [Love Banner]                 │
│  Good evening, friend! 🌙      │
│  Day 12 with Mochi             │
│  🔥 5 day streak               │
├────────────────────────────────┤
│                                │
│  ╔══════════════════════════╗  │  ← NEW: Daily Care Card
│  ║  🌿 Sunbeam Time         ║  │
│  ║  Step outside for 2 min  ║  │
│  ║                          ║  │
│  ║  [  Mark Done  ]         ║  │
│  ║  Partner: ✓ Done         ║  │  ← Co-op indicator
│  ╚══════════════════════════╝  │
│                                │
│    🌿  [Cushion]  🌿           │
│        [Mochi]                 │
│        "Ahh, sunshine!"        │  ← Mochi reacts to card
│                                │
│  [Partner Card] [Mood Buttons] │
└────────────────────────────────┘
```

### Us Screen Changes

```
┌────────────────────────────────┐
│  💕 Us                         │
├────────────────────────────────┤
│  Today's Harmony: ✨ Co-op!    │  ← NEW: Co-op status
│  Both completed today's care   │
├────────────────────────────────┤
│  🎒 Collection (12 items)      │  ← NEW: Collectibles summary
│  [🪨] [🍃] [⭐] [🐚] ...       │
├────────────────────────────────┤
│  Recent Activity               │
│  • You: 😊 Happy               │
│  • Partner: 🙂 Good            │
│  • Completed "Sunbeam Time"    │
└────────────────────────────────┘
```

---

## 4. Step-by-Step PR Plan

### PR 1: Storage Versioning + Migration Foundation
**Files:** `types/index.ts`, `hooks/migrations.ts`, `hooks/usePetState.ts`

**Changes:**
- Add `_version` field to state
- Create `migrations.ts` with migration runner
- Update `usePetState` load logic to run migrations
- Add v1→v2 migration (adds empty v2 fields)

**Acceptance Criteria:**
- [ ] Existing users' data loads without error
- [ ] New users get v2 default state
- [ ] `_version` field persists correctly
- [ ] Console logs migration path (dev only)

---

### PR 2: Daily Care Card - Data + Generation
**Files:** `types/index.ts`, `constants/CareCards.ts`, `hooks/usePetState.ts`

**Changes:**
- Add `CareCard` type definitions
- Create care card pool (6+ cards with copy)
- Add `generateDailyCareCard()` function (deterministic by date)
- Add `completeCareCard()` function
- Store current + history in state

**Acceptance Criteria:**
- [ ] Same card shows all day (deterministic)
- [ ] New card appears next calendar day
- [ ] Completion persists and shows in history
- [ ] +5 happiness on completion

---

### PR 3: Daily Care Card - UI
**Files:** `app/(tabs)/index.tsx`, `components/CareCard.tsx`

**Changes:**
- Create `CareCard` component (styled card)
- Add to Home screen below streak
- "Mark Done" button triggers completion
- Show completion state

**Acceptance Criteria:**
- [ ] Card displays today's care task
- [ ] Button marks it done (visual feedback)
- [ ] Completed state persists on reload
- [ ] Mochi shows related message

---

### PR 4: Co-op Confirmations
**Files:** `types/index.ts`, `hooks/usePetState.ts`, `components/CareCard.tsx`

**Changes:**
- Add `CoopState` to types
- Add "Partner Done" toggle (placeholder for testing)
- Track `todayBothCheckedIn` and `todayBothCompletedCard`
- Show co-op status on card
- Trigger bonus when both complete

**Acceptance Criteria:**
- [ ] Partner toggle visible on care card
- [ ] Co-op bonus triggers when both "done"
- [ ] `totalCoopDays` increments
- [ ] Special message for co-op achievement

---

### PR 5: Collectibles System
**Files:** `types/index.ts`, `constants/Collectibles.ts`, `hooks/usePetState.ts`

**Changes:**
- Add `Collectible` types
- Create collectible pool (10+ items)
- Award collectible on care card completion
- Award rare collectible on co-op bonus
- Store in `collectibles` array

**Acceptance Criteria:**
- [ ] Collectible awarded on completion
- [ ] Rarity weighted (common > uncommon > rare)
- [ ] Co-op gives guaranteed uncommon+
- [ ] `isNew` flag set correctly

---

### PR 6: Collectibles UI
**Files:** `app/(tabs)/us.tsx`, `components/CollectionGrid.tsx`

**Changes:**
- Create simple collectibles grid component
- Add to Us screen
- Show "new" badge on recent items
- Display total count

**Acceptance Criteria:**
- [ ] Grid shows all earned collectibles
- [ ] New items highlighted
- [ ] Empty state shows encouragement
- [ ] Tapping item shows name (optional)

---

### PR 7: Gentle Drift + Mochi Mood
**Files:** `types/index.ts`, `hooks/usePetState.ts`, `app/(tabs)/index.tsx`

**Changes:**
- Add `DriftState` types
- Calculate `daysSinceLastInteraction` on app open
- Set `currentMood` based on drift
- Update Mochi's message/vibe based on mood
- Quick recovery on re-engagement

**Acceptance Criteria:**
- [ ] 0 days: energetic
- [ ] 1 day: content
- [ ] 2 days: sleepy
- [ ] 3+ days: drowsy
- [ ] Returning resets to content immediately
- [ ] Copy is welcoming, not guilt-inducing

---

### PR 8: Memory Nuggets + Polish
**Files:** `types/index.ts`, `hooks/usePetState.ts`, `constants/MochiDialogue.ts`

**Changes:**
- Store last 3 days in `recentDays`
- Mochi references yesterday ("I liked seeing you both")
- Add dialogue pool for different contexts
- Clean up any rough edges

**Acceptance Criteria:**
- [ ] Mochi comments vary by recent history
- [ ] Max 3 days stored (auto-prune)
- [ ] Dialogue feels personal but not creepy

---

## 5. Example Cozy Copy Strings (No Guilt)

### Care Card Titles & Descriptions

```typescript
export const CARE_CARDS: CareCardTemplate[] = [
  {
    type: 'sunbeam',
    title: 'Sunbeam Time',
    description: 'Step outside for a moment, or find a sunny spot by a window.',
    prompt: null,
  },
  {
    type: 'nest',
    title: 'Cozy Nest',
    description: 'Tidy one tiny thing—a pillow, a cup, anything small.',
    prompt: null,
  },
  {
    type: 'story',
    title: 'Shell Story',
    description: 'Share a tiny thought with Mochi.',
    prompt: 'What's one small win from today?',
  },
  {
    type: 'sips',
    title: 'Sips of Water',
    description: 'Take a few sips of water. Mochi will wait.',
    prompt: null,
  },
  {
    type: 'walk',
    title: 'Tiny Wander',
    description: 'A short walk, even just around the room.',
    prompt: null,
  },
  {
    type: 'snuggle',
    title: 'Cozy Pause',
    description: 'Take three slow breaths. That's it.',
    prompt: null,
  },
];
```

### Mochi Dialogue (Context-Aware)

```typescript
export const MOCHI_DIALOGUE = {
  // On opening app (by mood)
  greeting: {
    energetic: [
      "You're here! Let's have a cozy day.",
      "Hi hi! I saved you a warm spot.",
      "Perfect timing—I was just thinking of you.",
    ],
    content: [
      "Hey there. Take your time.",
      "Nice to see you.",
      "Pull up a cushion.",
    ],
    sleepy: [
      "*yawn* Oh, hi... I was napping.",
      "Mmm... cozy to see you.",
      "I'm a little sleepy, but glad you're here.",
    ],
    drowsy: [
      "*blink blink* ...oh! You're back!",
      "I missed you. Glad you're here.",
      "It's been quiet... but now it's cozy again.",
    ],
  },

  // On care card completion
  careComplete: [
    "That felt good, didn't it?",
    "Nicely done. You're a natural.",
    "Mochi approves. 🐢",
    "One small thing, one big warmth.",
  ],

  // On co-op achievement
  coopBonus: [
    "Both of you! That's extra cozy.",
    "Together is better. Here's something special.",
    "Teamwork makes the shell work. ✨",
  ],

  // On collectible earned
  collectibleFound: [
    "Oh! I found something for you.",
    "Look what turned up!",
    "This reminded me of you two.",
  ],

  // Memory nuggets (yesterday references)
  memory: {
    bothYesterday: [
      "Yesterday felt warm—you both showed up.",
      "I liked having you both here yesterday.",
    ],
    careYesterday: [
      "That thing you did yesterday? Still cozy.",
      "Yesterday's kindness lingers.",
    ],
    missedYesterday: [
      "I had a quiet day yesterday. Today feels better.",
      "Glad to see you—yesterday was sleepy.",
    ],
  },

  // Welcoming back (no guilt)
  welcomeBack: {
    oneDay: "Back already? Nice.",
    twoDays: "Hey! I kept your spot warm.",
    threePlus: "It's been a bit—but you're here now, and that's what matters.",
  },
};
```

### Collectible Names

```typescript
export const COLLECTIBLE_NAMES: Record<CollectibleType, string[]> = {
  pebble: [
    'Smooth River Pebble',
    'Speckled Garden Stone',
    'Warm Sunbaked Rock',
  ],
  leaf: [
    'Golden Autumn Leaf',
    'Tiny Clover',
    'Pressed Fern Frond',
  ],
  sticker: [
    'Sparkle Star Sticker',
    'Tiny Heart Sticker',
    'Cozy Cloud Sticker',
  ],
  shell: [
    'Pearlescent Shell',
    'Spiral Snail Shell',
    'Tiny Turtle Shell Fragment',
  ],
  flower: [
    'Dried Lavender Sprig',
    'Pressed Daisy',
    'Miniature Rose Petal',
  ],
};
```

---

## Summary

| PR | Feature | Key Deliverable |
|----|---------|-----------------|
| 1 | Versioning | Migration system + v2 schema |
| 2 | Care Card Data | Generation + completion logic |
| 3 | Care Card UI | Card component on Home |
| 4 | Co-op | Partner toggle + bonus |
| 5 | Collectibles Data | Award system + storage |
| 6 | Collectibles UI | Grid on Us screen |
| 7 | Drift | Mochi mood + welcoming copy |
| 8 | Memory | Yesterday references + polish |

Each PR is small, testable, and shippable independently.
