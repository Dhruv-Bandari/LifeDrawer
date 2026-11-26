import React, { useState } from 'react';
import { View, FlatList } from 'react-native';
import { TextInput, Button, Card, Text, ActivityIndicator } from 'react-native-paper';
import { colors } from '../colors';
import { toUsName } from '../utils/drugNames';
import TopBar from '../components/TopBar';

interface DrugResult {
  brand: string;
  purpose: string;
  warnings: string;
}

const first = (v: any): string => (Array.isArray(v) ? String(v[0] ?? '') : v ? String(v) : '');

export default function MedicineInfoScreen({ navigation }: any) {
  const [term, setTerm] = useState('paracetamol');
  const [items, setItems] = useState<DrugResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    const t = toUsName(term);
    if (!t) return;
    setLoading(true);
    setError('');
    try {
      // In openFDA, "+" between two terms means OR.
      const q = encodeURIComponent(`"${t}"`);
      const url =
        `https://api.fda.gov/drug/label.json?search=` +
        `openfda.generic_name:${q}+openfda.brand_name:${q}&limit=5`;
      const res = await fetch(url);
      if (res.status === 404) {
        setItems([]);
        setError('No drug label found. Try the generic name (e.g. ibuprofen, metformin).');
        return;
      }
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      const mapped: DrugResult[] = (json.results ?? []).map((r: any) => ({
        brand: first(r.openfda?.brand_name) || first(r.openfda?.generic_name) || 'Unknown',
        purpose: first(r.purpose) || first(r.indications_and_usage) || 'No purpose listed.',
        warnings: first(r.warnings) || first(r.do_not_use) || 'No warnings listed.',
      }));
      setItems(mapped);
      if (!mapped.length) setError('No results.');
    } catch (e: any) {
      setItems([]);
      setError(e?.message ?? 'Network error. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Medicine info" onBack={() => navigation.goBack()} />
      <View style={{ padding: 16 }}>
        <TextInput
          label="Search a medicine"
          mode="outlined"
          value={term}
          onChangeText={setTerm}
          onSubmitEditing={search}
          autoCapitalize="none"
          style={{ backgroundColor: colors.surface, marginBottom: 10 }}
        />
        <Button mode="contained" onPress={search} disabled={loading} style={{ borderRadius: 12 }}>
          Search
        </Button>
        <Text style={{ fontSize: 11, color: colors.muted, marginTop: 10 }}>
          Data from openFDA (US FDA labels). Common Indian generic names such as paracetamol are
          converted automatically. Indian brand names (e.g. Dolo) are not available. For
          information only - ask your doctor or pharmacist.
        </Text>
      </View>

      {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
      {!!error && !loading && (
        <Text style={{ textAlign: 'center', color: colors.danger, paddingHorizontal: 24 }}>{error}</Text>
      )}

      <FlatList
        data={items}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: 12 }}>
            <Card.Content>
              <Text variant="titleMedium" style={{ fontWeight: '800', textTransform: 'capitalize' }}>
                {item.brand.toLowerCase()}
              </Text>
              <Text style={{ marginTop: 8, fontWeight: '700', fontSize: 12, color: colors.muted }}>PURPOSE</Text>
              <Text numberOfLines={4}>{item.purpose}</Text>
              <Text style={{ marginTop: 8, fontWeight: '700', fontSize: 12, color: colors.muted }}>WARNINGS</Text>
              <Text numberOfLines={5}>{item.warnings}</Text>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}
