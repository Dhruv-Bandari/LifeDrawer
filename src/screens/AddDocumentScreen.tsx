import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { TextInput, Button, Chip, Text } from 'react-native-paper';
import {
  pick,
  keepLocalCopy,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { colors } from '../colors';
import { CATEGORIES, Category } from '../types';
import { findKind, kindsFor } from '../config/documentTypes';
import { addItem, currentUid } from '../firebase';
import { useVault } from '../store/VaultContext';
import { parseDateInput } from '../utils/dates';
import { validateExpiry, validateTitle } from '../utils/validators';
import TopBar from '../components/TopBar';

interface PickedFile {
  name: string;
  uri: string;
  type: string | null;
  size: number | null;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AddDocumentScreen({ navigation, route }: any) {
  const { people } = useVault();
  const params = route?.params ?? {};
  const startKind = findKind(params.kind);
  const startCategory: Category = startKind?.category ?? params.category ?? 'medical';

  const [personId, setPersonId] = useState<string | null>(params.personId ?? people[0]?.id ?? null);
  const [category, setCategory] = useState<Category>(startCategory);
  const [kindId, setKindId] = useState<string>(startKind?.id ?? kindsFor(startCategory)[0].id);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [title, setTitle] = useState('');
  const [expiry, setExpiry] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const kind = findKind(kindId);
  const person = people.find(p => p.id === personId);

  const changeCategory = (c: Category) => {
    setCategory(c);
    setKindId(kindsFor(c)[0].id);
    setFields({});
  };

  const changeKind = (id: string) => {
    setKindId(id);
    setFields({});
  };

  const attach = async () => {
    setError('');
    try {
      const [picked] = await pick({ type: [types.pdf, types.images] });
      const name = picked.name ?? 'document';
      // Copy into the app's own storage so the file stays available later.
      const [copy] = await keepLocalCopy({
        files: [{ uri: picked.uri, fileName: `${Date.now()}-${name}` }],
        destination: 'documentDirectory',
      });
      if (copy.status !== 'success') {
        setError('Could not copy the file into the app.');
        return;
      }
      setFile({ name, uri: copy.localUri, type: picked.type ?? null, size: picked.size ?? null });
    } catch (e) {
      if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
        return; // user closed the picker
      }
      setError('Could not attach the file.');
    }
  };

  const save = async () => {
    setError('');
    const autoTitle = `${kind?.label ?? 'Document'}${person ? ` - ${person.name}` : ''}`;
    const finalTitle = title.trim() || autoTitle;
    const problem = validateTitle(finalTitle) ?? validateExpiry(expiry);
    if (problem) {
      setError(problem);
      return;
    }
    const uid = currentUid();
    if (!uid) return;

    const cleanFields: Record<string, string> = {};
    Object.keys(fields).forEach(k => {
      const v = fields[k].trim();
      if (v) cleanFields[k] = v;
    });

    setBusy(true);
    try {
      await addItem(uid, 'documents', {
        title: finalTitle,
        category,
        kind: kindId,
        personId: person ? person.id : null,
        notes: notes.trim(),
        createdAt: Date.now(),
        expiryDate: expiry.trim() ? parseDateInput(expiry) : null,
        fields: cleanFields,
        owner: uid,
        fileName: file?.name ?? null,
        fileUri: file?.uri ?? null,
        fileType: file?.type ?? null,
        fileSize: file?.size ?? null,
      });
      navigation.goBack();
    } catch (e: any) {
      setError(e?.message ?? 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Add document" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={s.label}>For whom</Text>
        {people.length === 0 ? (
          <Text style={s.hint}>No family members yet. Add one from the Home tab, or save without one.</Text>
        ) : (
          <View style={s.chips}>
            {people.map(p => (
              <Chip key={p.id} selected={personId === p.id} onPress={() => setPersonId(p.id)} style={s.chip}>
                {p.name}
              </Chip>
            ))}
          </View>
        )}

        <Text style={s.label}>Category</Text>
        <View style={s.chips}>
          {CATEGORIES.map(c => (
            <Chip key={c} selected={category === c} onPress={() => changeCategory(c)} style={s.chip}>
              {cap(c)}
            </Chip>
          ))}
        </View>

        <Text style={s.label}>Type</Text>
        <View style={s.chips}>
          {kindsFor(category).map(k => (
            <Chip key={k.id} selected={kindId === k.id} onPress={() => changeKind(k.id)} style={s.chip}>
              {k.label}
            </Chip>
          ))}
        </View>

        {kind?.fields.map(f => (
          <TextInput
            key={f.key}
            label={f.label}
            placeholder={f.placeholder}
            mode="outlined"
            value={fields[f.key] ?? ''}
            onChangeText={v => setFields({ ...fields, [f.key]: v })}
            keyboardType={f.numeric ? 'number-pad' : 'default'}
            style={s.input}
          />
        ))}

        <TextInput
          label="Title (optional)"
          placeholder={kind?.label}
          mode="outlined"
          value={title}
          onChangeText={setTitle}
          style={s.input}
        />
        <TextInput
          label="Expiry or renewal date, DD/MM/YYYY (optional)"
          mode="outlined"
          value={expiry}
          onChangeText={setExpiry}
          keyboardType="numbers-and-punctuation"
          style={s.input}
        />
        <TextInput
          label="Notes (optional)"
          mode="outlined"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          style={s.input}
        />

        <Text style={s.label}>File (PDF or image)</Text>
        {file ? (
          <View style={s.fileRow}>
            <Text style={{ flex: 1 }} numberOfLines={1}>
              📎 {file.name}
            </Text>
            <Button compact onPress={() => setFile(null)}>
              Remove
            </Button>
          </View>
        ) : (
          <Button mode="outlined" onPress={attach} style={{ marginBottom: 16, borderRadius: 12 }}>
            Attach file
          </Button>
        )}

        {!!error && <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text>}

        <Button mode="contained" onPress={save} loading={busy} disabled={busy} style={{ borderRadius: 12 }}>
          Save to LifeDrawer
        </Button>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontWeight: '800', marginBottom: 8, marginTop: 4, color: colors.ink },
  hint: { color: colors.muted, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  input: { marginBottom: 14, backgroundColor: colors.surface },
  fileRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
});
