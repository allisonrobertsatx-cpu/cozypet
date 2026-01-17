/**
 * usePetState Hook
 *
 * PURPOSE: This is the "brain" of CozyPet. It manages ALL the app's data:
 * - Pet state (name, happiness)
 * - Tasks (add, complete, list)
 * - Moods (check-ins)
 *
 * WHY WE NEED IT: React components need a way to share data. This hook
 * provides that shared state AND saves everything to the phone so it
 * persists when you close the app.
 *
 * HOW IT WORKS:
 * 1. When the app opens, it loads saved data from AsyncStorage
 * 2. Any changes automatically save back to AsyncStorage
 * 3. All screens use this same hook to read/write data
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, MoodEmoji, Task, TaskCategory, MOOD_LABELS, StreakState, SCHEMA_VERSION, CareCard } from '../types';
import { getStarterTasks } from '../constants/StarterTasks';
import { CARE_CARD_TEMPLATES, CARE_COMPLETE_MESSAGES } from '../constants/CareCards';

// Key used to store data in AsyncStorage (like a filename)
const STORAGE_KEY = '@cozypet_state';

/**
 * Default state for a brand new user
 */
function getDefaultState(): AppState {
  return {
    // Schema version
    _version: SCHEMA_VERSION,

    // Original fields
    pet: {
      name: 'Mochi',
      happiness: 50, // Start at 50%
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

    // v2 fields
    careCard: {
      current: null,
      history: [],
    },
    collectibles: [],
    lastActiveDate: undefined,
  };
}

// ============================================
// DATE HELPERS (for streak tracking)
// ============================================

/**
 * Check if two timestamps are on the same calendar day
 */
function isSameDay(timestamp1: number, timestamp2: number): boolean {
  const date1 = new Date(timestamp1);
  const date2 = new Date(timestamp2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if timestamp1 is the day before timestamp2
 */
function isYesterday(timestamp1: number, timestamp2: number): boolean {
  const date1 = new Date(timestamp1);
  const date2 = new Date(timestamp2);

  // Get date2 minus one day
  const yesterday = new Date(date2);
  yesterday.setDate(yesterday.getDate() - 1);

  return (
    date1.getFullYear() === yesterday.getFullYear() &&
    date1.getMonth() === yesterday.getMonth() &&
    date1.getDate() === yesterday.getDate()
  );
}

/**
 * Get today's date as a string key (YYYY-MM-DD)
 * Used for care card IDs and comparisons
 */
function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Pick a care card template based on date
 * Uses a simple hash so the same card shows all day
 */
function pickCardForDate(dateKey: string): typeof CARE_CARD_TEMPLATES[0] {
  // Simple hash: sum of character codes
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash += dateKey.charCodeAt(i);
  }
  const index = hash % CARE_CARD_TEMPLATES.length;
  return CARE_CARD_TEMPLATES[index];
}

/**
 * The main hook that all screens use
 */
export function usePetState() {
  // ============================================
  // STATE
  // ============================================

  const [state, setState] = useState<AppState>(getDefaultState());
  const [isLoading, setIsLoading] = useState(true);

  // ============================================
  // LOAD & SAVE
  // ============================================

  /**
   * Load saved data when app starts
   * This runs once when the hook is first used
   */
  useEffect(() => {
    async function loadState() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);

          // Migration: upgrade old data to current schema version
          const migratedState: AppState = {
            ...parsed,

            // Add version if missing (v1 data had no version)
            _version: parsed._version || SCHEMA_VERSION,

            // v1 migration: ensure streak exists
            streak: parsed.streak || {
              current: 0,
              lastCheckIn: 0,
              longest: 0,
            },

            // v2 migration: add new fields if missing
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
      } catch (error) {
        console.log('Error loading state:', error);
        // If loading fails, we just use the default state
      } finally {
        setIsLoading(false);
      }
    }

    loadState();
  }, []);

  /**
   * Save data whenever state changes
   * This runs automatically after any update
   */
  useEffect(() => {
    // Don't save while still loading (would overwrite saved data!)
    if (isLoading) return;

    async function saveState() {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.log('Error saving state:', error);
      }
    }

    saveState();
  }, [state, isLoading]);

  /**
   * Generate today's care card when app loads
   * This ensures there's always a card ready
   */
  useEffect(() => {
    if (isLoading) return;

    const todayKey = getTodayKey();
    const current = state.careCard?.current;

    // Generate card if we don't have one for today
    if (!current || current.id !== todayKey) {
      const template = pickCardForDate(todayKey);
      const newCard: CareCard = {
        id: todayKey,
        type: template.type,
        title: template.title,
        description: template.description,
        prompt: template.prompt,
        myDone: false,
        partnerDone: false,
      };

      console.log('Generated daily care card:', newCard.title);

      setState((prev) => {
        const oldCurrent = prev.careCard?.current;
        const oldHistory = prev.careCard?.history || [];
        const newHistory = oldCurrent && oldCurrent.id !== todayKey
          ? [oldCurrent, ...oldHistory].slice(0, 7)
          : oldHistory;

        return {
          ...prev,
          careCard: {
            current: newCard,
            history: newHistory,
          },
        };
      });
    }
  }, [isLoading]); // Only run when loading completes

  // ============================================
  // MOOD FUNCTIONS
  // ============================================

  /**
   * Record a mood check-in
   * - Adds to mood history
   * - Increases pet happiness by 3 points
   * - Updates streak tracking
   */
  const setMood = useCallback((emoji: MoodEmoji) => {
    setState((prev) => {
      const now = Date.now();
      const lastCheckIn = prev.streak.lastCheckIn;

      // Calculate new streak
      let newStreak = prev.streak.current;

      if (lastCheckIn === 0) {
        // First ever check-in
        newStreak = 1;
      } else if (isSameDay(lastCheckIn, now)) {
        // Already checked in today - no change
        newStreak = prev.streak.current;
      } else if (isYesterday(lastCheckIn, now)) {
        // Checked in yesterday - streak continues!
        newStreak = prev.streak.current + 1;
      } else {
        // Missed a day - reset to 1
        newStreak = 1;
      }

      // Update longest if we beat it
      const newLongest = Math.max(prev.streak.longest, newStreak);

      return {
        ...prev,
        myMoods: [
          { emoji, timestamp: now },
          ...prev.myMoods, // Keep history (newest first)
        ],
        pet: {
          ...prev.pet,
          happiness: Math.min(100, prev.pet.happiness + 3), // Cap at 100
        },
        streak: {
          current: newStreak,
          lastCheckIn: now,
          longest: newLongest,
        },
      };
    });
  }, []);

  /**
   * Get the most recent mood (or null if none)
   */
  const getLatestMood = useCallback(() => {
    return state.myMoods[0] || null;
  }, [state.myMoods]);

  // ============================================
  // TASK FUNCTIONS
  // ============================================

  /**
   * Add a new task
   */
  const addTask = useCallback((title: string, category: TaskCategory) => {
    const newTask: Task = {
      id: `task-${Date.now()}`, // Simple unique ID
      title,
      category,
      completed: false,
      createdAt: Date.now(),
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks], // Add to beginning
    }));
  }, []);

  /**
   * Toggle a task's completion status
   * - If completing: increases happiness by 5
   * - If uncompleting: no happiness change
   */
  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      const wasCompleted = task?.completed || false;

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                completed: !t.completed,
                completedAt: !t.completed ? Date.now() : undefined,
              }
            : t
        ),
        pet: {
          ...prev.pet,
          // Only add happiness when completing, not uncompleting
          happiness: wasCompleted
            ? prev.pet.happiness
            : Math.min(100, prev.pet.happiness + 5),
        },
      };
    });
  }, []);

  /**
   * Get tasks organized by category
   */
  const getTasksByCategory = useCallback(() => {
    const byCategory: Record<TaskCategory, Task[]> = {
      Chore: [],
      Connection: [],
      Care: [],
      Fun: [],
    };

    for (const task of state.tasks) {
      byCategory[task.category].push(task);
    }

    return byCategory;
  }, [state.tasks]);

  /**
   * Get the last N completed tasks (for activity feed)
   */
  const getRecentActivities = useCallback((count: number = 5) => {
    return state.tasks
      .filter((t) => t.completed && t.completedAt)
      .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))
      .slice(0, count);
  }, [state.tasks]);

  // ============================================
  // PET FUNCTIONS
  // ============================================

  /**
   * Get the pet's face emoji based on happiness level
   */
  const getPetFace = useCallback(() => {
    const h = state.pet.happiness;
    if (h >= 80) return '🤩';
    if (h >= 60) return '😊';
    if (h >= 40) return '🙂';
    if (h >= 20) return '😐';
    return '😢';
  }, [state.pet.happiness]);

  /**
   * Get a text description of the pet's mood
   */
  const getPetMoodText = useCallback(() => {
    const h = state.pet.happiness;
    if (h >= 80) return 'Your pet is thriving!';
    if (h >= 60) return 'Your pet is cheerful!';
    if (h >= 40) return 'Your pet is content.';
    if (h >= 20) return 'Your pet needs some love.';
    return 'Your pet misses you!';
  }, [state.pet.happiness]);

  /**
   * Calculate how many days since the app started
   */
  const getDaysSinceStart = useCallback(() => {
    const msPerDay = 24 * 60 * 60 * 1000;
    const days = Math.floor((Date.now() - state.pet.startDate) / msPerDay);
    return days + 1; // Day 1, not Day 0
  }, [state.pet.startDate]);

  // ============================================
  // STREAK FUNCTIONS
  // ============================================

  /**
   * Get milestone info for the current streak
   * Returns emoji and message for display
   */
  const getStreakMilestone = useCallback(() => {
    const streak = state.streak.current;

    if (streak >= 100) {
      return { emoji: '👑', label: 'Legendary!', isMilestone: streak === 100 };
    }
    if (streak >= 30) {
      return { emoji: '💎', label: 'Amazing!', isMilestone: streak === 30 };
    }
    if (streak >= 14) {
      return { emoji: '⭐', label: 'Incredible!', isMilestone: streak === 14 };
    }
    if (streak >= 7) {
      return { emoji: '🔥', label: 'On fire!', isMilestone: streak === 7 };
    }
    return { emoji: '🔥', label: '', isMilestone: false };
  }, [state.streak.current]);

  // ============================================
  // CARE CARD FUNCTIONS
  // ============================================

  /**
   * Get or generate today's care card
   * - If we already have today's card, return it
   * - If it's a new day, generate a new card
   */
  const getTodayCareCard = useCallback((): CareCard | null => {
    const todayKey = getTodayKey();
    const current = state.careCard?.current;

    // If we have a card for today, return it
    if (current && current.id === todayKey) {
      return current;
    }

    // Need to generate a new card - this will be done in generateDailyCareCard
    return null;
  }, [state.careCard?.current]);

  /**
   * Generate today's care card if needed
   * Call this when the app opens or when checking for a new day
   */
  const generateDailyCareCard = useCallback(() => {
    const todayKey = getTodayKey();
    const current = state.careCard?.current;

    // Already have today's card
    if (current && current.id === todayKey) {
      console.log('Care card already exists for today:', current.title);
      return;
    }

    // Pick a card for today
    const template = pickCardForDate(todayKey);
    const newCard: CareCard = {
      id: todayKey,
      type: template.type,
      title: template.title,
      description: template.description,
      prompt: template.prompt,
      myDone: false,
      partnerDone: false,
    };

    console.log('Generated new care card:', newCard.title);

    setState((prev) => {
      // Move old card to history (keep last 7)
      const oldCurrent = prev.careCard?.current;
      const oldHistory = prev.careCard?.history || [];
      const newHistory = oldCurrent
        ? [oldCurrent, ...oldHistory].slice(0, 7)
        : oldHistory;

      return {
        ...prev,
        careCard: {
          current: newCard,
          history: newHistory,
        },
      };
    });
  }, [state.careCard?.current]);

  /**
   * Mark today's care card as done
   * - Increases happiness by 5
   * - Returns a random completion message
   */
  const completeCareCard = useCallback((): string => {
    const todayKey = getTodayKey();
    const current = state.careCard?.current;

    // No card or wrong day
    if (!current || current.id !== todayKey) {
      return '';
    }

    // Already done
    if (current.myDone) {
      return 'Already done today!';
    }

    setState((prev) => ({
      ...prev,
      careCard: {
        ...prev.careCard!,
        current: {
          ...prev.careCard!.current!,
          myDone: true,
          completedAt: Date.now(),
        },
      },
      pet: {
        ...prev.pet,
        happiness: Math.min(100, prev.pet.happiness + 5),
      },
    }));

    // Return a random completion message
    const randomIndex = Math.floor(Math.random() * CARE_COMPLETE_MESSAGES.length);
    return CARE_COMPLETE_MESSAGES[randomIndex];
  }, [state.careCard?.current]);

  // ============================================
  // RETURN EVERYTHING
  // ============================================

  return {
    // State
    isLoading,
    pet: state.pet,
    tasks: state.tasks,
    myMoods: state.myMoods,
    partnerMoods: state.partnerMoods,
    streak: state.streak,
    careCard: state.careCard,

    // Mood functions
    setMood,
    getLatestMood,

    // Task functions
    addTask,
    toggleTask,
    getTasksByCategory,
    getRecentActivities,

    // Pet functions
    getPetFace,
    getPetMoodText,
    getDaysSinceStart,

    // Streak functions
    getStreakMilestone,

    // Care card functions
    getTodayCareCard,
    generateDailyCareCard,
    completeCareCard,
  };
}
