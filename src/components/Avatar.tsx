import React from 'react';
import { View, Text } from 'react-native';
import { colors } from '../colors';

interface Props {
  name: string;
  color: string;
  size?: number;
  ring?: boolean; // story ring
  active?: boolean; // coloured ring when selected
}

const initialsOf = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0].charAt(0);
  const second = parts.length > 1 ? parts[1].charAt(0) : '';
  return (first + second).toUpperCase();
};

export default function Avatar({ name, color, size = 40, ring = false, active = false }: Props) {
  const inner = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.38 }}>
        {initialsOf(name)}
      </Text>
    </View>
  );
  if (!ring) return inner;
  const outer = size + 10;
  return (
    <View
      style={{
        width: outer,
        height: outer,
        borderRadius: outer / 2,
        borderWidth: 2.5,
        borderColor: active ? color : colors.line,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {inner}
    </View>
  );
}
