/**
 * FloatingHearts Component
 *
 * PURPOSE: Shows cute floating hearts around Mochi when you pet him!
 * Hearts pop up, float in a circle, then fade away.
 *
 * HOW IT WORKS:
 * - When `show` becomes true, hearts animate
 * - Each heart rotates around the center at different speeds
 * - Hearts fade in and out smoothly
 */

import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';

interface FloatingHeartsProps {
  show: boolean;
  onComplete?: () => void;
}

// Heart data - each heart has different timing and position
const HEARTS = [
  { emoji: '💕', delay: 0, duration: 1500, startAngle: 0 },
  { emoji: '💗', delay: 100, duration: 1400, startAngle: 72 },
  { emoji: '💖', delay: 200, duration: 1600, startAngle: 144 },
  { emoji: '💕', delay: 150, duration: 1300, startAngle: 216 },
  { emoji: '💗', delay: 50, duration: 1500, startAngle: 288 },
];

const CIRCLE_RADIUS = 100; // How far hearts float from center

export default function FloatingHearts({ show, onComplete }: FloatingHeartsProps) {
  // Create animated values for each heart
  const animations = useRef(
    HEARTS.map(() => ({
      opacity: new Animated.Value(0),
      rotation: new Animated.Value(0),
      scale: new Animated.Value(0.5),
    }))
  ).current;

  useEffect(() => {
    if (show) {
      // Start all heart animations
      const animationList = animations.map((anim, index) => {
        const heart = HEARTS[index];

        return Animated.sequence([
          // Small delay before this heart starts
          Animated.delay(heart.delay),
          // Run all animations together
          Animated.parallel([
            // Fade in then out
            Animated.sequence([
              Animated.timing(anim.opacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
              }),
              Animated.timing(anim.opacity, {
                toValue: 1,
                duration: heart.duration - 400,
                useNativeDriver: true,
              }),
              Animated.timing(anim.opacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
              }),
            ]),
            // Rotate around the circle
            Animated.timing(anim.rotation, {
              toValue: 1,
              duration: heart.duration,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
            // Pop up then shrink
            Animated.sequence([
              Animated.spring(anim.scale, {
                toValue: 1.2,
                friction: 4,
                useNativeDriver: true,
              }),
              Animated.timing(anim.scale, {
                toValue: 0.8,
                duration: heart.duration - 300,
                useNativeDriver: true,
              }),
            ]),
          ]),
        ]);
      });

      Animated.parallel(animationList).start(() => {
        // Reset all animations when complete
        animations.forEach((anim) => {
          anim.opacity.setValue(0);
          anim.rotation.setValue(0);
          anim.scale.setValue(0.5);
        });
        onComplete?.();
      });
    }
  }, [show]);

  if (!show) return null;

  return (
    <View style={styles.container}>
      {HEARTS.map((heart, index) => {
        const anim = animations[index];

        // Calculate position based on rotation
        const rotate = anim.rotation.interpolate({
          inputRange: [0, 1],
          outputRange: [
            `${heart.startAngle}deg`,
            `${heart.startAngle + 360}deg`,
          ],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.heartContainer,
              {
                opacity: anim.opacity,
                transform: [
                  { rotate },
                  { translateY: -CIRCLE_RADIUS },
                  { scale: anim.scale },
                ],
              },
            ]}
          >
            <Text style={styles.heart}>{heart.emoji}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartContainer: {
    position: 'absolute',
  },
  heart: {
    fontSize: 28,
  },
});
