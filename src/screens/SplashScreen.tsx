import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';

export default function SplashScreen() {
  return (
    <View style={s.wrap}>
      <Text style={s.logo}>🗄️</Text>
      <Text style={s.name}>LifeDrawer</Text>
      <Text style={s.tag}>Your family's papers, safe and ready.</Text>
      <ActivityIndicator style={{ marginTop: 24 }} color="#fff" />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#176B5B' },
  logo: { fontSize: 72 },
  name: { fontSize: 30, fontWeight: '800', color: '#fff', marginTop: 12 },
  tag: { fontSize: 13, color: '#CFE6DD', marginTop: 6, textAlign: 'center', paddingHorizontal: 32 },
});
