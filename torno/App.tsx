import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { MainScreen } from './src/components/MainScreen';
import { useSimulator } from './src/state/useSimulator';
import { colors } from './src/theme';

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1600);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <Pressable style={styles.splash} onPress={onDone}>
      <Text style={styles.splashTitle}>CNC LATHE SIMULATOR</Text>
      <Text style={styles.splashSub}>Torno · código G ISO · Expo Go</Text>
      <Text style={styles.splashHint}>tocar para continuar</Text>
    </Pressable>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  const sim = useSimulator();

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {splash ? <Splash onDone={() => setSplash(false)} /> : <MainScreen sim={sim} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  splash: {
    flex: 1,
    backgroundColor: '#071018',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: { color: '#9ad4ff', fontSize: 28, fontWeight: '800', letterSpacing: 2 },
  splashSub: { color: '#7a93a8', marginTop: 10, fontSize: 14 },
  splashHint: { color: '#3a5a70', marginTop: 28, fontSize: 12 },
});
