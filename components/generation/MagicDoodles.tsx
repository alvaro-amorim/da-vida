import { StyleSheet, Text, View } from 'react-native';

export const DOODLE_NAMES = ['rocket', 'cat', 'flower', 'planet', 'castle', 'dinosaur', 'fish', 'iceCream', 'star'] as const;
export type DoodleName = (typeof DOODLE_NAMES)[number];

type MagicDoodleProps = { name: DoodleName; size?: number };

export function MagicDoodle({ name, size = 190 }: MagicDoodleProps) {
  return <View pointerEvents="none" style={[styles.canvas, { width: size, height: size, transform: [{ scale: size / 190 }] }]}>{renderDoodle(name)}</View>;
}

function renderDoodle(name: DoodleName) {
  switch (name) {
    case 'rocket': return <Rocket />;
    case 'cat': return <Cat />;
    case 'flower': return <Flower />;
    case 'planet': return <Planet />;
    case 'castle': return <Castle />;
    case 'dinosaur': return <Dinosaur />;
    case 'fish': return <Fish />;
    case 'iceCream': return <IceCream />;
    case 'star': return <Star />;
  }
}

function Face() { return <View style={styles.face}><View style={styles.eyes}><View style={styles.eye} /><View style={styles.eye} /></View><View style={styles.smile} /></View>; }

function Rocket() { return <View style={styles.center}><View style={styles.rocketFlame} /><View style={styles.rocket}><View style={styles.window} /><View style={styles.finLeft} /><View style={styles.finRight} /></View><Face /></View>; }
function Cat() { return <View style={styles.center}><View style={styles.catEarLeft} /><View style={styles.catEarRight} /><View style={styles.cat}><Face /><View style={styles.whiskerLeft} /><View style={styles.whiskerRight} /></View></View>; }
function Flower() { return <View style={styles.center}><View style={styles.stem} /><View style={styles.leafLeft} /><View style={styles.leafRight} /><View style={styles.petals}>{[0, 1, 2, 3, 4].map((item) => <View key={item} style={[styles.petal, { transform: [{ rotate: `${item * 72}deg` }, { translateY: -35 }] }]} />)}<View style={styles.flowerMiddle}><Face /></View></View></View>; }
function Planet() { return <View style={styles.center}><View style={styles.planet}><View style={styles.planetSpot} /><Face /></View><View style={styles.planetRing} /></View>; }
function Castle() { return <View style={styles.center}><View style={styles.castle}><View style={[styles.tower, styles.towerLeft]} /><View style={[styles.tower, styles.towerRight]} /><View style={styles.castleDoor} /><View style={styles.flag} /></View><Face /></View>; }
function Dinosaur() { return <View style={styles.center}><View style={styles.dino}><View style={styles.dinoTail} /><View style={styles.dinoSpot} /><Face /></View><View style={styles.spikes}>{[0, 1, 2].map((item) => <View key={item} style={styles.spike} />)}</View></View>; }
function Fish() { return <View style={styles.center}><View style={styles.fishTail} /><View style={styles.fish}><View style={styles.fishStripe} /><Face /></View><View style={styles.bubbleOne} /><View style={styles.bubbleTwo} /></View>; }
function IceCream() { return <View style={styles.center}><View style={styles.cone} /><View style={styles.iceCream}><View style={styles.cherry} /><Face /></View></View>; }
function Star() { return <View style={styles.center}><Text style={styles.starShape}>★</Text><View style={styles.starFace}><Face /></View></View>; }

