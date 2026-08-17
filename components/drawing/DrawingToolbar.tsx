import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, type ComponentProps } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import type { DrawingTool } from './DrawingCanvas';

const COLORS = ['#1F2430', '#3983F7', '#F05269', '#F6BD3D', '#49B878', '#8A63D2', '#F275AD'];
const SIZES = [5, 11, 20] as const;

type DrawingToolbarProps = {
  color: string;
  width: number;
  tool: DrawingTool;
  hasContent: boolean;
  onColorChange: (color: string) => void;
  onWidthChange: (width: number) => void;
  onToolChange: (tool: DrawingTool) => void;
  onUndo: () => void;
  onClear: () => void;
};

export function DrawingToolbar({ color, width, tool, hasContent, onColorChange, onWidthChange, onToolChange, onUndo, onClear }: DrawingToolbarProps) {
  return (
    <View style={styles.toolbar}>
      <View style={styles.colors}>
        {COLORS.map((item) => <PaintSwatch key={item} color={item} selected={tool === 'brush' && color === item} onPress={() => onColorChange(item)} />)}
      </View>
      <View style={styles.controls}>
        {SIZES.map((item) => <BrushSize key={item} size={item} selected={width === item} onPress={() => onWidthChange(item)} />)}
        <View style={styles.divider} />
        <ActionButton label="Pincel" icon="brush-variant" selected={tool === 'brush'} onPress={() => onToolChange('brush')} />
        <ActionButton label="Borracha" icon="eraser" selected={tool === 'eraser'} onPress={() => onToolChange('eraser')} />
        <ActionButton label="Desfazer" icon="undo" disabled={!hasContent} onPress={onUndo} />
        <ActionButton label="Limpar" icon="trash-can-outline" destructive disabled={!hasContent} onPress={onClear} />
      </View>
    </View>
  );
}

function PaintSwatch({ color, selected, onPress }: { color: string; selected: boolean; onPress: () => void }) {
  const scale = useRef(new Animated.Value(selected ? 1.1 : 1)).current;
  useEffect(() => { Animated.spring(scale, { toValue: selected ? 1.1 : 1, friction: 7, tension: 150, useNativeDriver: true }).start(); }, [scale, selected]);
  return <Animated.View style={{ transform: [{ scale }] }}><Pressable onPress={onPress} accessibilityLabel={`Selecionar cor ${color}`} accessibilityState={{ selected }} hitSlop={5} style={[styles.colorButton, { backgroundColor: color }, selected && styles.selectedColor]}>{selected ? <View style={styles.colorRing} /> : null}</Pressable></Animated.View>;
}

function BrushSize({ size, selected, onPress }: { size: number; selected: boolean; onPress: () => void }) {
  const description = size === 5 ? 'fina' : size === 11 ? 'média' : 'grossa';
  return <Pressable onPress={onPress} accessibilityLabel={`Espessura ${description}`} accessibilityState={{ selected }} style={({ pressed }) => [styles.sizeButton, selected && styles.selectedControl, pressed && styles.pressed]}><View style={[styles.sizeDot, { width: size, height: size }]} /></Pressable>;
}

function ActionButton({ label, icon, selected = false, destructive = false, disabled = false, onPress }: { label: string; icon: ComponentProps<typeof MaterialCommunityIcons>['name']; selected?: boolean; destructive?: boolean; disabled?: boolean; onPress: () => void }) {
  const color = destructive ? '#C8485A' : '#42375B';
  return <Pressable onPress={onPress} disabled={disabled} accessibilityLabel={label} accessibilityState={{ selected, disabled }} style={({ pressed }) => [styles.actionButton, selected && styles.selectedControl, destructive && styles.destructiveButton, disabled && styles.disabledButton, pressed && !disabled && styles.pressed]}><MaterialCommunityIcons name={icon} size={21} color={color} /></Pressable>;
}

const styles = StyleSheet.create({
  toolbar: { gap: 8, paddingVertical: 2 },
  colors: { height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 3 },
  colorButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, borderWidth: 2, borderColor: '#FFFFFF', shadowColor: '#4B386D', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 3, elevation: 2 },
  selectedColor: { borderColor: '#4C387C', shadowOpacity: 0.26, elevation: 4 },
  colorRing: { width: 23, height: 23, borderRadius: 12, borderWidth: 2, borderColor: '#FFFFFF' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  sizeButton: { width: 38, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#F5F1FB', borderWidth: 1, borderColor: 'transparent' },
  sizeDot: { borderRadius: 99, backgroundColor: '#42375B' },
  divider: { width: 1, height: 25, marginHorizontal: 2, backgroundColor: '#DED5EB' },
  actionButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#F5F1FB', borderWidth: 1, borderColor: '#E9E1F3' },
  selectedControl: { borderColor: '#7958C6', backgroundColor: '#EDE4FF', transform: [{ translateY: -1 }], shadowColor: '#7355BC', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.14, shadowRadius: 3, elevation: 2 },
  destructiveButton: { backgroundColor: '#FFF1F3', borderColor: '#F8DCE2' },
  disabledButton: { opacity: 0.4 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.96 }] },
});
