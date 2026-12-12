import { useRef } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { LatheView, type GfxStats } from './LatheGL';
import type { SimApi } from '../state/useSimulator';

export function XzView({ sim, onStats }: { sim: SimApi; onStats?: (s: GfxStats) => void }) {
  const simRef = useRef(sim);
  simRef.current = sim;
  const statsRef = useRef(onStats);
  statsRef.current = onStats;
  const camRef = useRef(sim.camera);
  camRef.current = sim.camera;
  const pinch = useRef({ dist: 0, zoom: 1 });
  const drag = useRef({ x: 0, y: 0 });
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const t = e.nativeEvent.touches;
        pinch.current.zoom = camRef.current.zoom;
        drag.current = { x: camRef.current.x, y: camRef.current.y };
        pinch.current.dist = t.length >= 2 ? Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY) : 0;
      },
      onPanResponderMove: (e, g) => {
        const t = e.nativeEvent.touches;
        if (t.length >= 2) {
          const dist = Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
          if (pinch.current.dist < 8) {
            pinch.current.dist = dist;
            pinch.current.zoom = camRef.current.zoom;
            return;
          }
          const zoom = Math.min(6, Math.max(0.15, pinch.current.zoom * (dist / pinch.current.dist)));
          sim.setCamera((c) => ({ ...c, zoom }));
          return;
        }
        sim.setCamera((c) => ({ ...c, x: drag.current.x + g.dx, y: drag.current.y + g.dy }));
      },
      onPanResponderRelease: () => {
        pinch.current.dist = 0;
      },
    })
  ).current;

  return (
    <View style={styles.stage}>
      <LatheView simRef={simRef} statsRef={statsRef} />
      <View style={StyleSheet.absoluteFill} {...responder.panHandlers} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1 },
});
