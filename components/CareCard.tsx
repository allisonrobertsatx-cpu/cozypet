/**
 * CareCard Component
 *
 * Shows today's daily care task from Mochi.
 * Users tap "Done" to complete it and earn happiness.
 */

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import Colors from '../constants/Colors';
import { CareCard as CareCardType } from '../types';
import { CARE_CARD_ICONS } from '../constants/CareCards';

interface CareCardProps {
  card: CareCardType;
  onComplete: () => string;  // Returns a completion message
}

export default function CareCard({ card, onComplete }: CareCardProps) {
  const [completionMessage, setCompletionMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);

  const handleComplete = () => {
    if (card.myDone) return;

    const message = onComplete();
    setCompletionMessage(message);
    setShowMessage(true);

    // Hide message after 3 seconds
    setTimeout(() => setShowMessage(false), 3000);
  };

  const icon = CARE_CARD_ICONS[card.type];

  return (
    <View style={styles.container}>
      {/* Card Header */}
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title}>{card.title}</Text>
      </View>

      {/* Description */}
      <Text style={styles.description}>{card.description}</Text>

      {/* Prompt (if exists) */}
      {card.prompt && (
        <View style={styles.promptContainer}>
          <Text style={styles.promptLabel}>Reflect:</Text>
          <Text style={styles.promptText}>{card.prompt}</Text>
        </View>
      )}

      {/* Completion Message */}
      {showMessage && completionMessage && (
        <View style={styles.messageContainer}>
          <Text style={styles.messageText}>{completionMessage}</Text>
        </View>
      )}

      {/* Complete Button */}
      <TouchableOpacity
        style={[
          styles.button,
          card.myDone && styles.buttonDone,
        ]}
        onPress={handleComplete}
        activeOpacity={0.8}
        disabled={card.myDone}
      >
        <Text style={[
          styles.buttonText,
          card.myDone && styles.buttonTextDone,
        ]}>
          {card.myDone ? 'Done!' : 'Mark Done'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
    marginRight: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  description: {
    fontSize: 15,
    color: Colors.text,
    opacity: 0.8,
    lineHeight: 22,
    marginBottom: 12,
  },
  promptContainer: {
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  promptLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
    opacity: 0.6,
    marginBottom: 4,
  },
  promptText: {
    fontSize: 14,
    color: Colors.text,
    fontStyle: 'italic',
  },
  messageContainer: {
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  messageText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDone: {
    backgroundColor: Colors.secondary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  buttonTextDone: {
    color: Colors.text,
  },
});
