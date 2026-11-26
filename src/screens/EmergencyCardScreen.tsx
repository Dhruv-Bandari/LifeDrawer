import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Chip } from 'react-native-paper';
import { colors } from '../colors';
import { currentUid, saveItem } from '../firebase';
import { useVault } from '../store/VaultContext';
import { EmergencyCard } from '../types';
import TopBar from '../components/TopBar';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function EmergencyCardScreen({ navigation }: any) {
  const { emergency } = useVault();
  const [form, setForm] = useState<EmergencyCard>(emergency);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof EmergencyCard, value: string) => setForm({ ...form, [key]: value });

  const save = async () => {
    const uid = currentUid();
    if (!uid) return;
    setBusy(true);
    setError('');
    try {
      await saveItem(uid, 'profile', 'emergency', {
        bloodGroup: form.bloodGroup,
        allergies: form.allergies.trim(),
        conditions: form.conditions.trim(),
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        insurance: form.insurance.trim(),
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
      <TopBar title="Emergency card" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={s.note}>
          While you are testing, use sample values. This is saved in your own Firebase account.
        </Text>

        <Text style={s.label}>Blood group</Text>
        <View style={s.chips}>
          {GROUPS.map(g => (
            <Chip
              key={g}
              selected={form.bloodGroup === g}
              onPress={() => set('bloodGroup', form.bloodGroup === g ? '' : g)}
              style={s.chip}>
              {g}
            </Chip>
          ))}
        </View>

        <TextInput label="Allergies" mode="outlined" value={form.allergies} onChangeText={v => set('allergies', v)} multiline style={s.input} />
        <TextInput label="Medical conditions" mode="outlined" value={form.conditions} onChangeText={v => set('conditions', v)} multiline style={s.input} />
        <TextInput label="Insurance (insurer, last 4 of policy)" mode="outlined" value={form.insurance} onChangeText={v => set('insurance', v)} style={s.input} />
        <TextInput label="Emergency contact name" mode="outlined" value={form.contactName} onChangeText={v => set('contactName', v)} style={s.input} />
        <TextInput
          label="Emergency contact phone"
          mode="outlined"
          value={form.contactPhone}
          onChangeText={v => set('contactPhone', v)}
          keyboardType="phone-pad"
          style={s.input}
        />

        {!!error && <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text>}
        <Button mode="contained" onPress={save} loading={busy} disabled={busy} style={{ borderRadius: 12 }}>
          Save
        </Button>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  note: { color: colors.muted, marginBottom: 12, fontSize: 12 },
  label: { fontWeight: '800', marginBottom: 8, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  input: { marginBottom: 14, backgroundColor: colors.surface },
});
