import React, { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Share } from 'react-native';
import { Text, Button, Dialog, Portal } from 'react-native-paper';
import { colors } from '../colors';
import { getTemplate } from '../config/packTemplates';
import { findKind, kindLabel } from '../config/documentTypes';
import { deleteItem, updateItem, currentUid } from '../firebase';
import { useVault } from '../store/VaultContext';
import { evaluatePack, SlotResult, shareText, summaryLabel } from '../utils/packs';
import { expiryLabel } from '../utils/dates';
import { slotStyle } from '../ui/status';
import PressableScale from '../components/PressableScale';
import TopBar from '../components/TopBar';

export default function PackDetailScreen({ route, navigation }: any) {
  const { packs, docs, people } = useVault();
  const pack = packs.find(p => p.id === route.params.packId);
  const template = pack ? getTemplate(pack.templateId) : undefined;
  const [picking, setPicking] = useState<SlotResult | null>(null);

  const results = useMemo(
    () => (pack && template ? evaluatePack(template, pack.personId, docs, pack.assignments ?? {}) : []),
    [pack, template, docs],
  );

  if (!pack || !template) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar title="Pack" onBack={() => navigation.goBack()} />
        <Text style={{ textAlign: 'center', marginTop: 32, color: colors.muted }}>Pack not found.</Text>
      </View>
    );
  }

  const person = people.find(p => p.id === pack.personId);

  const choose = async (slotId: string, docId: string) => {
    const uid = currentUid();
    if (!uid) return;
    setPicking(null);
    try {
      await updateItem(uid, 'packs', pack.id, { assignments: { ...(pack.assignments ?? {}), [slotId]: docId } });
    } catch (e: any) {
      Alert.alert('Could not save the choice', e?.message ?? 'Try again.');
    }
  };

  const addFor = (r: SlotResult) => {
    const kindId = r.slot.accepts[0];
    navigation.navigate('AddDocument', {
      personId: pack.personId ?? undefined,
      kind: kindId,
      category: findKind(kindId)?.category,
    });
  };

  const remove = () => {
    Alert.alert('Delete this pack?', 'Your documents are not deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const uid = currentUid();
          if (!uid) return;
          try {
            await deleteItem(uid, 'packs', pack.id);
            navigation.goBack();
          } catch (e: any) {
            Alert.alert('Could not delete', e?.message ?? 'Try again.');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title={template.title} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={s.heading}>
          {template.emoji} {pack.title}
        </Text>
        <Text style={s.sub}>
          {person ? `For ${person.name}` : 'Everyone'} - {summaryLabel(results)}
        </Text>

        {results.map(r => {
          const st = slotStyle[r.state];
          return (
            <View key={r.slot.id} style={s.slot}>
              <View style={[s.badge, { backgroundColor: st.bg }]}>
                <Text style={{ color: st.fg, fontWeight: '800' }}>{st.glyph}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.slotLabel}>{r.slot.label}</Text>
                {r.doc ? (
                  <Text style={s.slotDoc}>
                    {r.doc.title} ({kindLabel(r.doc.kind)})
                    {r.days != null ? ` - ${expiryLabel(r.days)}` : ''}
                  </Text>
                ) : (
                  <Text style={s.slotDoc}>Nothing added yet</Text>
                )}
                {!!r.slot.hint && <Text style={s.hint}>{r.slot.hint}</Text>}
                <View style={s.actions}>
                  {r.doc && (
                    <Button compact onPress={() => navigation.navigate('DocumentDetail', { docId: r.doc!.id })}>
                      Open
                    </Button>
                  )}
                  {r.candidates.length > 1 && (
                    <Button compact onPress={() => setPicking(r)}>
                      Change
                    </Button>
                  )}
                  {(r.state === 'missing' || r.state === 'expired') && (
                    <Button compact mode="contained-tonal" onPress={() => addFor(r)}>
                      {r.state === 'missing' ? 'Add' : 'Add new'}
                    </Button>
                  )}
                </View>
              </View>
            </View>
          );
        })}

        <View style={s.sourceBox}>
          <Text style={s.source}>{template.source}</Text>
        </View>

        <Button
          mode="contained"
          onPress={() => Share.share({ message: shareText(pack.title, results) })}
          style={{ borderRadius: 12, marginTop: 8 }}>
          Share checklist
        </Button>
        <Button textColor={colors.danger} onPress={remove} style={{ marginTop: 8 }}>
          Delete pack
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={!!picking} onDismiss={() => setPicking(null)}>
          <Dialog.Title>{picking?.slot.label}</Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView>
              {picking && picking.candidates.map(c => (
                <PressableScale key={c.id} style={s.choice} onPress={() => choose(picking.slot.id, c.id)}>
                  <Text style={{ fontWeight: '700' }}>{c.title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{kindLabel(c.kind)}</Text>
                </PressableScale>
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setPicking(null)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const s = StyleSheet.create({
  heading: { fontSize: 20, fontWeight: '800', color: colors.ink },
  sub: { color: colors.muted, marginTop: 2, marginBottom: 16 },
  slot: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 12,
    marginBottom: 10,
  },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  slotLabel: { fontWeight: '800', color: colors.ink },
  slotDoc: { color: colors.muted, marginTop: 2 },
  hint: { color: colors.muted, fontSize: 11, fontStyle: 'italic', marginTop: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  sourceBox: { marginTop: 8, marginBottom: 8 },
  source: { color: colors.muted, fontSize: 11, fontStyle: 'italic' },
  choice: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
