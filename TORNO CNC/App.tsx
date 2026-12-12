import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { MainScreen } from './src/components/MainScreen';
import { useSimulator } from './src/state/useSimulator';
import { colors } from './src/theme';

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <Pressable style={styles.splash} onPress={onDone}>
      <Image source={require('./assets/lathe-splash.jpg')} style={styles.splashImg} resizeMode="contain" />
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
  splash: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  splashImg: { width: '100%', height: '100%' },
});
