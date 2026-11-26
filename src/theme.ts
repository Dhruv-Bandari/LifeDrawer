import { MD3LightTheme } from 'react-native-paper';
import { colors } from './colors';

export { colors };

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: '#269578',
    background: colors.bg,
    surface: colors.surface,
    outline: colors.line,
  },
};
