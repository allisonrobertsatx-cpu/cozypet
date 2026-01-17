# CozyPet - Project Guide

> A cozy virtual pet app. Phase 1 focuses on solo pet care; couples features come later.

## Quick Start

```bash
cd C:\Users\allis\OneDrive\Desktop\cozypet
npx expo start
```
Then press `w` for web or scan QR with Expo Go app.

---

## Project Phases

### Phase 1: Solo Pet Care (Current Focus)
Make the core pet experience fun and engaging for a single user.

### Phase 2: Couples Features (Future)
Add partner sync, co-op bonuses, and shared activities.

---

## What's Built

- [x] Basic app structure with 3 tabs (Home, Tasks, Us)
- [x] Pixel art turtle pet named "Mochi"
- [x] Mood check-in with 5 emoji options (+3 happiness)
- [x] Task list with 4 categories (Chore, Connection, Care, Fun)
- [x] Add/complete tasks (+5 happiness when completed)
- [x] Pet happiness bar (0-100%)
- [x] Data persistence with AsyncStorage
- [x] "Pet Mochi" feature with floating hearts animation
- [x] Random cute messages when petting
- [x] Us screen with mood display and activity feed

---

## Phase 1 Roadmap (Solo Features)

Build in this order — each step is small and testable:

| Step | Feature | What It Does |
|------|---------|--------------|
| 1 | Schema versioning | Safe data migrations for future updates |
| 2 | Daily Care Card (data) | Generate a different care task each day |
| 3 | Daily Care Card (UI) | Show card on Home, tap to complete |
| 4 | Collectibles (data) | Earn items when completing care cards |
| 5 | Collectibles (UI) | Show collection grid on a new screen |
| 6 | Mochi mood/drift | Mochi gets sleepy if you're away, perks up when you return |
| 7 | Memory nuggets | Mochi references yesterday ("That felt cozy!") |

See `docs/design/v2-build-steps.md` for detailed implementation steps.

---

## Phase 2 Roadmap (Couples Features - Future)

| Feature | Description |
|---------|-------------|
| Partner sync | Real-time sharing between two phones (needs backend) |
| Co-op bonuses | Special rewards when both partners complete tasks |
| Partner toggle | Track partner's completion locally before sync exists |
| Shared mood view | See each other's moods on Us screen |

---

## Design System

### Color Palette
```typescript
Colors = {
  background: '#FFF8F5',  // Warm cream
  primary: '#E8B4B8',     // Dusty rose (buttons, highlights)
  secondary: '#A8D5BA',   // Sage green (success, progress bars)
  accent: '#FFD93D',      // Warm gold (pet, special elements)
  text: '#5D5D5D',        // Soft gray
  white: '#FFFFFF',
  lightGray: '#F5F5F5',
}
```

### Category Colors
```typescript
Chore: '#E8B4B8'      // Dusty rose
Connection: '#A8D5BA' // Sage green
Care: '#FFD93D'       // Warm gold
Fun: '#B4D4E8'        // Soft blue
```

### Styling Guidelines
- Rounded corners: 16-24px minimum
- Gentle shadows (opacity 0.05-0.1)
- Generous padding (16-20px)
- Soft, muted colors throughout

---

## File Structure

```
cozypet/
├── app/                      # Screens (expo-router)
│   ├── _layout.tsx           # Root navigation
│   └── (tabs)/
│       ├── _layout.tsx       # Tab bar config
│       ├── index.tsx         # Home screen (pet + mood)
│       ├── tasks.tsx         # Task list screen
│       └── us.tsx            # Partner moods screen (will repurpose)
├── components/
│   ├── PixelTurtle.tsx       # Mochi pixel art
│   └── FloatingHearts.tsx    # Heart animation
├── constants/
│   ├── Colors.ts             # Color palette
│   ├── StarterTasks.ts       # Default tasks
│   └── Encouragements.ts     # Random messages
├── hooks/
│   └── usePetState.ts        # Main state management
├── types/
│   └── index.ts              # TypeScript definitions
├── docs/
│   └── design/               # Design documents
│       ├── gameplay-v2.md
│       ├── gameplay-v2-implementation.md
│       └── v2-build-steps.md
└── assets/                   # Images, icons
```

---

## State Management

All app state is managed by `usePetState` hook:

```typescript
// Current state:
{
  pet: { name, happiness, startDate },
  tasks: Task[],
  myMoods: MoodEntry[],
  partnerMoods: MoodEntry[]  // Keep for Phase 2
}

// Key functions:
setMood(emoji)        // +3 happiness
addTask(title, cat)   // Add new task
toggleTask(id)        // +5 happiness when completing
getPetFace()          // Emoji based on happiness
getPetMoodText()      // "Your pet is cheerful!"
getRecentActivities() // Last 5 completed tasks
```

Data persists to AsyncStorage automatically.

---

## Tech Stack

- **Framework**: React Native + Expo (SDK 54)
- **Navigation**: Expo Router
- **Language**: TypeScript
- **Storage**: AsyncStorage (local only)
- **Styling**: React Native StyleSheet

---

## User Context

- Complete beginner to app development
- Learning as we build
- Prefers simple explanations
- Using VS Code on Windows
- Running via Expo Go / web browser

---

## Design Decisions

- Mochi is a pixel art turtle
- Gold circle replaced with cream circle + gold border
- Hearts float in circle pattern when petting
- 5 mood options: sad, meh, okay, happy, amazing
- Happiness: +3 for mood check-in, +5 for completing tasks
- No guilt/punishment — Mochi is welcoming, not scolding
- "Us" tab will be repurposed for collections in Phase 1

---

## Current Direction

**Focus:** Make caring for Mochi fun and rewarding as a solo experience first.

**Next up:** Daily Care Cards — a simple daily quest that gives Mochi personality and gives the user a reason to come back each day.

**Later:** Once the solo experience feels good, add partner features.
