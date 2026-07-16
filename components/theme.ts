import { Theme } from 'expo-router/react-navigation';

export const PremiumDarkTheme: Theme = {
  dark: true,
  colors: {
    background: 'hsl(240, 10%, 3.9%)', // Pure Dark Slate
    card: 'hsl(240, 5.8%, 9%)',       // Dark Titanium Gray
    text: 'hsl(0, 0%, 98%)',          // Crisp Off-white
    border: 'hsl(240, 5.9%, 15%)',      // Subtle dividers
    notification: 'hsl(142.1, 76.2%, 36.3%)', // Emerald Green Accent
    primary: 'hsl(0, 0%, 98%)',
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: 'normal',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    bold: {
      fontFamily: 'System',
      fontWeight: 'bold',
    },
    heavy: {
      fontFamily: 'System',
      fontWeight: '900',
    },
  },
};
