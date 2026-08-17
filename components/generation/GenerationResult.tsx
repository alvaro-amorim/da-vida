import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

type GenerationResultProps = {
  originalUri: string;
  generatedUri: string;
  onDrawAgain: () => void;
};

type LocalImage = {
  base64: string;
  extension: 'png' | 'jpg';
};

function imageFromDataUri(uri: string): LocalImage {
  const dataUri = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/=]+)$/i.exec(uri);
  if (dataUri) {
    return { base64: dataUri[2], extension: dataUri[1].toLowerCase() === 'image/png' ? 'png' : 'jpg' };
  }
  if (uri.startsWith('iVBORw0KGgo')) return { base64: uri, extension: 'png' };
  if (uri.startsWith('/9j/')) return { base64: uri, extension: 'jpg' };
  throw new Error('The generated image is not a supported PNG or JPEG data URI.');
}

export function GenerationResult({ originalUri, generatedUri, onDrawAgain }: GenerationResultProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const reveal = useRef(new Animated.Value(0)).current;
  const imageFade = useRef(new Animated.Value(1)).current;
  const imageUri = showOriginal ? originalUri : generatedUri;

  useEffect(() => {
    Animated.spring(reveal, { toValue: 1, friction: 8, tension: 65, useNativeDriver: true }).start();
  }, [reveal]);

  const selectImage = (original: boolean) => {
    if (original === showOriginal) return;
    Animated.timing(imageFade, { toValue: 0.3, duration: 110, useNativeDriver: true }).start(() => {
      setShowOriginal(original);
      Animated.timing(imageFade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  };

  const saveImage = async () => {
    setSaveMessage(null);
    const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

    try {
      if (Platform.OS === 'web') {
        setSaveMessage('Abra a imagem e use as opções do navegador para salvar.');
        return;
      }

      if (!isExpoGo) {
        const permission = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
        if (!permission.granted) {
          setSaveMessage('Precisamos da sua permissão para salvar o desenho.');
          return;
        }
      }

      if (!FileSystem.cacheDirectory) {
        throw new Error('The cache directory is unavailable.');
      }

      const image = imageFromDataUri(generatedUri);
      const fileUri = `${FileSystem.cacheDirectory}da-vida-${Date.now()}.${image.extension}`;
      await FileSystem.writeAsStringAsync(fileUri, image.base64, { encoding: FileSystem.EncodingType.Base64 });
      await MediaLibrary.createAssetAsync(fileUri);
      setSaveMessage('Imagem salva na galeria! ✨');
    } catch (error) {
      console.error('Unable to save generated image:', error);
      if (isExpoGo) {
        setSaveMessage('No Expo Go, use uma versão de desenvolvimento para salvar na galeria.');
        return;
      }
      setSaveMessage('Não foi possível salvar agora.');
    }
  };

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Animated.View style={[styles.content, { opacity: reveal, transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}>
        <View style={styles.titleRow}><View style={styles.titleSparkle}><Text style={styles.titleSparkleText}>✦</Text></View><Text style={styles.title}>Seu desenho ganhou vida!</Text></View>
        <View style={styles.segmented} accessibilityRole="tablist">
          <Segment label="Meu desenho" selected={showOriginal} onPress={() => selectImage(true)} />
          <Segment label="Com vida" selected={!showOriginal} onPress={() => selectImage(false)} />
        </View>
        <View style={styles.imageFrame}>
          <View pointerEvents="none" style={[styles.cornerSparkle, styles.cornerOne]}><Text style={styles.cornerText}>✦</Text></View>
          <View pointerEvents="none" style={[styles.cornerSparkle, styles.cornerTwo]}><Text style={styles.cornerText}>✧</Text></View>
          <Animated.View style={[styles.imageWrap, { opacity: imageFade }]}>
            <Image source={{ uri: imageUri }} resizeMode="contain" style={styles.image} accessibilityLabel={showOriginal ? 'Seu desenho original' : 'Seu desenho com vida'} />
          </Animated.View>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={saveImage} accessibilityLabel="Salvar imagem na galeria" style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}><Text style={styles.secondaryText}>Salvar imagem</Text></Pressable>
          <Pressable onPress={onDrawAgain} accessibilityLabel="Desenhar novamente" style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}><Text style={styles.primaryText}>Desenhar novamente</Text></Pressable>
        </View>
        {saveMessage ? <Text style={styles.saveMessage} accessibilityLiveRegion="polite">{saveMessage}</Text> : null}
      </Animated.View>
    </View>
  );
}

function Segment({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected }} style={({ pressed }) => [styles.segment, selected && styles.segmentSelected, pressed && styles.segmentPressed]}><Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 10, padding: 18, backgroundColor: '#F9F7FF' },
  content: { flex: 1, gap: 15, alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 7 },
  titleSparkle: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#EFE5FF' },
  titleSparkleText: { color: '#7655C5', fontSize: 20, fontWeight: '900' },
  title: { flexShrink: 1, color: '#342B49', fontSize: 23, fontWeight: '900', textAlign: 'center', letterSpacing: -0.35 },
  segmented: { flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: '#EAE5F6', borderWidth: 1, borderColor: '#E1D9F0' },
  segment: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 17, borderRadius: 14 },
  segmentSelected: { backgroundColor: '#FFFFFF', shadowColor: '#5C487D', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 },
  segmentPressed: { opacity: 0.75 },
  segmentText: { color: '#6D6381', fontWeight: '800' },
  segmentTextSelected: { color: '#4B3879' },
  imageFrame: { flex: 1, alignSelf: 'stretch', minHeight: 220, overflow: 'hidden', borderRadius: 30, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#E5DDF4', shadowColor: '#5D438B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 14, elevation: 5 },
  imageWrap: { flex: 1 },
  image: { width: '100%', height: '100%' },
  cornerSparkle: { position: 'absolute', zIndex: 2, width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#F9F7FF' },
  cornerOne: { top: 12, left: 12 },
  cornerTwo: { right: 12, bottom: 12 },
  cornerText: { color: '#A987E4', fontSize: 17, fontWeight: '900' },
  actions: { width: '100%', flexDirection: 'row', gap: 10 },
  primaryButton: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#7655C5', paddingHorizontal: 10, shadowColor: '#5C399D', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.16, shadowRadius: 8, elevation: 4 },
  secondaryButton: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#EFEAF8', paddingHorizontal: 10, borderWidth: 1, borderColor: '#E2DAF1' },
  primaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', textAlign: 'center' },
  secondaryText: { color: '#4B3879', fontSize: 14, fontWeight: '900', textAlign: 'center' },
  saveMessage: { color: '#5F5673', fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
