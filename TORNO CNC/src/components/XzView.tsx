import { useMemo, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { profilePath } from '../engine/material';
import { HOME } from '../engine/latheSim';
import { colors } from '../theme';
import type { SimApi } from '../state/useSimulator';

export function XzView({ sim }: { sim: SimApi }) {
  const { wp, pos, trail, stock, viewMode } = sim;
  const vb = useMemo(() => {
    const pad = 40;
    const zMin = -wp.length - 55;
    const zMax = 55;
    const xMax = Math.max(wp.diameter / 2 + 25, 40);
    return `${zMin - pad} ${-xMax - pad} ${zMax - zMin + pad * 2} ${xMax * 2 + pad * 2}`;
  }, [wp]);

  const pathD = useMemo(() => profilePath(stock, wp), [stock, wp]);
  const toolR = pos.x / 2;
  const far = Math.abs(pos.x - HOME.x) > 80 || Math.abs(pos.z - HOME.z) > 80;
  const camRef = useRef(sim.camera);
  camRef.current = sim.camera;
  const pinch = useRef({ dist: 0, zoom: 1 });
  const drag = useRef({ x: 0, y: 0 });
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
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
          if (pinch.current.dist > 8) {
            const zoom = Math.min(5, Math.max(0.55, pinch.current.zoom * (dist / pinch.current.dist)));
            sim.setCamera((c) => ({ ...c, zoom }));
          }
        } else {
          sim.setCamera((c) => ({ ...c, x: drag.current.x + g.dx, y: drag.current.y + g.dy }));
        }
      },
    })
  ).current;

  return (
    <View style={{ flex: 1, overflow: 'hidden' }} {...responder.panHandlers}>
      <View style={{ flex: 1, transform: [{ translateX: sim.camera.x }, { translateY: sim.camera.y }, { scale: sim.camera.zoom }] }}>
      {viewMode === 'machine' ? <MachineScene wp={wp} /> : viewMode === 'close' ? <CloseScene wp={wp} pos={pos} pathD={pathD} /> : (
      <Svg width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMid meet">
        {Array.from({ length: 28 }).map((_, i) => (
          <Line
            key={`h${i}`}
            x1={-240}
            y1={-90 + i * 7}
            x2={90}
            y2={-90 + i * 7}
            stroke="#243140"
            strokeWidth={0.35}
          />
        ))}
        {Array.from({ length: 48 }).map((_, i) => (
          <Line
            key={`v${i}`}
            x1={-240 + i * 7}
            y1={-100}
            x2={-240 + i * 7}
            y2={100}
            stroke="#243140"
            strokeWidth={0.35}
          />
        ))}

        <Rect x={-wp.length - 52} y={-34} width={22} height={22} fill="#7a7a7a" />
        <Rect x={-wp.length - 52} y={12} width={22} height={22} fill="#6a6a6a" />
        <Rect x={-wp.length - 34} y={-26} width={16} height={16} fill="#9a9a9a" />
        <Rect x={-wp.length - 34} y={10} width={16} height={16} fill="#8d8d8d" />
        <Rect x={-wp.length - 22} y={-8} width={8} height={16} fill="#5e5e5e" />

        <Path d={pathD} fill={colors.stock} opacity={0.92} stroke="#1a6a70" strokeWidth={0.4} />
        <Line x1={-wp.length - 10} y1={0} x2={40} y2={0} stroke="#ffffff22" strokeWidth={0.4} strokeDasharray="2 2" />

        {trail.length > 1
          ? trail.map((p, i) => {
              if (i === 0) return null;
              const a = trail[i - 1];
              return (
                <Line
                  key={i}
                  x1={a.z}
                  y1={a.x / 2}
                  x2={p.z}
                  y2={p.x / 2}
                  stroke={p.rapid ? '#f0c05088' : '#4dff88'}
                  strokeWidth={0.5}
                />
              );
            })
          : null}

        {!far ? (
          <G>
            <Polygon
              points={`${pos.z},${toolR} ${pos.z + 8},${toolR + 4} ${pos.z + 8},${toolR - 4}`}
              fill={colors.tool}
              stroke="#0d3"
              strokeWidth={0.3}
            />
            <Circle cx={pos.z} cy={toolR} r={0.8} fill="#fff" />
          </G>
        ) : null}

        <Line x1={0} y1={0} x2={0} y2={-32} stroke={colors.red} strokeWidth={0.7} />
        <Polygon points="0,-32 -1.5,-27 1.5,-27" fill={colors.red} />
        <SvgText x={2} y={-28} fill={colors.red} fontSize={5} fontWeight="bold">
          X
        </SvgText>
        <Line x1={0} y1={0} x2={36} y2={0} stroke={colors.blue} strokeWidth={0.7} />
        <Polygon points="36,0 31,-1.5 31,1.5" fill={colors.blue} />
        <SvgText x={32} y={-3} fill={colors.cyan} fontSize={5} fontWeight="bold">
          Z
        </SvgText>
        <Circle cx={0} cy={0} r={1.1} fill="#dfe8f0" />
      </Svg>
      )}
      </View>
    </View>
  );
}

