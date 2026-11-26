import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button, Chip } from 'react-native-paper';
import { colors } from '../colors';
import { PACK_TEMPLATES } from '../config/packTemplates';
import { addItem, currentUid } from '../firebase';
import { useVault } from '../store/VaultContext';
import PressableScale from '../components/PressableScale';
import TopBar from '../components/TopBar';

export default function NewPackScreen({ navigation }: any) {
  const { people } = useVault();
  const [templateId, setTemplateId] = useState(PACK_TEMPLATES[0].id);
  const [personId, setPersonId] = useState<string | null>(people[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const create = async () => {
    const uid = currentUid();
    const template = PACK_TEMPLATES.find(t => t.id === templateId);
    if (!uid || !template) return;
    const person = people.find(p => p.id === personId);
    setBusy(true);
    setError('');
    try {
      const id = await addItem(uid, 'packs', {
        templateId,
        title: person ? `${template.title} - ${person.name}` : template.title,
        personId: person ? person.id : null,
        assignments: {},
        createdAt: Date.now(),
      });
      navigation.replace('PackDetail', { packId: id });
    } catch (e: any) {
      setError(e?.message ?? 'Could not create the pack.');
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="New pack" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={s.label}>Choose a situation</Text>
        {PACK_TEMPLATES.map(t => {
          const selected = t.id === templateId;
          return (
            <PressableScale
              key={t.id}
              onPress={() => setTemplateId(t.id)}
              accessibilityLabel={`Select ${t.title}`}
              style={[s.card, selected && { borderColor: colors.primary, borderWidth: 2 }]}>
              <Text style={s.title}>
                {t.emoji} {t.title}
              </Text>
              <Text style={s.desc}>{t.description}</Text>
              <Text style={s.slots}>{t.slots.map(x => x.label).join(' - ')}</Text>
              <Text style={s.source}>{t.source}</Text>
            </PressableScale>
          );
        })}

        <Text style={[s.label, { marginTop: 8 }]}>Who is it for?</Text>
        {people.length === 0 ? (
          <Text style={s.desc}>Add a family member on the Home tab first, or continue for everyone.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {people.map(p => (
              <Chip
                key={p.id}
                selected={personId === p.id}
                onPress={() => setPersonId(p.id)}
                style={{ marginRight: 8, marginBottom: 8 }}>
                {p.name}
              </Chip>
            ))}
          </View>
        )}

        {!!error && <Text style={{ color: colors.danger, marginTop: 8 }}>{error}</Text>}
        <Button mode="contained" onPress={create} loading={busy} disabled={busy} style={{ borderRadius: 12, marginTop: 16 }}>
          Create pack
        </Button>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontWeight: '800', marginBottom: 10, color: colors.ink },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '800', color: colors.ink },
  desc: { color: colors.muted, marginTop: 4 },
  slots: { marginTop: 8, color: colors.ink, fontSize: 12 },
  source: { marginTop: 8, color: colors.muted, fontSize: 11, fontStyle: 'italic' },
});
