/**
 * CozyPet Type Definitions
 *
 * PURPOSE: This file defines the "shape" of our data in TypeScript.
 * Think of types like forms - they describe what fields exist and what
 * kind of data each field can hold.
 *
 * WHY WE NEED IT: TypeScript catches mistakes before the app runs.
 * If you try to use data incorrectly, you'll see an error immediately.
 */

// ============================================
// SCHEMA VERSION
// ============================================

/**
 * Current schema version - bump this when adding new fields
 * v1 = original (no version field)
 * v2 = adds careCard, collectibles, lastActiveDate
 */
export const SCHEMA_VERSION = 2;

// ============================================
// MOOD TYPES
// ============================================

/**
 * The 5 mood emoji options for daily check-ins
 * These represent a scale from sad (😢) to excited (🤩)
 */
export type MoodEmoji = '😢' | '😐' | '🙂' | '😊' | '🤩';

/**
 * A single mood entry - saved whenever you check in
 * We store the timestamp so we know WHEN you felt this way
 */
export interface MoodEntry {
  emoji: MoodEmoji;
  timestamp: number; // milliseconds since Jan 1, 1970 (standard JS date format)
}

// ============================================
// TASK TYPES
// ============================================

/**
 * The 4 task categories - each has a different color/purpose
 * - Chore: Household stuff you do together
 * - Connection: Relationship-building activities
 * - Care: Taking care of each other
 * - Fun: Entertainment and play
 */
export type TaskCategory = 'Chore' | 'Connection' | 'Care' | 'Fun';

/**
 * A single task in the shared task list
 */
export interface Task {
  id: string;           // Unique identifier (we generate this)
  title: string;        // What the task says, e.g. "Plan date night"
  category: TaskCategory;
  completed: boolean;   // Has it been checked off?
  completedAt?: number; // When it was completed (optional - only set when done)
  createdAt: number;    // When the task was created
}

// ============================================
// PET TYPES
// ============================================

/**
 * The virtual pet's state
 */
export interface PetState {
  name: string;        // The pet's name (default: "Mochi")
  happiness: number;   // 0-100 scale, affected by moods and tasks
  startDate: number;   // When the app was first used (for "Day X" display)
}

// ============================================
// STREAK TYPES
// ============================================

/**
 * Tracks daily check-in streaks
 */
export interface StreakState {
  current: number;      // Current consecutive days streak
  lastCheckIn: number;  // Timestamp of last mood check-in
  longest: number;      // Best streak ever achieved
}

// ============================================
// CARE CARD TYPES (v2)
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
  myDone: boolean;
  partnerDone: boolean;
  completedAt?: number;
}

// ============================================
// COLLECTIBLE TYPES (v2)
// ============================================

/** Types of items Mochi can find */
export type CollectibleType = 'pebble' | 'leaf' | 'sticker' | 'shell' | 'flower';

/** A collectible item earned by completing care cards */
export interface Collectible {
  id: string;
  type: CollectibleType;
  name: string;         // "Smooth River Pebble"
  earnedAt: number;
  isNew: boolean;       // For "new item" badge
}

// ============================================
// APP STATE (everything combined)
// ============================================

/**
 * The complete app state - everything we save and load
 * This is what gets stored in AsyncStorage
 */
export interface AppState {
  // Schema version for migrations
  _version: number;

  // Original fields
  pet: PetState;
  tasks: Task[];
  myMoods: MoodEntry[];      // Your mood history
  partnerMoods: MoodEntry[]; // Partner's mood history (for future multiplayer)
  streak: StreakState;       // Daily check-in streak tracking

  // v2 fields
  careCard?: {
    current: CareCard | null;
    history: CareCard[];     // Last 7 days
  };
  collectibles?: Collectible[];
  lastActiveDate?: string;   // "2024-01-15" for drift tracking
}

// ============================================
// HELPER TYPES
// ============================================

/**
 * Maps mood emoji to a readable label
 */
export const MOOD_LABELS: Record<MoodEmoji, string> = {
  '😢': 'Sad',
  '😐': 'Okay',
  '🙂': 'Good',
  '😊': 'Happy',
  '🤩': 'Excited',
};

/**
 * Category colors for visual distinction
 */
export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  'Chore': '#E8B4B8',    // Dusty rose
  'Connection': '#A8D5BA', // Sage green
  'Care': '#FFD93D',     // Warm gold
  'Fun': '#B4D4E8',      // Soft blue
};
