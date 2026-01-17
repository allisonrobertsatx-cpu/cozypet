/**
 * Encouragement Messages
 *
 * PURPOSE: Random supportive messages shown on the "Us" screen.
 * These add a warm, positive touch to the app.
 *
 * HOW IT CONNECTS: The Us screen picks a random message each time
 * you visit it, creating a little surprise moment.
 */

/**
 * Array of encouraging messages for couples
 * Feel free to add more!
 */
export const ENCOURAGEMENTS = [
  "You two are doing great! 💕",
  "Keep taking care of each other!",
  "Every little moment counts!",
  "You're building something beautiful together.",
  "Small acts of love add up!",
  "Your pet loves seeing you happy!",
  "Teamwork makes the dream work! 🌟",
  "You're each other's favorite person!",
  "Keep nurturing your connection!",
  "Love grows when you tend to it! 🌱",
  "You two are adorable!",
  "Another day of loving each other!",
];

/**
 * Get a random encouragement message
 * Called each time the Us screen is visited
 */
export function getRandomEncouragement(): string {
  const index = Math.floor(Math.random() * ENCOURAGEMENTS.length);
  return ENCOURAGEMENTS[index];
}
