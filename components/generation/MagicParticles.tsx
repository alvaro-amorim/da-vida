import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const PARTICLES = [
  { left: '8%', top: '22%', size: 7, color: '#F4C74D', delay: 0 },
  { left: '84%', top: '18%', size: 10, color: '#A98BE8', delay: 260 },
  { left: '14%', top: '70%', size: 9, color: '#F28AB6', delay: 520 },
  { left: '78%', top: '73%', size: 6, color: '#64BDEB', delay: 780 },
  { left: '48%', top: '10%', size: 6, color: '#75C89D', delay: 1040 },
] as const;

export function MagicParticles() {
  return (
    <View pointerEvents="none" style={styles.container}>
      {PARTICLES.map((particle, index) => <MagicParticle key={index} {...particle} />)}
    </View>
  );
}

function MagicParticle({ left, top, size, color, delay }: (typeof PARTICLES)[number]) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(progress, { toValue: 1, duration: 1500, useNativeDriver: true }),
      Animated.timing(progress, { toValue: 0, duration: 1500, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View style={[styles.particle, {
      left, top, width: size, height: size, backgroundColor: color,
      opacity: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.25, 1, 0.25] }),
      transform: [
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) },
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [5, -7] }) },
        { scale: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.65, 1.15, 0.65] }) },
      ],
    }]} />
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject },
  particle: { position: 'absolute', borderRadius: 2 },
});
