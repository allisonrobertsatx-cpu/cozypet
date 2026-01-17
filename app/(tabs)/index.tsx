/**
 * Home Screen - "Mochi's Cozy Corner"
 *
 * PURPOSE: A warm, cozy landing page where Mochi lives!
 * - Time-based welcome greeting
 * - Mochi sits on a soft cushion with decorative plants
 * - Partner presence indicator
 * - Mood check-in section
 *
 * HOW IT CONNECTS:
 * - Uses usePetState hook to read pet data and record moods
 * - Mood check-ins increase pet happiness by 3 points
 */

import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useState } from 'react';
import Colors from '../../constants/Colors';
import { usePetState } from '../../hooks/usePetState';
import { MoodEmoji, MOOD_LABELS } from '../../types';
import PixelTurtle from '../../components/PixelTurtle';
import FloatingHearts from '../../components/FloatingHearts';
import CareCard from '../../components/CareCard';

// The 5 mood options (sad to excited)
const MOOD_OPTIONS: MoodEmoji[] = ['😢', '😐', '🙂', '😊', '🤩'];

/**
 * Get a friendly greeting based on time of day
 */
function getTimeGreeting(): { text: string; emoji: string } {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return { text: 'Good morning', emoji: '☀️' };
  } else if (hour >= 12 && hour < 17) {
    return { text: 'Good afternoon', emoji: '🌤️' };
  } else if (hour >= 17 && hour < 21) {
    return { text: 'Good evening', emoji: '🌅' };
  } else {
    return { text: 'Good night', emoji: '🌙' };
  }
}

