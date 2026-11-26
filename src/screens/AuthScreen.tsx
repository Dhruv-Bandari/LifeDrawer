import React, { useState } from 'react';
import { StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, HelperText, Snackbar } from 'react-native-paper';
import { login, register } from '../firebase';
import { validateCredentials, friendlyAuthError } from '../utils/validators';

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const submit = async () => {
    setError('');
    const problem = validateCredentials(email, password);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        await register(email.trim(), password);
        setToast('Account created. Welcome to LifeDrawer.');
      } else {
        await login(email.trim(), password);
      }
    } catch (e: any) {
      setError(friendlyAuthError(e?.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}>🗄️</Text>
        <Text style={s.title}>{mode === 'login' ? 'Welcome back' : 'Create your LifeDrawer'}</Text>
        <Text style={s.sub}>Secure records for your whole family.</Text>

        <TextInput
          label="Email"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={s.input}
          accessibilityLabel="Email address"
        />
        <TextInput
          label="Password"
          mode="outlined"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={s.input}
          accessibilityLabel="Password"
        />
        {!!error && <HelperText type="error" visible>{error}</HelperText>}

        <Button mode="contained" onPress={submit} loading={busy} disabled={busy} style={s.btn}>
          {mode === 'login' ? 'Log in' : 'Register'}
        </Button>
        <Button
          mode="text"
          onPress={() => {
            setError('');
            setMode(mode === 'login' ? 'register' : 'login');
          }}>
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
        </Button>

        <Snackbar visible={!!toast} onDismiss={() => setToast('')} duration={2500}>
          {toast}
        </Snackbar>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#FAFAFA' },
  logo: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 8, color: '#18312D' },
  sub: { textAlign: 'center', color: '#647873', marginBottom: 24, marginTop: 4 },
  input: { marginBottom: 12, backgroundColor: '#fff' },
  btn: { marginTop: 8, borderRadius: 12 },
});
