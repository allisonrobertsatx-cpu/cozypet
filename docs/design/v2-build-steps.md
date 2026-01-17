# Gameplay v2 - Beginner-Friendly Build Steps

Each step is small, testable, and won't break the app.

---

## PR-Sized Build Order

| Step | Feature | What You Can Test |
|------|---------|-------------------|
| 1 | Schema version + migration setup | App loads without errors, existing data preserved |
| 2 | Care Card data + pool | Console shows today's card (no UI yet) |
| 3 | Care Card UI on Home | See card, tap "Done", happiness increases |
| 4 | Partner toggle (co-op placeholder) | Toggle "partner done", see co-op message |
| 5 | Collectibles data | Earn item on card completion (console log) |
| 6 | Collectibles UI on Us screen | See your collection grid |
| 7 | Gentle drift (Mochi mood) | Mochi's message changes if you miss days |
| 8 | Memory nuggets | Mochi references yesterday |

---

## Step 1: Schema Version + Migration Setup

**Goal:** Add a version number to saved data so we can safely add new fields later.

### Why This Matters
Right now, if we add new fields to the app state, users with old saved data might crash. A version number lets us "upgrade" their data automatically.

---

### Data Model Additions (Step 1)

Add to `types/index.ts`:

```typescript
// ============================================
// SCHEMA VERSION
// ============================================

/**
 * Current schema version - bump this when adding new fields
 * v1 = original (no version field)
 * v2 = adds careCard, collectibles, coop, drift
 */
export const SCHEMA_VERSION = 2;

// ============================================
// CARE CARD TYPES (for Step 2, but define now)
// ============================================

/** The different types of daily care activities */
export type CareCardType =
  | 'sunbeam'   // Get some light/outdoors
  | 'nest'      // Tidy something small
  | 'story'     // Reflection prompt
  | 'sips'      // Drink water
  | 'walk'      // Movement
  | 'snuggle';  // Rest/breathe

/** A single daily care card */
export interface CareCard {
  id: string;           // Format: "2024-01-15"
  type: CareCardType;
  title: string;        // "Sunbeam Time"
  description: string;  // "Step outside for 2 minutes"
  prompt?: string;      // Optional question to answer

  // Completion tracking
  myDone: boolean;
  partnerDone: boolean;
  completedAt?: number;
}

// ============================================
// COLLECTIBLE TYPES (for Step 5, but define now)
// ============================================

export type CollectibleType = 'pebble' | 'leaf' | 'sticker' | 'shell' | 'flower';

export interface Collectible {
  id: string;
  type: CollectibleType;
  name: string;
  earnedAt: number;
  isNew: boolean;
}

// ============================================
// V2 APP STATE
// ============================================

/** Updated app state with version + new v2 fields */
export interface AppState {
  // VERSION - new!
  _version: number;

  // Existing fields (unchanged)
  pet: PetState;
  tasks: Task[];
  myMoods: MoodEntry[];
  partnerMoods: MoodEntry[];
  streak: StreakState;

  // New v2 fields (all optional for migration safety)
  careCard?: {
    current: CareCard | null;
    history: CareCard[];  // Last 7 days
  };
  collectibles?: Collectible[];
  lastActiveDate?: string;  // "2024-01-15" for drift tracking
}
```

---

### AsyncStorage Key (No Change)

We keep the same key: `@cozypet_state`

The version field is stored INSIDE the state object.

---

### Code Changes for Step 1

#### File 1: `types/index.ts`

**Add these lines** at the top (after the imports comment):

```typescript
// ============================================
// SCHEMA VERSION
// ============================================

/** Current schema version - bump when adding new fields */
export const SCHEMA_VERSION = 2;
```

**Add these lines** before the AppState interface:

```typescript
// ============================================
// CARE CARD TYPES
// ============================================

export type CareCardType =
  | 'sunbeam' | 'nest' | 'story' | 'sips' | 'walk' | 'snuggle';

export interface CareCard {
  id: string;
  type: CareCardType;
  title: string;
  description: string;
  prompt?: string;
  myDone: boolean;
  partnerDone: boolean;
  completedAt?: number;
}

// ============================================
// COLLECTIBLE TYPES
// ============================================

export type CollectibleType = 'pebble' | 'leaf' | 'sticker' | 'shell' | 'flower';

export interface Collectible {
  id: string;
  type: CollectibleType;
  name: string;
  earnedAt: number;
  isNew: boolean;
}
```

