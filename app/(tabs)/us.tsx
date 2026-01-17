/**
 * Us Screen
 *
 * PURPOSE: See your relationship status at a glance!
 * - Both partners' current moods side by side
 * - A random encouraging message
 * - Recent completed activities (from tasks)
 *
 * HOW IT CONNECTS:
 * - Uses usePetState to get mood history and completed tasks
 * - Uses Encouragements to show a random sweet message
 */

import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import Colors from '../../constants/Colors';
import { usePetState } from '../../hooks/usePetState';
import { getRandomEncouragement } from '../../constants/Encouragements';
import { MOOD_LABELS, MoodEmoji } from '../../types';

export default function UsScreen() {
  const { isLoading, myMoods, partnerMoods, getRecentActivities } = usePetState();

  // Get a random encouragement message (refreshes when screen is visited)
  const [encouragement, setEncouragement] = useState(getRandomEncouragement());

  // Refresh encouragement each time the screen comes into focus
  useEffect(() => {
    setEncouragement(getRandomEncouragement());
  }, [myMoods]); // Refresh when moods change too

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Get most recent mood for each person
  const myLatestMood = myMoods[0];
  const partnerLatestMood = partnerMoods[0];

  // Get recent completed tasks
  const recentActivities = getRecentActivities(5);

  // Helper to format time ago
  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 604800)}w ago`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Partner Mood Cards */}
      <View style={styles.partnersRow}>
        {/* You */}
        <View style={styles.partnerCard}>
          <Text style={styles.partnerEmoji}>
            {myLatestMood?.emoji || '🙂'}
          </Text>
          <Text style={styles.partnerName}>You</Text>
          <Text style={styles.partnerMood}>
            {myLatestMood ? MOOD_LABELS[myLatestMood.emoji] : 'No check-in yet'}
          </Text>
        </View>

        {/* Heart */}
        <View style={styles.heartContainer}>
          <Text style={styles.heart}>💕</Text>
        </View>

        {/* Partner */}
        <View style={styles.partnerCard}>
          <Text style={styles.partnerEmoji}>
            {partnerLatestMood?.emoji || '💝'}
          </Text>
          <Text style={styles.partnerName}>Partner</Text>
          <Text style={styles.partnerMood}>
            {partnerLatestMood
              ? MOOD_LABELS[partnerLatestMood.emoji as MoodEmoji]
              : 'Waiting...'}
          </Text>
        </View>
      </View>

      {/* Encouragement Message */}
      <View style={styles.encouragementCard}>
        <Text style={styles.encouragementText}>{encouragement}</Text>
      </View>

      {/* Recent Activities */}
      <View style={styles.activitiesSection}>
        <Text style={styles.sectionTitle}>Recent Activities</Text>

        {recentActivities.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyText}>
              Complete tasks together to see them here!
            </Text>
          </View>
        ) : (
          recentActivities.map((activity) => (
            <View key={activity.id} style={styles.activityItem}>
              <View style={styles.activityCheck}>
                <Text style={styles.activityCheckmark}>✓</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <Text style={styles.activityTime}>
                  {formatTimeAgo(activity.completedAt || activity.createdAt)}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Mood History Hint */}
      {myMoods.length > 0 && (
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Your Mood Journey</Text>
          <View style={styles.moodHistory}>
            {myMoods.slice(0, 7).map((mood, index) => (
              <Text key={index} style={styles.historyEmoji}>
                {mood.emoji}
              </Text>
            ))}
          </View>
          <Text style={styles.statsSubtext}>
            {myMoods.length} check-in{myMoods.length !== 1 ? 's' : ''} total
          </Text>
        </View>
      )}

      {/* Bottom padding */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Loading
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Main container
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    padding: 20,
  },

  // Partner cards
  partnersRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 10,
  },
  partnerCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    width: 130,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  partnerEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  partnerMood: {
    fontSize: 14,
    color: Colors.secondary,
    fontWeight: '500',
  },
  heartContainer: {
    marginHorizontal: 16,
  },
  heart: {
    fontSize: 32,
  },

  // Encouragement
  encouragementCard: {
    backgroundColor: Colors.primary + '20',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  encouragementText: {
    fontSize: 18,
    color: Colors.text,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 26,
  },

  // Activities section
  activitiesSection: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.6,
    textAlign: 'center',
  },

  // Activity items
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  activityCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  activityCheckmark: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: Colors.text,
    opacity: 0.5,
  },

  // Stats card
  statsCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  moodHistory: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  historyEmoji: {
    fontSize: 24,
  },
  statsSubtext: {
    fontSize: 12,
    color: Colors.text,
    opacity: 0.5,
  },
});
