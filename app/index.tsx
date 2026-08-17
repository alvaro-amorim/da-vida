import * as Haptics from 'expo-haptics';
import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DrawingCanvas, type DrawingCanvasHandle, type DrawingTool } from '@/components/drawing/DrawingCanvas';
import { DrawingToolbar } from '@/components/drawing/DrawingToolbar';
import { MagicLifeButton } from '@/components/drawing/MagicLifeButton';
import { GenerationLoading } from '@/components/generation/GenerationLoading';
import { MagicDoodle } from '@/components/generation/MagicDoodles';
import { GenerationResult } from '@/components/generation/GenerationResult';
import { generateImage } from '@/services/image-generation';

type GenerationState =
  | { phase: 'drawing' }
  | { phase: 'loading'; originalUri: string }
  | { phase: 'error'; originalUri: string }
  | { phase: 'result'; originalUri: string; generatedUri: string };

export default function DrawingScreen() {
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const [color, setColor] = useState('#1F2430');
  const [width, setWidth] = useState(11);
  const [tool, setTool] = useState<DrawingTool>('brush');
  const [hasContent, setHasContent] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [generation, setGeneration] = useState<GenerationState>({ phase: 'drawing' });
  const generationLockRef = useRef(false);

  const haptic = () => void Haptics.selectionAsync().catch(() => undefined);
  const selectTool = (nextTool: DrawingTool) => {
    haptic();
    setTool(nextTool);
  };

  const runGeneration = useCallback(async (originalBase64: string) => {
    if (generationLockRef.current) return;
    generationLockRef.current = true;
    const originalUri = `data:image/png;base64,${originalBase64}`;
    setGeneration({ phase: 'loading', originalUri });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);

    try {
      const result = await generateImage({ imageBase64: originalBase64 });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setGeneration({ phase: 'result', originalUri, generatedUri: `data:${result.mimeType};base64,${result.imageBase64}` });
    } catch {
      setGeneration({ phase: 'error', originalUri });
    } finally {
      generationLockRef.current = false;
    }
  }, []);

  const startGeneration = async () => {
    if (!hasContent || generationLockRef.current) return;
    const imageBase64 = await canvasRef.current?.makePngBase64();
    if (imageBase64) await runGeneration(imageBase64);
  };

  const drawAgain = () => {
    canvasRef.current?.clear();
    setGeneration({ phase: 'drawing' });
    setConfirmClear(false);
  };

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}><Text style={styles.logo}>✦ Dá Vida</Text></View>

        <View style={styles.content}>
          <View style={styles.canvasArea}>
            <View style={styles.canvasPaper}>
              <DrawingCanvas ref={canvasRef} color={color} width={width} tool={tool} disabled={generation.phase === 'loading'} onHasContentChange={setHasContent} />
              {!hasContent ? <View pointerEvents="none" style={styles.emptyHint}><Text style={styles.emptyHintIcon}>✎</Text><Text style={styles.emptyHintText}>Comece desenhando aqui</Text></View> : null}
            </View>
          </View>
          <View style={styles.toolsArea}>
            <DrawingToolbar
              color={color}
              width={width}
              tool={tool}
              hasContent={hasContent}
              onColorChange={(nextColor) => { haptic(); setTool('brush'); setColor(nextColor); }}
              onWidthChange={(nextWidth) => { haptic(); setWidth(nextWidth); }}
              onToolChange={selectTool}
              onUndo={() => { haptic(); canvasRef.current?.undo(); }}
              onClear={() => setConfirmClear(true)}
            />
          </View>
        </View>

        {confirmClear ? <View style={styles.clearPrompt} accessibilityLiveRegion="polite">
          <Text style={styles.clearText}>Apagar todo o desenho?</Text>
          <Pressable onPress={() => setConfirmClear(false)} accessibilityLabel="Cancelar limpar desenho" style={({ pressed }) => [styles.clearCancel, pressed && styles.pressed]}><Text style={styles.clearCancelText}>Cancelar</Text></Pressable>
          <Pressable onPress={drawAgain} accessibilityLabel="Apagar todo o desenho" style={({ pressed }) => [styles.clearDelete, pressed && styles.pressed]}><Text style={styles.clearDeleteText}>Apagar</Text></Pressable>
        </View> : null}

        <MagicLifeButton disabled={!hasContent || generation.phase === 'loading'} onPress={() => void startGeneration()} />

        {generation.phase === 'loading' ? <GenerationLoading originalUri={generation.originalUri} /> : null}
        {generation.phase === 'result' ? <GenerationResult originalUri={generation.originalUri} generatedUri={generation.generatedUri} onDrawAgain={drawAgain} /> : null}
        {generation.phase === 'error' ? <View style={styles.errorOverlay} accessibilityViewIsModal>
          <View style={styles.errorDoodle}><MagicDoodle name="star" size={104} /></View>
          <Text style={styles.errorTitle}>Ops! A magia não funcionou dessa vez.</Text>
          <Text style={styles.errorText}>Vamos tentar novamente?</Text>
          <Pressable onPress={() => void runGeneration(generation.originalUri.replace(/^data:image\/[^;]+;base64,/, ''))} accessibilityLabel="Tentar novamente" style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}><Text style={styles.retryText}>Tentar novamente</Text></Pressable>
          <Pressable onPress={() => setGeneration({ phase: 'drawing' })} accessibilityLabel="Voltar ao desenho" style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}><Text style={styles.backText}>Voltar ao desenho</Text></Pressable>
        </View> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9F7FF' },
  screen: { flex: 1, gap: 8, paddingHorizontal: 10, paddingBottom: 10 },
  header: { height: 34, alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 2 },
  logo: { color: '#49346F', fontSize: 20, fontWeight: '900', letterSpacing: -0.4 },
  content: { flex: 1, minHeight: 0, gap: 8 },
  canvasArea: { flex: 1, minHeight: 0 },
  canvasPaper: { flex: 1, minHeight: 0, position: 'relative' },
  emptyHint: { position: 'absolute', zIndex: 3, top: '45%', left: 0, right: 0, alignItems: 'center', opacity: 0.42 },
  emptyHintIcon: { color: '#8F7CAE', fontSize: 24, fontWeight: '800' },
  emptyHintText: { marginTop: 1, color: '#826D9C', fontSize: 13, fontWeight: '700' },
  toolsArea: { paddingHorizontal: 4, paddingVertical: 4, borderTopWidth: 1, borderTopColor: '#E8E0F2' },
  clearPrompt: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 12, borderRadius: 18, backgroundColor: '#FFF5E5', borderWidth: 1, borderColor: '#F9E4BA' },
  clearText: { flexGrow: 1, color: '#674B1F', fontWeight: '800' },
  clearCancel: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 12, backgroundColor: '#FFFFFF' },
  clearCancelText: { color: '#5D536F', fontWeight: '800' },
  clearDelete: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 12, backgroundColor: '#D95364' },
  clearDeleteText: { color: '#FFFFFF', fontWeight: '900' },
  errorOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 11, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32, backgroundColor: 'rgba(249, 247, 255, 0.97)' },
  errorDoodle: { marginBottom: 4 },
  errorTitle: { color: '#342B49', fontSize: 24, fontWeight: '900', textAlign: 'center', letterSpacing: -0.25 },
  errorText: { color: '#6A5E80', fontSize: 17, fontWeight: '700', textAlign: 'center' },
  retryButton: { minHeight: 54, minWidth: 220, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#7655C5', shadowColor: '#5C399D', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 4 },
  retryText: { color: '#FFFFFF', fontWeight: '900' },
  backButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  backText: { color: '#4B3879', fontWeight: '900' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
