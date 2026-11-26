import React, { useMemo } from 'react';
import { View, SectionList, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../colors';
import { kindLabel } from '../config/documentTypes';
import { useVault } from '../store/VaultContext';
import { daysUntil, expiryLabel, formatDate, urgencyFor } from '../utils/dates';
import { groupReminders } from '../utils/reminders';
import { urgencyStyle } from '../ui/status';
import Avatar from '../components/Avatar';
import PressableScale from '../components/PressableScale';
import TopBar from '../components/TopBar';

export default function RemindersScreen({ navigation }: any) {
  const { docs, people } = useVault();
  const sections = useMemo(() => groupReminders(docs), [docs]);
  const peopleById = useMemo(() => new Map(people.map(p => [p.id, p])), [people]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Reminders" />
      <SectionList
        sections={sections}
        keyExtractor={d => d.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <Text style={s.empty}>
            No dates yet. Add an expiry or renewal date to a document and it will appear here.
          </Text>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[s.section, { color: urgencyStyle[section.key].fg }]}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          const days = daysUntil(item.expiryDate as number);
          const st = urgencyStyle[urgencyFor(days)];
          const person = item.personId ? peopleById.get(item.personId) : undefined;
          return (
            <PressableScale
              style={[s.item, { borderLeftColor: st.fg }]}
              accessibilityLabel={`Open ${item.title}`}
              onPress={() => navigation.navigate('DocumentDetail', { docId: item.id })}>
              <Avatar name={person?.name ?? '?'} color={person?.color ?? colors.muted} size={34} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={s.title}>{item.title}</Text>
                <Text style={s.meta}>
                  {person?.name ?? 'Unassigned'} - {kindLabel(item.kind)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: st.fg, fontWeight: '700', fontSize: 12 }}>{expiryLabel(days)}</Text>
                <Text style={s.meta}>{formatDate(item.expiryDate as number)}</Text>
              </View>
            </PressableScale>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32, paddingHorizontal: 24 },
  section: { fontWeight: '800', fontSize: 14, marginTop: 8, marginBottom: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 8,
  },
  title: { fontWeight: '700', color: colors.ink },
  meta: { color: colors.muted, fontSize: 12 },
});
