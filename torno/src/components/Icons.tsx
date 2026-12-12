import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

type Props = { name: string; size?: number; color?: string };

/** Line icons in the style of the reference lathe cabin. */
export function Glyph({ name, size = 20, color = '#d7e8f2' }: Props) {
  const s = { width: size, height: size, viewBox: '0 0 24 24' };
  const sw = 1.6;
  switch (name) {
    case 'menu':
      return (
        <Svg {...s}>
          <Line x1="4" y1="7" x2="20" y2="7" stroke={color} strokeWidth={sw} />
          <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={sw} />
          <Line x1="4" y1="17" x2="20" y2="17" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'xz':
      return (
        <Svg {...s}>
          <Path d="M4 16 L8 8 H16 L20 16 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Line x1="8" y1="12" x2="16" y2="12" stroke={color} strokeWidth={sw} />
          <Line x1="6" y1="16" x2="18" y2="8" stroke={color} strokeWidth={1} />
        </Svg>
      );
    case 'side':
      return (
        <Svg {...s}>
          <Rect x="3" y="8" width="6" height="8" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M9 10 H18 V14 H9" stroke={color} strokeWidth={sw} fill="none" />
          <Line x1="18" y1="9" x2="21" y2="9" stroke={color} strokeWidth={sw} />
          <Line x1="18" y1="15" x2="21" y2="15" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'machine':
      return (
        <Svg {...s}>
          <Path d="M4 18 V8 L8 5 H18 L20 8 V18 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Rect x="8" y="10" width="5" height="4" stroke={color} strokeWidth={1.2} fill="none" />
          <Line x1="15" y1="12" x2="18" y2="12" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'cam':
      return (
        <Svg {...s}>
          <Rect x="3" y="7" width="14" height="10" rx="1.5" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M17 11 L21 8 V16 L17 13" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'path':
      return (
        <Svg {...s}>
          <Path d="M4 16 C8 16 8 8 12 8 S16 16 20 8" stroke={color} strokeWidth={sw} fill="none" />
          <Circle cx="20" cy="8" r="1.6" fill={color} />
        </Svg>
      );
    case 'reset':
      return (
        <Svg {...s}>
          <Path d="M6 12 A6 6 0 1 1 8 17" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M5 8 V12 H9" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'axes':
      return (
        <Svg {...s}>
          <Line x1="5" y1="19" x2="5" y2="6" stroke={color} strokeWidth={sw} />
          <Line x1="5" y1="19" x2="19" y2="19" stroke={color} strokeWidth={sw} />
          <Line x1="5" y1="19" x2="14" y2="10" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'tools':
      return (
        <Svg {...s}>
          <Path d="M14 4 L20 10 L12 18 L8 14 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Line x1="4" y1="20" x2="11" y2="13" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'gear':
      return (
        <Svg {...s}>
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={sw} fill="none" />
          <Path
            d="M12 3 V6 M12 18 V21 M3 12 H6 M18 12 H21 M5.5 5.5 L7.6 7.6 M16.4 16.4 L18.5 18.5 M18.5 5.5 L16.4 7.6 M7.6 16.4 L5.5 18.5"
            stroke={color}
            strokeWidth={sw}
          />
        </Svg>
      );
    case 'door':
      return (
        <Svg {...s}>
          <Rect x="3" y="4" width="8" height="16" stroke={color} strokeWidth={sw} fill="none" />
          <Rect x="13" y="4" width="8" height="16" stroke={color} strokeWidth={sw} fill="none" />
          <Circle cx="9" cy="12" r="0.8" fill={color} />
          <Circle cx="15" cy="12" r="0.8" fill={color} />
        </Svg>
      );
    case 'coolant':
      return (
        <Svg {...s}>
          <Path d="M6 4 H14 V8 C18 10 18 14 14 16 V20 H6 V16 C4 14 4 10 6 8 Z" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'play':
      return (
        <Svg {...s}>
          <Path d="M8 5 L19 12 L8 19 Z" fill={color} />
        </Svg>
      );
    case 'pause':
      return (
        <Svg {...s}>
          <Rect x="6" y="5" width="4" height="14" fill={color} />
          <Rect x="14" y="5" width="4" height="14" fill={color} />
        </Svg>
      );
    case 'stop':
      return (
        <Svg {...s}>
          <Rect x="6" y="6" width="12" height="12" fill={color} />
        </Svg>
      );
    case 'shot':
      return (
        <Svg {...s}>
          <Path d="M4 8 H8 L10 6 H16 L18 8 H20 V18 H4 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Circle cx="12" cy="13" r="3" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'speaker':
      return (
        <Svg {...s}>
          <Path d="M4 10 H8 L13 6 V18 L8 14 H4 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M16 9 C18 10 18 14 16 15" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M18 7 C21 9 21 15 18 17" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'file':
      return (
        <Svg {...s}>
          <Path d="M7 3 H14 L18 7 V21 H7 Z" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'open':
      return (
        <Svg {...s}>
          <Path d="M6 4 H12 L14 6 H20 V20 H6 Z" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'save':
      return (
        <Svg {...s}>
          <Path d="M5 4 H16 L20 8 V20 H5 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Rect x="8" y="4" width="6" height="5" stroke={color} strokeWidth={1.2} fill="none" />
        </Svg>
      );
    case 'keyb':
      return (
        <Svg {...s}>
          <Rect x="3" y="6" width="18" height="12" rx="1" stroke={color} strokeWidth={sw} fill="none" />
          <Line x1="6" y1="10" x2="6" y2="10" stroke={color} strokeWidth={2} />
          <Line x1="10" y1="10" x2="10" y2="10" stroke={color} strokeWidth={2} />
          <Line x1="14" y1="10" x2="14" y2="10" stroke={color} strokeWidth={2} />
          <Line x1="7" y1="14" x2="17" y2="14" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'close':
      return (
        <Svg {...s}>
          <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth={2} />
          <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth={2} />
        </Svg>
      );
    case 'cyl':
      return (
        <Svg {...s}>
          <Path d="M7 6 H17 V18 H7 Z" stroke={color} strokeWidth={sw} fill="none" />
          <Path d="M7 6 C7 9 17 9 17 6" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    case 'calc':
      return (
        <Svg {...s}>
          <Rect x="5" y="3" width="14" height="18" rx="1" stroke={color} strokeWidth={sw} fill="none" />
          <Line x1="8" y1="8" x2="16" y2="8" stroke={color} strokeWidth={sw} />
        </Svg>
      );
    case 'book':
      return (
        <Svg {...s}>
          <Path d="M5 5 H12 V19 H5 Z M12 5 H19 V19 H12 Z" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
    default:
      return (
        <Svg {...s}>
          <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth={sw} fill="none" />
        </Svg>
      );
  }
}
