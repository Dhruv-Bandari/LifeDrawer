import React, { useState } from 'react';
import { View, ScrollView, Alert, Image, StyleSheet } from 'react-native';
import { Text, Button, Divider } from 'react-native-paper';
import { viewDocument } from '@react-native-documents/viewer';
import { colors } from '../colors';
import { findKind, kindLabel } from '../config/documentTypes';
import { currentUid, deleteItem } from '../firebase';
import { useVault } from '../store/VaultContext';
import { daysUntil, expiryLabel, formatDate, urgencyFor } from '../utils/dates';
import { urgencyStyle } from '../ui/status';
import Avatar from '../components/Avatar';
import Pill from '../components/Pill';
import TopBar from '../components/TopBar';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={{ color: colors.muted }}>{label}</Text>
      <Text style={{ fontWeight: '600', flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

export default function DocumentDetailScreen({ route, navigation }: any) {
  const { docs, people } = useVault();
  const doc = docs.find(d => d.id === route.params.docId);
  const [busy, setBusy] = useState(false);

  if (!doc) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar title="Document" onBack={() => navigation.goBack()} />
        <Text style={{ textAlign: 'center', marginTop: 32, color: colors.muted }}>Document not found.</Text>
      </View>
    );
  }

  const person = people.find(p => p.id === doc.personId);
  const kind = findKind(doc.kind);
  const days = doc.expiryDate != null ? daysUntil(doc.expiryDate) : null;
  const style = days != null ? urgencyStyle[urgencyFor(days)] : null;
  const isImage = !!doc.fileType && doc.fileType.startsWith('image/');

  const openFile = async () => {
    try {
      await viewDocument({ uri: doc.fileUri as string, mimeType: doc.fileType ?? undefined });
    } catch {
      Alert.alert(
        'Could not open the file',
        'The file is stored on the device where it was added, so it may not exist here.',
      );
    }
  };

  const remove = () => {
    Alert.alert('Delete document?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const uid = currentUid();
          if (!uid) return;
          setBusy(true);
          try {
            await deleteItem(uid, 'documents', doc.id);
            navigation.goBack();
          } catch (e: any) {
            setBusy(false);
            Alert.alert('Could not delete', e?.message ?? 'Try again.');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Document" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={s.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Avatar name={person?.name ?? '?'} color={person?.color ?? colors.muted} size={36} />
            <Text style={{ marginLeft: 10, fontWeight: '700', flex: 1 }}>
              {person ? `${person.name} (${person.relation})` : 'Unassigned'}
            </Text>
            {days != null && style && <Pill label={expiryLabel(days)} fg={style.fg} bg={style.bg} />}
          </View>
          <Text style={s.title}>{doc.title}</Text>
          <Divider style={{ marginVertical: 12 }} />
          <Row label="Type" value={kindLabel(doc.kind)} />
          <Row label="Category" value={cap(doc.category)} />
          {doc.expiryDate != null && <Row label="Expiry / renewal" value={formatDate(doc.expiryDate)} />}
          {kind?.fields.map(f =>
            doc.fields?.[f.key] ? <Row key={f.key} label={f.label} value={doc.fields[f.key]} /> : null,
          )}
          <Row label="Notes" value={doc.notes || '-'} />
          <Row label="Added" value={formatDate(doc.createdAt)} />
          <Row label="File" value={doc.fileName || 'No file attached'} />
        </View>

        {!!doc.fileUri && isImage && (
          <Image
            source={{ uri: doc.fileUri }}
            style={{ width: '100%', height: 260, marginTop: 16, borderRadius: 12 }}
            resizeMode="contain"
          />
        )}
        {!!doc.fileUri && (
          <Button mode="contained" onPress={openFile} style={{ marginTop: 16, borderRadius: 12 }}>
            Open file
          </Button>
        )}
        <Button
          mode="outlined"
          textColor={colors.danger}
          onPress={remove}
          loading={busy}
          disabled={busy}
          style={{ marginTop: 16, borderRadius: 12 }}>
          Delete document
        </Button>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 14,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
});
