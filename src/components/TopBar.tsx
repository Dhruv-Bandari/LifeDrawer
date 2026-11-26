import React from 'react';
import { StyleSheet } from 'react-native';
import { Appbar } from 'react-native-paper';
import { colors } from '../colors';

interface Props {
  title: string;
  onBack?: () => void;
  children?: React.ReactNode;
}

export default function TopBar({ title, onBack, children }: Props) {
  return (
    <Appbar.Header style={s.bar}>
      {onBack ? <Appbar.BackAction onPress={onBack} /> : null}
      <Appbar.Content title={title} titleStyle={s.title} />
      {children}
    </Appbar.Header>
  );
}

const s = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    elevation: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  title: { fontWeight: '800', fontSize: 20 },
});
