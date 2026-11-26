import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import RootNavigator from './src/navigation/RootNavigator';
import Icon from './src/components/Icon';
import { theme } from './src/theme';

// Paper draws its icons (back arrow, button icons, chip checkmarks) through this function,
// so they match our own line icons and no icon font is needed.
function PaperIcon({ name, color, size }: { name: string; color?: string; size: number }) {
  return <Icon name={name} color={color} size={size} />;
}

const paperSettings = { icon: PaperIcon };

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme} settings={paperSettings}>
        <StatusBar barStyle="dark-content" />
        <RootNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
