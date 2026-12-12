import { useMemo } from 'react';
import { View } from 'react-native';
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

  return (
    <View style={{ flex: 1 }}>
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

        {viewMode === 'machine' ? (
          <G>
            <Rect x={-wp.length - 70} y={-55} width={200} height={110} rx={4} fill="#d8dde3" opacity={0.15} />
            <Rect x={-30} y={-18} width={48} height={36} rx={2} fill="#222" opacity={0.5} />
          </G>
        ) : null}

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
    </View>
  );
}
