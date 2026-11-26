import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../colors';
import { kindLabel } from '../config/documentTypes';
import { Person, VaultDoc } from '../types';
import { daysUntil, expiryLabel, formatDate, urgencyFor } from '../utils/dates';
import { urgencyStyle } from '../ui/status';
import Avatar from './Avatar';
import Pill from './Pill';
import PressableScale from './PressableScale';

interface Props {
  doc: VaultDoc;
  person?: Person;
  onPress: () => void;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function DocCard({ doc, person, onPress }: Props) {
  const days = doc.expiryDate != null ? daysUntil(doc.expiryDate) : null;
  const style = days != null ? urgencyStyle[urgencyFor(days)] : null;

  return (
    <PressableScale onPress={onPress} style={s.card} accessibilityLabel={`Open ${doc.title}`}>
      <View style={s.row}>
        <Avatar name={person?.name ?? '?'} color={person?.color ?? colors.muted} size={36} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={s.person}>{person?.name ?? 'Unassigned'}</Text>
          <Text style={s.meta}>
            {kindLabel(doc.kind)} - {cap(doc.category)}
          </Text>
        </View>
        {days != null && style && <Pill label={expiryLabel(days)} fg={style.fg} bg={style.bg} />}
      </View>
      <Text style={s.title}>
        {doc.fileUri ? '📎 ' : ''}
        {doc.title}
      </Text>
      {!!doc.notes && (
        <Text numberOfLines={2} style={s.notes}>
          {doc.notes}
        </Text>
      )}
      <Text style={s.date}>Added {formatDate(doc.createdAt)}</Text>
    </PressableScale>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  person: { fontWeight: '700', color: colors.ink },
  meta: { fontSize: 12, color: colors.muted },
  title: { marginTop: 10, fontSize: 16, fontWeight: '700', color: colors.ink },
  notes: { marginTop: 4, color: colors.muted },
  date: { marginTop: 8, fontSize: 11, color: colors.muted },
});
