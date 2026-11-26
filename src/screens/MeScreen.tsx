import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { Text, Button, Divider } from 'react-native-paper';
import { colors } from '../colors';
import { currentEmail, currentUid, deleteItem, logout } from '../firebase';
import { useVault } from '../store/VaultContext';
import { seedSampleData } from '../sampleData';
import Avatar from '../components/Avatar';
import PressableScale from '../components/PressableScale';
import TopBar from '../components/TopBar';

export default function MeScreen({ navigation }: any) {
  const { people, docs, emergency } = useVault();
  const [seeding, setSeeding] = useState(false);
  const email = currentEmail() ?? 'Signed in';
  const hasEmergency = Object.values(emergency).some(v => !!v);

  const removePerson = (id: string, name: string) => {
    Alert.alert(`Remove ${name}?`, 'Their documents stay in the app but become unassigned.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const uid = currentUid();
          if (!uid) return;
          try {
            await deleteItem(uid, 'people', id);
          } catch (e: any) {
            Alert.alert('Could not remove', e?.message ?? 'Try again.');
          }
        },
      },
    ]);
  };

  const loadSamples = () => {
    Alert.alert(
      'Load sample data?',
      'Adds a sample family, 15 dummy documents and 2 packs, so you can try every feature.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          onPress: async () => {
            const uid = currentUid();
            if (!uid) return;
            setSeeding(true);
            try {
              await seedSampleData(uid);
            } catch (e: any) {
              Alert.alert('Could not load samples', e?.message ?? 'Try again.');
            } finally {
              setSeeding(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Me" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={s.profile}>
          <Avatar name={email} color={colors.primary} size={56} />
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 16 }} numberOfLines={1}>{email}</Text>
            <Text style={{ color: colors.muted }}>
              {people.length} family member{people.length === 1 ? '' : 's'} - {docs.length} document
              {docs.length === 1 ? '' : 's'}
            </Text>
          </View>
        </View>

        <Text style={s.section}>Emergency card</Text>
        <View style={[s.card, { borderTopColor: colors.danger, borderTopWidth: 4 }]}>
          {hasEmergency ? (
            <>
              <View style={s.bloodRow}>
                <Text style={s.bloodLabel}>Blood group</Text>
                <Text style={s.blood}>{emergency.bloodGroup || '-'}</Text>
              </View>
              <Divider style={{ marginVertical: 8 }} />
              <Info label="Allergies" value={emergency.allergies} />
              <Info label="Conditions" value={emergency.conditions} />
              <Info label="Insurance" value={emergency.insurance} />
              <Info
                label="Emergency contact"
                value={[emergency.contactName, emergency.contactPhone].filter(Boolean).join(' - ')}
              />
              {!!emergency.contactPhone && (
                <Button
                  mode="contained"
                  buttonColor={colors.danger}
                  onPress={() => Linking.openURL(`tel:${emergency.contactPhone}`)}
                  style={{ borderRadius: 12, marginTop: 8 }}>
                  Call emergency contact
                </Button>
              )}
            </>
          ) : (
            <Text style={{ color: colors.muted }}>
              Not set up yet. Add blood group, allergies and a contact so the key facts are one tap away.
            </Text>
          )}
          <Button mode="outlined" onPress={() => navigation.navigate('EmergencyCard')} style={{ borderRadius: 12, marginTop: 10 }}>
            {hasEmergency ? 'Edit emergency card' : 'Set up emergency card'}
          </Button>
        </View>

        <Text style={s.section}>Family</Text>
        <View style={s.card}>
          {people.length === 0 && <Text style={{ color: colors.muted }}>No family members yet. Add them from the Home tab.</Text>}
          {people.map(p => (
            <View key={p.id} style={s.personRow}>
              <Avatar name={p.name} color={p.color} size={36} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: '700' }}>{p.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{p.relation}</Text>
              </View>
              <Button compact textColor={colors.danger} onPress={() => removePerson(p.id, p.name)}>
                Remove
              </Button>
            </View>
          ))}
        </View>

        <Text style={s.section}>Tools</Text>
        <PressableScale style={s.card} onPress={() => navigation.navigate('MedicineInfo')} accessibilityLabel="Open medicine info">
          <Text style={{ fontWeight: '800' }}>Medicine info</Text>
          <Text style={{ color: colors.muted, marginTop: 2 }}>
            Look up a medicine on the US FDA label database (openFDA).
          </Text>
        </PressableScale>

        <Text style={s.section}>Demo</Text>
        <Button mode="outlined" onPress={loadSamples} loading={seeding} disabled={seeding} style={{ borderRadius: 12 }}>
          Load sample data
        </Button>

        <Button textColor={colors.danger} onPress={() => logout()} style={{ marginTop: 24 }}>
          Log out
        </Button>
      </ScrollView>
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={{ marginVertical: 4 }}>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text>
      <Text style={{ fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  section: { fontWeight: '800', marginTop: 20, marginBottom: 8, color: colors.ink },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 14,
  },
  bloodRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bloodLabel: { color: colors.muted },
  blood: { fontSize: 32, fontWeight: '900', color: colors.danger },
  personRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
});
