import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Dialog, HelperText, Portal, TextInput } from 'react-native-paper';
import { addItem, currentUid } from '../firebase';
import { PERSON_COLORS } from '../colors';
import { validatePersonName } from '../utils/validators';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  existingCount: number; // used to pick the next ring colour
}

const RELATIONS = ['Self', 'Mother', 'Father', 'Spouse', 'Child', 'Sibling', 'Other'];

export default function AddPersonDialog({ visible, onDismiss, existingCount }: Props) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Self');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const problem = validatePersonName(name);
    if (problem) {
      setError(problem);
      return;
    }
    const uid = currentUid();
    if (!uid) return;
    setBusy(true);
    try {
      await addItem(uid, 'people', {
        name: name.trim(),
        relation,
        color: PERSON_COLORS[existingCount % PERSON_COLORS.length],
        createdAt: Date.now(),
      });
      setName('');
      setError('');
      onDismiss();
    } catch (e: any) {
      setError(e?.message ?? 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Add family member</Dialog.Title>
        <Dialog.Content>
          <TextInput label="Name" mode="outlined" value={name} onChangeText={setName} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
            {RELATIONS.map(r => (
              <Chip
                key={r}
                selected={relation === r}
                onPress={() => setRelation(r)}
                style={{ marginRight: 6, marginBottom: 6 }}>
                {r}
              </Chip>
            ))}
          </View>
          {!!error && <HelperText type="error" visible>{error}</HelperText>}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button onPress={save} loading={busy} disabled={busy}>Add</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
