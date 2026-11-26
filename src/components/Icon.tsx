import React from 'react';
import Svg, { G, Path, Polyline, Circle, Line, Rect } from 'react-native-svg';

interface Props {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

// Simple line icons (24x24 grid), drawn with react-native-svg.
export default function Icon({ name, size = 24, color = '#111', strokeWidth = 1.8 }: Props) {
  let shapes: React.ReactNode;
  switch (name) {
    case 'home':
      shapes = (
        <>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </>
      );
      break;
    case 'packs':
      shapes = (
        <>
          <Path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <Rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <Polyline points="9 14 11 16 15 12" />
        </>
      );
      break;
    case 'bell':
      shapes = (
        <>
          <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </>
      );
      break;
    case 'user':
      shapes = (
        <>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </>
      );
      break;
    case 'plus':
      shapes = (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" />
          <Line x1="5" y1="12" x2="19" y2="12" />
        </>
      );
      break;
    case 'arrow-left':
      shapes = (
        <>
          <Line x1="19" y1="12" x2="5" y2="12" />
          <Polyline points="12 19 5 12 12 5" />
        </>
      );
      break;
    case 'check':
      shapes = <Polyline points="20 6 9 17 4 12" />;
      break;
    case 'close':
      shapes = (
        <>
          <Line x1="18" y1="6" x2="6" y2="18" />
          <Line x1="6" y1="6" x2="18" y2="18" />
        </>
      );
      break;
    default:
      shapes = <Circle cx="12" cy="12" r="2" />;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round">
        {shapes}
      </G>
    </Svg>
  );
}
