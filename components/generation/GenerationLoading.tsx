import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import { DOODLE_NAMES, MagicDoodle } from './MagicDoodles';
import { MagicParticles } from './MagicParticles';

const MESSAGES = [
  'Misturando as cores…',
  'Colocando um pouco de magia…',
  'Caprichando nos detalhes…',
  'Imaginando novas cores…',
  'Fazendo seu desenho ganhar vida…',
  'Quase pronto para brilhar…',
] as const;

type GenerationLoadingProps = { originalUri: string };

export function GenerationLoading({ originalUri }: GenerationLoadingProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const float = useRef(new Animated.Value(0)).current;
  const [doodleIndex, setDoodleIndex] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const nextIndexRef = useRef(0);

  useEffect(() => {
    const floating = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1600, useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver: true }),
    ]));
    floating.start();

    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 260, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.9, duration: 260, useNativeDriver: true }),
      ]).start(() => {
        nextIndexRef.current = (nextIndexRef.current + 1 + Math.floor(Math.random() * (DOODLE_NAMES.length - 1))) % DOODLE_NAMES.length;
        setDoodleIndex(nextIndexRef.current);
        setMessageIndex((previous) => (previous + 1) % MESSAGES.length);
        opacity.setValue(0);
        scale.setValue(0.9);
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: 380, useNativeDriver: true }),
          Animated.spring(scale, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }),
        ]).start();
      });
    }, 2400);

    return () => {
      floating.stop();
      clearInterval(interval);
    };
  }, [float, opacity, scale]);

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Image source={{ uri: originalUri }} resizeMode="contain" style={styles.originalBackdrop} />
      <View style={styles.wash} />
      <MagicParticles />
      <Animated.View style={[styles.card, { opacity, transform: [{ scale }, { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [4, -5] }) }] }]}>
        <View style={styles.doodleFrame}><MagicDoodle name={DOODLE_NAMES[doodleIndex]} /></View>
        <Text style={styles.title}>A magia está acontecendo</Text>
        <Text style={styles.message}>{MESSAGES[messageIndex]}</Text>
      </Animated.View>
      <Text style={styles.footer}>Seu desenho está aqui com a gente ✦</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 28, backgroundColor: '#F8F5FF' },
  originalBackdrop: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.12, transform: [{ scale: 0.9 }] },
  wash: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(248, 245, 255, 0.78)' },
  card: { alignItems: 'center', maxWidth: 310 },
  doodleFrame: { width: 216, height: 216, alignItems: 'center', justifyContent: 'center', borderRadius: 108, backgroundColor: 'rgba(255, 255, 255, 0.82)', borderWidth: 1, borderColor: '#E6DDF7', shadowColor: '#7754B9', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.12, shadowRadius: 17, elevation: 5 },
  title: { marginTop: 24, color: '#40315E', fontSize: 24, fontWeight: '900', textAlign: 'center', letterSpacing: -0.25 },
  message: { marginTop: 8, color: '#6E6181', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  footer: { position: 'absolute', bottom: 38, color: '#827494', fontSize: 13, fontWeight: '700' },
});
