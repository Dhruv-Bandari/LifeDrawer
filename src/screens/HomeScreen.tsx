import React, { useMemo, useState } from 'react';
import { View, FlatList, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Text, Chip, TextInput, ActivityIndicator } from 'react-native-paper';
import { colors } from '../colors';
import { CATEGORIES, Category } from '../types';
import { useVault } from '../store/VaultContext';
import { attentionCount } from '../utils/reminders';
import Avatar from '../components/Avatar';
import DocCard from '../components/DocCard';
import PressableScale from '../components/PressableScale';
import AddPersonDialog from '../components/AddPersonDialog';
import Icon from '../components/Icon';
import TopBar from '../components/TopBar';

type Filter = 'all' | Category;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface StoryProps {
  label: string;
  name: string;
  color: string;
  active: boolean;
  onPress: () => void;
}

function Story({ label, name, color, active, onPress }: StoryProps) {
  return (
    <Pressable
      onPress={onPress}
      style={s.story}
      accessibilityRole="button"
      accessibilityLabel={`Show documents for ${label}`}>
      <Avatar name={name} color={color} size={56} ring active={active} />
      <Text style={[s.storyLabel, active && { fontWeight: '700', color: colors.ink }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }: any) {
  const { people, docs, loading } = useVault();
  const [personId, setPersonId] = useState<string | null>(null); // null = everyone
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [addPerson, setAddPerson] = useState(false);

  const peopleById = useMemo(() => new Map(people.map(p => [p.id, p])), [people]);

  const ofPerson = useMemo(
    () => (personId ? docs.filter(d => d.personId === personId) : docs),
    [docs, personId],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: ofPerson.length };
    ofPerson.forEach(d => {
      c[d.category] = (c[d.category] ?? 0) + 1;
    });
    return c;
  }, [ofPerson]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ofPerson.filter(
      d =>
        (filter === 'all' || d.category === filter) &&
        (!q || d.title.toLowerCase().includes(q) || (d.notes ?? '').toLowerCase().includes(q)),
    );
  }, [ofPerson, filter, query]);

  const attention = useMemo(() => attentionCount(ofPerson), [ofPerson]);
  const needs = attention.expired + attention.soon;
  const filters: Filter[] = ['all', ...CATEGORIES];

  const header = (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stories}>
        <Story label="All" name="All" color={colors.ink} active={personId === null} onPress={() => setPersonId(null)} />
        {people.map(p => (
          <Story
            key={p.id}
            label={p.name}
            name={p.name}
            color={p.color}
            active={personId === p.id}
            onPress={() => setPersonId(personId === p.id ? null : p.id)}
          />
        ))}
        <Pressable
          style={s.story}
          onPress={() => setAddPerson(true)}
          accessibilityRole="button"
          accessibilityLabel="Add family member">
          <View style={s.addStory}>
            <Icon name="plus" size={22} color={colors.muted} />
          </View>
          <Text style={s.storyLabel}>Add</Text>
        </Pressable>
      </ScrollView>

      <View style={s.searchWrap}>
        <TextInput
          label="Search documents"
          mode="outlined"
          dense
          value={query}
          onChangeText={setQuery}
          style={{ backgroundColor: colors.surface }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipRow}>
        {filters.map(f => (
          <Chip key={f} selected={filter === f} onPress={() => setFilter(f)} style={s.chip}>
            {cap(f)} {counts[f] ?? 0}
          </Chip>
        ))}
      </ScrollView>

      {needs > 0 && (
        <PressableScale
          onPress={() => navigation.navigate('Reminders')}
          style={s.banner}
          accessibilityLabel="Open reminders">
          <Text style={s.bannerTitle}>
            {needs} document{needs === 1 ? '' : 's'} need{needs === 1 ? 's' : ''} attention
          </Text>
          <Text style={s.bannerSub}>
            {[
              attention.expired ? `${attention.expired} expired` : '',
              attention.soon ? `${attention.soon} expiring in 30 days` : '',
            ]
              .filter(Boolean)
              .join(' - ')}
          </Text>
        </PressableScale>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="LifeDrawer" />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={d => d.id}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={s.empty}>
              {docs.length === 0
                ? 'No documents yet. Tap the + button below to add your first one, or load sample data from the Me tab.'
                : 'No documents match this filter or search.'}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <DocCard
                doc={item}
                person={item.personId ? peopleById.get(item.personId) : undefined}
                onPress={() => navigation.navigate('DocumentDetail', { docId: item.id })}
              />
            </View>
          )}
        />
      )}
      <AddPersonDialog visible={addPerson} onDismiss={() => setAddPerson(false)} existingCount={people.length} />
    </View>
  );
}

const s = StyleSheet.create({
  stories: { paddingHorizontal: 12, paddingVertical: 12 },
  story: { alignItems: 'center', marginHorizontal: 6, width: 68 },
  storyLabel: { marginTop: 4, fontSize: 12, color: colors.muted },
  addStory: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: { paddingHorizontal: 16 },
  chipRow: { paddingHorizontal: 16, paddingVertical: 10 },
  chip: { marginRight: 8 },
  banner: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.warnBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.warn,
  },
  bannerTitle: { fontWeight: '800', color: colors.warn },
  bannerSub: { color: colors.warn, marginTop: 2, fontSize: 12 },
  empty: { textAlign: 'center', color: colors.muted, paddingHorizontal: 32, marginTop: 24 },
});
