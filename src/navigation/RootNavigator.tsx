import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../colors';
import { watchAuth } from '../firebase';
import { VaultProvider } from '../store/VaultContext';
import Icon from '../components/Icon';
import PressableScale from '../components/PressableScale';
import SplashScreen from '../screens/SplashScreen';
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import PacksScreen from '../screens/PacksScreen';
import RemindersScreen from '../screens/RemindersScreen';
import MeScreen from '../screens/MeScreen';
import AddDocumentScreen from '../screens/AddDocumentScreen';
import DocumentDetailScreen from '../screens/DocumentDetailScreen';
import NewPackScreen from '../screens/NewPackScreen';
import PackDetailScreen from '../screens/PackDetailScreen';
import EmergencyCardScreen from '../screens/EmergencyCardScreen';
import MedicineInfoScreen from '../screens/MedicineInfoScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// Icon-only tab bar, bold line when active (Instagram / X style).
const tabIcon =
  (name: string) =>
  ({ color, focused }: { color: string; focused: boolean }) => (
    <Icon name={name} size={26} color={color} strokeWidth={focused ? 2.6 : 1.7} />
  );
const HomeIcon = tabIcon('home');
const PacksIcon = tabIcon('packs');
const BellIcon = tabIcon('bell');
const UserIcon = tabIcon('user');

// The middle "+" is not a screen: it opens the Add document screen.
const EmptyScreen = () => null;

function AddTabButton(props: any) {
  return (
    <View style={s.addWrap}>
      <PressableScale onPress={props.onPress} style={s.addBtn} accessibilityLabel="Add document">
        <Icon name="plus" size={26} color="#fff" strokeWidth={2.6} />
      </PressableScale>
    </View>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          elevation: 0,
        },
      }}>
      <Tabs.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: HomeIcon, tabBarAccessibilityLabel: 'Home' }} />
      <Tabs.Screen name="Packs" component={PacksScreen} options={{ tabBarIcon: PacksIcon, tabBarAccessibilityLabel: 'Packs' }} />
      <Tabs.Screen
        name="AddTab"
        component={EmptyScreen}
        options={{ tabBarButton: AddTabButton }}
        listeners={({ navigation }) => ({
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('AddDocument');
          },
        })}
      />
      <Tabs.Screen name="Reminders" component={RemindersScreen} options={{ tabBarIcon: BellIcon, tabBarAccessibilityLabel: 'Reminders' }} />
      <Tabs.Screen name="Me" component={MeScreen} options={{ tabBarIcon: UserIcon, tabBarAccessibilityLabel: 'Me' }} />
    </Tabs.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="AddDocument" component={AddDocumentScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} />
      <Stack.Screen name="NewPack" component={NewPackScreen} />
      <Stack.Screen name="PackDetail" component={PackDetailScreen} />
      <Stack.Screen name="EmergencyCard" component={EmergencyCardScreen} />
      <Stack.Screen name="MedicineInfo" component={MedicineInfoScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Auth" component={AuthScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const [user, setUser] = useState<{ uid: string } | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let unsub = () => {};
    const minDelay = new Promise<void>(r => setTimeout(r, 1500));
    const authReady = new Promise<void>(resolve => {
      unsub = watchAuth(u => {
        setUser(u);
        resolve();
      });
    });
    Promise.all([minDelay, authReady]).then(() => setBooting(false));
    return () => unsub();
  }, []);

  if (booting) return <SplashScreen />;

  return (
    <NavigationContainer>
      {user ? (
        <VaultProvider uid={user.uid}>
          <AppStack />
        </VaultProvider>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}

const s = StyleSheet.create({
  addWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