function MachineScene({ wp }: { wp: { length: number; diameter: number } }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid meet">
      <Rect x="0" y="0" width="360" height="220" fill="#1a2836" />
      <Rect x="36" y="28" width="250" height="150" fill="#f2f4f6" />
      <Rect x="36" y="138" width="250" height="40" fill="#1b1b1b" />
      <Rect x="48" y="40" width="78" height="62" fill="#d5dde4" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Line key={i} x1={48 + i * 20} y1="40" x2={48 + i * 20} y2="102" stroke="#9aabba" strokeWidth="1" />
      ))}
      <Circle cx="168" cy="108" r="26" fill="#c5ccd2" />
      <Circle cx="168" cy="108" r="10" fill="#8d969e" />
      <Rect x="190" y="100" width={Math.min(70, wp.length * 0.45)} height={Math.max(10, wp.diameter * 0.28)} fill="#7a4ea8" />
      <Path d="M210 48 C230 40 236 70 248 62 C258 56 250 90 236 96" stroke="#2f6bff" strokeWidth="4" fill="none" />
      <Rect x="230" y="48" width="46" height="58" rx="2" fill="#2c3136" />
      <Rect x="236" y="54" width="34" height="22" fill="#143044" />
      <Rect x="286" y="118" width="22" height="10" rx="2" fill="#222" />
      <SvgText x="70" y="168" fill="#111" fontSize="11">LOKOTRONIC</SvgText>
      <Line x1="214" y1="108" x2="214" y2="78" stroke="#e23b3b" strokeWidth="1.4" />
      <Line x1="214" y1="108" x2="248" y2="108" stroke="#3d7dff" strokeWidth="1.4" />
      <SvgText x="206" y="74" fill="#e23b3b" fontSize="9">X</SvgText>
      <SvgText x="250" y="104" fill="#7ec8ff" fontSize="9">Z</SvgText>
    </Svg>
  );
}

function CloseScene({ wp, pos, pathD }: { wp: { length: number; diameter: number }; pos: { x: number; z: number }; pathD: string }) {
  const scale = 1.15;
  return (
    <Svg width="100%" height="100%" viewBox="-40 -90 220 180" preserveAspectRatio="xMidYMid meet">
      {Array.from({ length: 14 }).map((_, i) => (
        <Line key={`h${i}`} x1="-40" y1={-80 + i * 12} x2="180" y2={-80 + i * 12} stroke="#243140" strokeWidth="0.6" />
      ))}
      <Rect x={-wp.length * scale - 28} y={-36} width="22" height="22" fill="#9a9a9a" />
      <Rect x={-wp.length * scale - 28} y="14" width="22" height="22" fill="#7a7a7a" />
      <Rect x={-wp.length * scale - 10} y={-18} width="16" height="36" fill="#d0d4d8" />
      <Circle cx={-wp.length * scale - 2} cy="0" r="16" fill="#eceff2" />
      <G transform={`scale(${scale})`}>
        <Path d={pathD} fill="#7a4ea8" stroke="#4a2d68" strokeWidth="0.4" />
      </G>
      <Path d="M-10 -70 C 20 -78 30 -40 8 -28" stroke="#2f6bff" strokeWidth="5" fill="none" />
      <Circle cx="8" cy="-28" r="3" fill="#ff7a1a" />
      <Polygon points={`${pos.z},${pos.x / 2} ${pos.z + 10},${pos.x / 2 + 5} ${pos.z + 10},${pos.x / 2 - 5}`} fill="#3ecf8e" />
      <Line x1="0" y1="0" x2="0" y2="-40" stroke="#e23b3b" strokeWidth="1.2" />
      <Line x1="0" y1="0" x2="46" y2="0" stroke="#3d7dff" strokeWidth="1.2" />
      <SvgText x="4" y="-34" fill="#e23b3b" fontSize="8">X</SvgText>
      <SvgText x="40" y="-4" fill="#7ec8ff" fontSize="8">Z</SvgText>
      <Circle cx="0" cy="0" r="2" fill="#fff" />
    </Svg>
  );
}
