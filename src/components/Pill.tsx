import React from 'react';
import { View, Text } from 'react-native';

interface Props {
  label: string;
  fg: string;
  bg: string;
}

export default function Pill({ label, fg, bg }: Props) {
  return (
    <View
      style={{
        backgroundColor: bg,
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 3,
        alignSelf: 'flex-start',
      }}>
      <Text style={{ color: fg, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