export default function HomeScreen() {
  // Get everything we need from the state hook
  const {
    isLoading,
    pet,
    setMood,
    getLatestMood,
    getPetMoodText,
    getDaysSinceStart,
    streak,
    getStreakMilestone,
    careCard,
    completeCareCard,
  } = usePetState();

  // Track if user just checked in (for feedback)
  const [justCheckedIn, setJustCheckedIn] = useState(false);

  // Track if hearts are showing (when petting Mochi)
  const [showHearts, setShowHearts] = useState(false);
  const [petMessage, setPetMessage] = useState('');

  // Messages that appear when you pet Mochi
  const PET_MESSAGES = [
    'Mochi loves you! 💕',
    'Happy turtle! 🐢',
    'So cozy!',
    '*happy wiggles*',
    'You\'re the best!',
  ];

  // Handle petting Mochi
  const handlePetMochi = () => {
    if (showHearts) return; // Don't interrupt animation

    // Pick a random message
    const randomMessage = PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)];
    setPetMessage(randomMessage);
    setShowHearts(true);
  };

  // When hearts animation finishes
  const handleHeartsComplete = () => {
    setShowHearts(false);
    setPetMessage('');
  };

  // Handle mood button press
  const handleMoodPress = (emoji: MoodEmoji) => {
    setMood(emoji);
    setJustCheckedIn(true);

    // Reset the "just checked in" state after 2 seconds
    setTimeout(() => setJustCheckedIn(false), 2000);
  };

  // Show loading spinner while data loads
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading your pet...</Text>
      </View>
    );
  }

  const latestMood = getLatestMood();
  const greeting = getTimeGreeting();
  const streakMilestone = getStreakMilestone();

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Background Decorations */}
        <View style={styles.bgDecorations}>
          <View style={[styles.bgShape, styles.bgShape1]} />
          <View style={[styles.bgShape, styles.bgShape2]} />
          <View style={[styles.bgShape, styles.bgShape3]} />
        </View>

        {/* Love Banner */}
        <View style={styles.loveBanner}>
          <Text style={styles.loveBannerText}>
            I love you Garrett, I can't wait to continue this app development adventure with you
          </Text>
        </View>

        {/* Welcome Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>
            {greeting.text}, friend! {greeting.emoji}
          </Text>
          <Text style={styles.dayCountText}>
            Day {getDaysSinceStart()} with {pet.name}
          </Text>
        </View>

        {/* Streak Badge */}
        {streak.current > 0 && (
          <View style={[
            styles.streakBadge,
            streakMilestone.isMilestone && styles.streakBadgeMilestone
          ]}>
            <Text style={styles.streakEmoji}>{streakMilestone.emoji}</Text>
            <Text style={styles.streakText}>
              {streak.current} day streak{streakMilestone.label ? ` - ${streakMilestone.label}` : ''}
            </Text>
          </View>
        )}

        {/* Milestone Celebration */}
        {streakMilestone.isMilestone && justCheckedIn && (
          <View style={styles.milestoneCelebration}>
            <Text style={styles.milestoneEmoji}>
              {streakMilestone.emoji} {streak.current} Day Streak! {streakMilestone.emoji}
            </Text>
            <Text style={styles.milestoneText}>Mochi is so proud of you!</Text>
          </View>
        )}

        {/* Daily Care Card */}
        {careCard?.current && (
          <CareCard
            card={careCard.current}
            onComplete={completeCareCard}
          />
        )}

        {/* Mochi's Cozy Corner */}
        <View style={styles.cozyCorner}>
          {/* Decorative plants on sides */}
          <View style={styles.plantsContainer}>
            <Text style={styles.plantEmoji}>🌿</Text>
            <Text style={styles.plantEmoji}>🌿</Text>
          </View>

          {/* The cushion with Mochi */}
          <TouchableOpacity
            onPress={handlePetMochi}
            activeOpacity={0.9}
            style={styles.cushionTouchable}
          >
            <View style={styles.cushion}>
              {/* Cushion top decoration line */}
              <View style={styles.cushionTop} />

              {/* Mochi sitting on cushion */}
              <View style={styles.mochiContainer}>
                <PixelTurtle size={1.2} wiggle={showHearts} />
              </View>

              {/* Cushion texture lines */}
              <View style={styles.cushionTexture}>
                <View style={styles.textureLine} />
                <View style={styles.textureLine} />
              </View>
            </View>

            {/* Floating hearts animation */}
            <FloatingHearts show={showHearts} onComplete={handleHeartsComplete} />
          </TouchableOpacity>

          {/* Small potted plants at bottom */}
          <View style={styles.bottomPlantsContainer}>
            <Text style={styles.potPlantEmoji}>🪴</Text>
            <Text style={styles.potPlantEmoji}>🪴</Text>
          </View>
        </View>

        {/* Pet message when petted */}
        {petMessage ? (
          <Text style={styles.petMessage}>{petMessage}</Text>
        ) : (
          <Text style={styles.petHint}>Tap to pet!</Text>
        )}

        {/* Pet Name */}
        <Text style={styles.petName}>{pet.name}</Text>

        {/* Happiness Bar */}
        <View style={styles.happinessContainer}>
          <View style={styles.happinessBarBg}>
            <View
              style={[
                styles.happinessBarFill,
                { width: `${pet.happiness}%` },
              ]}
            />
          </View>
          <Text style={styles.happinessText}>{pet.happiness}%</Text>
        </View>

        {/* Pet mood description */}
        <Text style={styles.moodDescription}>{getPetMoodText()}</Text>

        {/* Partner Presence Card - Hidden for Phase 1 (solo focus)
        <View style={styles.partnerCard}>
          <View style={styles.partnerHeader}>
            <Text style={styles.partnerHeartEmoji}>💕</Text>
            <Text style={styles.partnerTitle}>Partner</Text>
          </View>
          <View style={styles.partnerContent}>
            <Text style={styles.partnerMood}>😊 Feeling happy</Text>
            <Text style={styles.partnerLastSeen}>Last check-in: 2h ago</Text>
          </View>
        </View>
        */}

        {/* Mood Check-in Section */}
        <View style={styles.moodSection}>
          <Text style={styles.moodTitle}>
            {justCheckedIn ? 'Thanks for checking in! 💕' : 'How are you feeling?'}
          </Text>

          {/* Show current mood if exists */}
          {latestMood && !justCheckedIn && (
            <Text style={styles.currentMood}>
              Currently: {latestMood.emoji} {MOOD_LABELS[latestMood.emoji]}
            </Text>
          )}

          {/* Mood Buttons */}
          <View style={styles.moodButtons}>
            {MOOD_OPTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.moodButton,
                  latestMood?.emoji === emoji && styles.moodButtonActive,
                ]}
                onPress={() => handleMoodPress(emoji)}
                activeOpacity={0.7}
              >
                <Text style={styles.moodEmoji}>{emoji}</Text>
                <Text style={styles.moodLabel}>{MOOD_LABELS[emoji]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Scroll view
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Loading state
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.text,
  },

  // Main container
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 40,
  },

  // Background decorations
  bgDecorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  bgShape: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: Colors.decorLight,
    opacity: 0.6,
  },
  bgShape1: {
    width: 200,
    height: 200,
    top: -50,
    right: -80,
  },
  bgShape2: {
    width: 150,
    height: 150,
    top: 300,
    left: -60,
    backgroundColor: Colors.plant,
    opacity: 0.15,
  },
  bgShape3: {
    width: 100,
    height: 100,
    bottom: 100,
    right: -30,
    backgroundColor: Colors.cushion,
    opacity: 0.4,
  },

  // Love banner
  loveBanner: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    zIndex: 1,
  },
  loveBannerText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Welcome greeting
  greetingContainer: {
    alignItems: 'center',
    marginBottom: 24,
    zIndex: 1,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  dayCountText: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.7,
  },

  // Streak badge
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 1,
  },
  streakBadgeMilestone: {
    backgroundColor: Colors.accent,
  },
  streakEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },

  // Milestone celebration
  milestoneCelebration: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 1,
  },
  milestoneEmoji: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  milestoneText: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.8,
  },

  // Mochi's cozy corner
  cozyCorner: {
    alignItems: 'center',
    marginBottom: 8,
    zIndex: 1,
  },
  plantsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 220,
    marginBottom: -10,
  },
  plantEmoji: {
    fontSize: 28,
  },
  cushionTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cushion: {
    width: 200,
    height: 140,
    backgroundColor: Colors.cushion,
    borderRadius: 100,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  cushionTop: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 4,
    backgroundColor: Colors.primary,
    opacity: 0.3,
    borderRadius: 2,
  },
  mochiContainer: {
    marginTop: -10,
  },
  cushionTexture: {
    position: 'absolute',
    bottom: 15,
    flexDirection: 'row',
    gap: 30,
  },
  textureLine: {
    width: 40,
    height: 2,
    backgroundColor: Colors.primary,
    opacity: 0.2,
    borderRadius: 1,
  },
  bottomPlantsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 180,
    marginTop: 8,
  },
  potPlantEmoji: {
    fontSize: 24,
  },

  // Pet feedback
  petMessage: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
    zIndex: 1,
  },
  petHint: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.5,
    marginTop: 8,
    marginBottom: 4,
    zIndex: 1,
  },
  petName: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
    zIndex: 1,
  },

  // Happiness bar
  happinessContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
    zIndex: 1,
  },
  happinessBarBg: {
    width: 150,
    height: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 6,
    overflow: 'hidden',
  },
  happinessBarFill: {
    height: '100%',
    backgroundColor: Colors.secondary,
    borderRadius: 6,
  },
  happinessText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    width: 40,
  },
  moodDescription: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.7,
    marginBottom: 20,
    zIndex: 1,
  },

  // Partner presence card
  partnerCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    width: '85%',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    zIndex: 1,
  },
  partnerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  partnerHeartEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  partnerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  partnerContent: {
    paddingLeft: 26,
  },
  partnerMood: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 4,
  },
  partnerLastSeen: {
    fontSize: 12,
    color: Colors.text,
    opacity: 0.6,
  },

  // Mood section
  moodSection: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    width: '90%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 1,
  },
  moodTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  currentMood: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.6,
    marginBottom: 16,
  },
  moodButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 8,
  },
  moodButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: Colors.lightGray,
    minWidth: 60,
  },
  moodButtonActive: {
    backgroundColor: Colors.primary,
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 11,
    color: Colors.text,
    fontWeight: '500',
  },
});
