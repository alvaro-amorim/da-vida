import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

type MagicLifeButtonProps = { disabled: boolean; onPress: () => void };

export function MagicLifeButton({ disabled, onPress }: MagicLifeButtonProps) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (disabled) {
      pulse.stopAnimation();
      pulse.setValue(1);
      return;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.018, duration: 1500, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [disabled, pulse]);

  return (
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <Pressable onPress={onPress} disabled={disabled} accessibilityLabel="Dar vida ao desenho" accessibilityState={{ disabled }} style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && !disabled && styles.pressed]}><Text style={styles.label}>✦ Dar Vida</Text></Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#704CC2', shadowColor: '#5C399D', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 9, elevation: 5 },
  disabled: { backgroundColor: '#C8C0D6', shadowOpacity: 0, elevation: 0 },
  pressed: { opacity: 0.94, transform: [{ scale: 0.985 }] },
  label: { color: '#FFFFFF', fontSize: 19, fontWeight: '900', letterSpacing: 0.1 },
});