**Update the AppState interface** to add new fields:

```typescript
export interface AppState {
  // Schema version for migrations
  _version: number;

  // Existing (unchanged)
  pet: PetState;
  tasks: Task[];
  myMoods: MoodEntry[];
  partnerMoods: MoodEntry[];
  streak: StreakState;

  // New v2 fields
  careCard?: {
    current: CareCard | null;
    history: CareCard[];
  };
  collectibles?: Collectible[];
  lastActiveDate?: string;
}
```

---

#### File 2: `hooks/usePetState.ts`

**Update the import** to include SCHEMA_VERSION:

```typescript
import {
  AppState,
  MoodEmoji,
  Task,
  TaskCategory,
  MOOD_LABELS,
  StreakState,
  SCHEMA_VERSION  // Add this
} from '../types';
```

**Update getDefaultState()** to include version:

```typescript
function getDefaultState(): AppState {
  return {
    _version: SCHEMA_VERSION,  // Add this line
    pet: {
      name: 'Mochi',
      happiness: 50,
      startDate: Date.now(),
    },
    tasks: getStarterTasks(),
    myMoods: [],
    partnerMoods: [],
    streak: {
      current: 0,
      lastCheckIn: 0,
      longest: 0,
    },
    // New v2 fields (empty defaults)
    careCard: {
      current: null,
      history: [],
    },
    collectibles: [],
    lastActiveDate: undefined,
  };
}
```

**Update the loadState function** to handle migration:

Find this code in the `useEffect` that loads state:

```typescript
if (saved) {
  const parsed = JSON.parse(saved);
  // Migration: ensure streak exists for existing users
  const migratedState: AppState = {
    ...parsed,
    streak: parsed.streak || {
      current: 0,
      lastCheckIn: 0,
      longest: 0,
    },
  };
  setState(migratedState);
}
```

**Replace it with:**

```typescript
if (saved) {
  const parsed = JSON.parse(saved);

  // Migration: upgrade old data to current version
  const migratedState: AppState = {
    ...parsed,
    // Add version if missing (v1 data)
    _version: parsed._version || SCHEMA_VERSION,
    // Ensure streak exists (v1 migration)
    streak: parsed.streak || {
      current: 0,
      lastCheckIn: 0,
      longest: 0,
    },
    // Add v2 fields if missing
    careCard: parsed.careCard || {
      current: null,
      history: [],
    },
    collectibles: parsed.collectibles || [],
    lastActiveDate: parsed.lastActiveDate,
  };

  console.log('Loaded state, version:', migratedState._version);
  setState(migratedState);
}
```

---

### Acceptance Checklist for Step 1

After making these changes, test by:

1. **Run the app:** `npx expo start` then press `w`

2. **Check the console** (browser dev tools or terminal):
   - [ ] You should see: `Loaded state, version: 2`
   - [ ] No errors about missing properties

3. **Check existing features still work:**
   - [ ] Mochi appears on cushion
   - [ ] Mood check-in works (+3 happiness)
   - [ ] Streak badge shows if you have one
   - [ ] Tasks screen works
   - [ ] Us screen works

4. **Check data persists:**
   - [ ] Refresh the page
   - [ ] All your data is still there (happiness, moods, etc.)

5. **For extra confidence** (optional):
   - Open browser dev tools → Application → Local Storage
   - Find `@cozypet_state`
   - You should see `"_version":2` in the data

---

## What's Next?

Once Step 1 passes all checks, you're ready for **Step 2: Care Card Data + Pool**.

In Step 2, we'll:
- Create a list of care card templates
- Write a function to pick today's card
- Store it in state (but no UI yet)

---

## Quick Reference: All New Types

```typescript
// Version
SCHEMA_VERSION = 2

// Care Cards
CareCardType: 'sunbeam' | 'nest' | 'story' | 'sips' | 'walk' | 'snuggle'
CareCard: { id, type, title, description, prompt?, myDone, partnerDone, completedAt? }

// Collectibles
CollectibleType: 'pebble' | 'leaf' | 'sticker' | 'shell' | 'flower'
Collectible: { id, type, name, earnedAt, isNew }

// Updated AppState adds:
- _version: number
- careCard?: { current, history }
- collectibles?: Collectible[]
- lastActiveDate?: string
```
