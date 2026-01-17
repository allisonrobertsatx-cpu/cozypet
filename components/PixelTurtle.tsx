/**
 * PixelTurtle Component
 *
 * PURPOSE: Renders Mochi as a cute pixel art turtle!
 * Built entirely with code - each "pixel" is a tiny colored square.
 *
 * HOW IT WORKS:
 * - The turtle is defined as a grid of characters
 * - Each character maps to a color
 * - We loop through and render tiny View squares
 */

import { View, StyleSheet, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import Colors from '../constants/Colors';

// Color key for the pixel art
const PIXEL_COLORS: Record<string, string> = {
  '.': 'transparent',      // Empty
  'G': '#4A7C59',          // Dark green (head, legs)
  'g': '#6B9B7A',          // Light green (head highlight)
  'S': Colors.accent,      // Shell (warm gold)
  's': '#E8C547',          // Shell highlight
  'D': '#C9A227',          // Shell dark/pattern
  'E': '#2D2D2D',          // Eyes
  'P': '#E8B4B8',          // Pink cheeks (blush)
};

// The turtle! Each row is a string, each character is a pixel
// 16x16 grid
const TURTLE_ART = [
  '....gggGGG......',
  '...gGGGGGGG.....',
  '...GGEGGEGGG....',
  '...GGPGGPGGG....',
  '....GGGGGGG.....',
  '.GG..GGGGG..GG..',
  '.GGG.sssss.GGG..',
  '.GGGsSSSSSSsGGG.',
  '..GsSDSDSDSSsG..',
  '..sSSSSSSSSSs...',
  '..sSDSDSDSDSs...',
  '..sSSSSSSSSSs...',
  '...sSDSDSDSs....',
  '...GsssssssG....',
  '..GGG.....GGG...',
  '..GG.......GG...',
];

// Size of each pixel
const PIXEL_SIZE = 8;

interface PixelTurtleProps {
  size?: number; // Scale multiplier (1 = normal, 2 = double size)
  mood?: 'happy' | 'neutral' | 'sad' | 'excited' | 'sleepy';
  wiggle?: boolean; // When true, Mochi wiggles!
}

export default function PixelTurtle({ size = 1, mood = 'happy', wiggle = false }: PixelTurtleProps) {
  const pixelSize = PIXEL_SIZE * size;

  // Animation value for wiggle rotation
  const wiggleAnim = useRef(new Animated.Value(0)).current;

  // Run wiggle animation when wiggle prop becomes true
  useEffect(() => {
    if (wiggle) {
      // Create a wiggle sequence: rotate left, right, left, right, center
      Animated.sequence([
        Animated.timing(wiggleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]).start();
    }
  }, [wiggle]);

  // Convert animation value to rotation (wiggle between -10 and 10 degrees)
  const rotate = wiggleAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  return (
    <Animated.View style={[styles.container, { transform: [{ rotate }] }]}>
      {TURTLE_ART.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.split('').map((pixel, colIndex) => (
            <View
              key={`${rowIndex}-${colIndex}`}
              style={[
                styles.pixel,
                {
                  width: pixelSize,
                  height: pixelSize,
                  backgroundColor: PIXEL_COLORS[pixel] || 'transparent',
                },
              ]}
            />
          ))}
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  pixel: {
    // Each pixel is a tiny square
  },
});
