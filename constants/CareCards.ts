/**
 * Care Card Templates
 *
 * These are the daily care activities Mochi can request.
 * Each day, one card is picked based on the date (so it's consistent all day).
 */

import { CareCardType } from '../types';

export interface CareCardTemplate {
  type: CareCardType;
  title: string;
  description: string;
  prompt?: string;  // Optional reflection question
}

/**
 * Pool of care cards - one is picked each day
 * Designed to be gentle, quick activities (1-5 minutes)
 */
export const CARE_CARD_TEMPLATES: CareCardTemplate[] = [
  // Sunbeam - light/outdoors
  {
    type: 'sunbeam',
    title: 'Sunbeam Time',
    description: 'Step outside for a moment, or find a sunny spot by a window.',
  },
  {
    type: 'sunbeam',
    title: 'Fresh Air Break',
    description: 'Open a window or step outside. Take three deep breaths.',
  },

  // Nest - tidy something small
  {
    type: 'nest',
    title: 'Cozy Nest',
    description: 'Tidy one tiny thing — a pillow, a cup, anything small.',
  },
  {
    type: 'nest',
    title: 'Clear a Surface',
    description: 'Pick one small surface and clear it off. Just one!',
  },

  // Story - reflection prompts
  {
    type: 'story',
    title: 'Shell Story',
    description: 'Share a tiny thought with Mochi.',
    prompt: 'What\'s one small win from today?',
  },
  {
    type: 'story',
    title: 'Gratitude Moment',
    description: 'Think of something you appreciate.',
    prompt: 'What made you smile recently?',
  },
  {
    type: 'story',
    title: 'Looking Forward',
    description: 'Think about something nice coming up.',
    prompt: 'What\'s one thing you\'re looking forward to?',
  },

  // Sips - hydration
  {
    type: 'sips',
    title: 'Sips of Water',
    description: 'Take a few sips of water. Mochi will wait.',
  },
  {
    type: 'sips',
    title: 'Hydration Check',
    description: 'Grab your water bottle or a glass. Drink up!',
  },

  // Walk - movement
  {
    type: 'walk',
    title: 'Tiny Wander',
    description: 'A short walk, even just around the room.',
  },
  {
    type: 'walk',
    title: 'Stretch Break',
    description: 'Stand up and stretch. Reach for the sky!',
  },

  // Snuggle - rest/breathe
  {
    type: 'snuggle',
    title: 'Cozy Pause',
    description: 'Take three slow breaths. That\'s it.',
  },
  {
    type: 'snuggle',
    title: 'Comfort Check',
    description: 'Are you comfy? Adjust your seat, grab a blanket, get cozy.',
  },
];

/**
 * Icons for each care card type
 */
export const CARE_CARD_ICONS: Record<CareCardType, string> = {
  sunbeam: '☀️',
  nest: '🪺',
  story: '📖',
  sips: '💧',
  walk: '🚶',
  snuggle: '🛋️',
};

/**
 * Messages Mochi says when you complete a care card
 */
export const CARE_COMPLETE_MESSAGES: string[] = [
  'That felt good, didn\'t it?',
  'Nicely done!',
  'Mochi approves.',
  'One small thing, one big warmth.',
  'You did it!',
  'Cozy vibes achieved.',
  'That\'s the way!',
  'Mochi is proud of you.',
];