const outline = { borderWidth: 4, borderColor: '#4D3A75' } as const;
const styles = StyleSheet.create({
  canvas: { alignSelf: 'center', position: 'relative', overflow: 'visible' },
  center: { position: 'absolute', width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  face: { position: 'absolute', alignItems: 'center', top: '54%', alignSelf: 'center' },
  eyes: { flexDirection: 'row', gap: 18 }, eye: { width: 7, height: 9, borderRadius: 5, backgroundColor: '#4D3A75' },
  smile: { width: 22, height: 11, marginTop: 7, borderBottomWidth: 3, borderColor: '#4D3A75', borderRadius: 14 },
  rocket: { width: 71, height: 116, marginTop: -13, borderTopLeftRadius: 54, borderTopRightRadius: 54, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, backgroundColor: '#A98BE8', ...outline },
  window: { width: 27, height: 27, alignSelf: 'center', marginTop: 27, borderRadius: 15, backgroundColor: '#8ED9F4', ...outline }, rocketFlame: { position: 'absolute', bottom: 14, width: 36, height: 45, borderRadius: 22, backgroundColor: '#FFD368', ...outline },
  finLeft: { position: 'absolute', left: -25, bottom: 2, width: 28, height: 41, borderTopLeftRadius: 25, backgroundColor: '#F48EAE', ...outline }, finRight: { position: 'absolute', right: -25, bottom: 2, width: 28, height: 41, borderTopRightRadius: 25, backgroundColor: '#F48EAE', ...outline },
  cat: { width: 116, height: 108, borderRadius: 54, marginTop: 18, backgroundColor: '#FFD9A6', ...outline }, catEarLeft: { position: 'absolute', top: 23, left: 41, width: 47, height: 47, backgroundColor: '#F48EAE', transform: [{ rotate: '45deg' }], ...outline }, catEarRight: { position: 'absolute', top: 23, right: 41, width: 47, height: 47, backgroundColor: '#F48EAE', transform: [{ rotate: '45deg' }], ...outline }, whiskerLeft: { position: 'absolute', left: -27, top: 67, width: 37, height: 3, backgroundColor: '#4D3A75', transform: [{ rotate: '8deg' }] }, whiskerRight: { position: 'absolute', right: -27, top: 67, width: 37, height: 3, backgroundColor: '#4D3A75', transform: [{ rotate: '-8deg' }] },
  stem: { position: 'absolute', top: 102, width: 10, height: 71, borderRadius: 6, backgroundColor: '#72BD8B', ...outline }, leafLeft: { position: 'absolute', top: 129, left: 55, width: 39, height: 22, borderTopLeftRadius: 23, borderBottomRightRadius: 23, backgroundColor: '#80CEA1', ...outline }, leafRight: { position: 'absolute', top: 142, right: 48, width: 39, height: 22, borderTopRightRadius: 23, borderBottomLeftRadius: 23, backgroundColor: '#80CEA1', ...outline }, petals: { width: 114, height: 114, alignItems: 'center', justifyContent: 'center' }, petal: { position: 'absolute', width: 48, height: 58, borderRadius: 29, backgroundColor: '#F48EAE', ...outline }, flowerMiddle: { width: 57, height: 57, borderRadius: 29, backgroundColor: '#FFD368', ...outline },
  planet: { width: 116, height: 116, borderRadius: 60, backgroundColor: '#8ED9F4', ...outline }, planetSpot: { position: 'absolute', top: 25, right: 23, width: 26, height: 16, borderRadius: 12, backgroundColor: '#65B6D3' }, planetRing: { position: 'absolute', width: 163, height: 51, borderRadius: 50, borderWidth: 10, borderColor: '#F48EAE', transform: [{ rotate: '-16deg' }] },
  castle: { width: 122, height: 83, marginTop: 35, backgroundColor: '#BCA0ED', borderTopLeftRadius: 10, borderTopRightRadius: 10, ...outline }, tower: { position: 'absolute', top: -45, width: 35, height: 55, backgroundColor: '#BCA0ED', ...outline }, towerLeft: { left: 8 }, towerRight: { right: 8 }, castleDoor: { position: 'absolute', bottom: 0, alignSelf: 'center', width: 29, height: 39, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: '#FFD368', ...outline }, flag: { position: 'absolute', top: -69, left: 57, width: 28, height: 20, backgroundColor: '#F48EAE', ...outline },
  dino: { width: 131, height: 91, borderRadius: 47, marginTop: 27, backgroundColor: '#80CEA1', ...outline }, dinoTail: { position: 'absolute', left: -30, bottom: 3, width: 57, height: 38, borderTopLeftRadius: 32, borderBottomLeftRadius: 32, backgroundColor: '#80CEA1', ...outline }, dinoSpot: { position: 'absolute', top: 23, left: 23, width: 18, height: 18, borderRadius: 10, backgroundColor: '#FFD368' }, spikes: { position: 'absolute', top: 40, flexDirection: 'row', gap: 3 }, spike: { width: 19, height: 27, backgroundColor: '#FFD368', transform: [{ rotate: '45deg' }], ...outline },
  fish: { width: 129, height: 84, borderRadius: 50, marginLeft: -11, backgroundColor: '#8ED9F4', ...outline }, fishTail: { position: 'absolute', left: 23, width: 49, height: 54, backgroundColor: '#F48EAE', transform: [{ rotate: '45deg' }], ...outline }, fishStripe: { position: 'absolute', right: 21, top: 0, width: 18, height: 76, backgroundColor: '#BCA0ED', borderRadius: 12 }, bubbleOne: { position: 'absolute', top: 36, right: 12, width: 11, height: 11, borderRadius: 6, backgroundColor: '#BCA0ED' }, bubbleTwo: { position: 'absolute', top: 18, right: 28, width: 7, height: 7, borderRadius: 4, backgroundColor: '#F48EAE' },
  cone: { position: 'absolute', top: 101, width: 61, height: 73, backgroundColor: '#D89B58', borderBottomLeftRadius: 31, borderBottomRightRadius: 31, transform: [{ rotate: '45deg' }], ...outline }, iceCream: { width: 101, height: 95, borderRadius: 50, marginTop: -29, backgroundColor: '#F48EAE', ...outline }, cherry: { position: 'absolute', top: -13, alignSelf: 'center', width: 21, height: 21, borderRadius: 12, backgroundColor: '#80CEA1', ...outline },
  starShape: { color: '#FFD368', fontSize: 166, lineHeight: 180, textShadowColor: '#4D3A75', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 }, starFace: { position: 'absolute', top: 60, alignSelf: 'center', width: 70, height: 70 },
});
