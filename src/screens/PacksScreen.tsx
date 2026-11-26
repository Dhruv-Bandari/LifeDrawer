import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { colors } from '../colors';
import { getTemplate } from '../config/packTemplates';
import { useVault } from '../store/VaultContext';
import { evaluatePack, summaryLabel, readyCount } from '../utils/packs';
import { slotStyle } from '../ui/status';
import PressableScale from '../components/PressableScale';
import TopBar from '../components/TopBar';

export default function PacksScreen({ navigation }: any) {
  const { packs, docs, people } = useVault();
  const now = Date.now();

  const rows = useMemo(
    () =>
      packs.map(p => {
        const template = getTemplate(p.templateId);
        const results = template
          ? evaluatePack(template, p.personId, docs, p.assignments ?? {}, now)
          : [];
        const person = people.find(x => x.id === p.personId);
        return { pack: p, template, results, person };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [packs, docs, people],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Packs" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={s.intro}>
          A pack is a checklist for a real-life situation. LifeDrawer matches it against your
          documents and shows what is ready, expiring or missing.
        </Text>

        {rows.length === 0 && (
          <Text style={s.empty}>No packs yet. Start one for a hospital visit, passport or bank account.</Text>
        )}

        {rows.map(({ pack, template, results, person }) => {
          const total = results.length;
          const pct = total ? Math.round((readyCount(results) / total) * 100) : 0;
          return (
            <PressableScale
              key={pack.id}
              style={s.card}
              accessibilityLabel={`Open ${pack.title}`}
              onPress={() => navigation.navigate('PackDetail', { packId: pack.id })}>
              <Text style={s.title}>
                {template?.emoji ?? '📦'} {pack.title}
              </Text>
              <Text style={s.sub}>{person ? `For ${person.name}` : 'Everyone'}</Text>
              <View style={s.track}>
                <View style={[s.fill, { width: `${pct}%` }]} />
              </View>
              <View style={s.footer}>
                <Text style={s.summary}>{summaryLabel(results)}</Text>
                <View style={{ flexDirection: 'row' }}>
                  {results.map(r => (
                    <View key={r.slot.id} style={[s.dot, { backgroundColor: slotStyle[r.state].fg }]} />
                  ))}
                </View>
              </View>
            </PressableScale>
          );
        })}

        <Button
          mode="contained"
          icon="plus"
          onPress={() => navigation.navigate('NewPack')}
          style={{ borderRadius: 12, marginTop: 8 }}>
          Start a new pack
        </Button>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  intro: { color: colors.muted, marginBottom: 16 },
  empty: { color: colors.muted, textAlign: 'center', marginVertical: 24 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '800', color: colors.ink },
  sub: { color: colors.muted, marginTop: 2 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.line, marginTop: 12, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.primary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  summary: { fontWeight: '700', color: colors.ink },
  dot: { width: 10, height: 10, borderRadius: 5, marginLeft: 5 },
});
