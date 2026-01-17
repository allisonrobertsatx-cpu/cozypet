/**
 * Starter Tasks
 *
 * PURPOSE: Default tasks that appear when you first open the app.
 * These give couples ideas for things to do together.
 *
 * HOW IT CONNECTS: The usePetState hook uses these to create
 * the initial task list when no saved data exists.
 */

import { TaskCategory } from '../types';

/**
 * Starter tasks organized by category
 * Each category has 2-3 example tasks to get started
 */
export const STARTER_TASKS: Record<TaskCategory, string[]> = {
  Chore: [
    'Do laundry together',
    'Clean the kitchen',
    'Organize a closet',
  ],
  Connection: [
    'Plan date night',
    'Send a sweet message',
    'Share a childhood memory',
  ],
  Care: [
    'Cook a meal together',
    'Give a back rub',
    'Make breakfast in bed',
  ],
  Fun: [
    'Watch a movie',
    'Play a game together',
    'Go for a walk',
  ],
};

/**
 * Get all starter tasks as a flat array with generated IDs
 * This is called once when the app first starts
 */
export function getStarterTasks() {
  const tasks: Array<{
    id: string;
    title: string;
    category: TaskCategory;
    completed: boolean;
    createdAt: number;
  }> = [];

  const now = Date.now();
  let idCounter = 0;

  // Loop through each category and create task objects
  for (const category of Object.keys(STARTER_TASKS) as TaskCategory[]) {
    for (const title of STARTER_TASKS[category]) {
      tasks.push({
        id: `starter-${idCounter++}`,
        title,
        category,
        completed: false,
        createdAt: now,
      });
    }
  }

  return tasks;
}
