import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from 'expo-router/react-navigation';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PremiumDarkTheme } from '../components/theme';
import { initializeDatabase } from '../db/index';
import { FinancialRulesEngine } from '../engines/rulesEngine';
import { SessionManager } from '../core/sessionManager';
import { configureScreenshotBlocking } from '../core/screenshotProtection';
import '../global.css';

export default function RootLayout() {
  const [dbLoaded, setDbLoaded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    async function bootApp() {
      try {
        // 1. Initialize encrypted database client
        await initializeDatabase();
        // 2. Initialize pure domain rules engine observers
        FinancialRulesEngine.initialize();
        // 3. Configure screen capture protections dynamically
        await configureScreenshotBlocking();
        // 4. Start secure session tracking
        SessionManager.startSessionTracking('default-user');
        setDbLoaded(true);
      } catch (err: any) {
        console.error('[Boot] Core system boot failed:', err);
        setDbError(err.message || 'Database unlocking failed.');
      }
    }
    bootApp();
  }, []);

  if (!dbLoaded) {
    return (
      <View className="flex-1 bg-[#09090b] items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
        <Text className="text-primary font-bold text-lg mt-4">Ledger AI</Text>
        {dbError ? (
          <Text className="text-destructive text-xs mt-2">{dbError}</Text>
        ) : (
          <Text className="text-secondary text-xs mt-2">Unlocking secure workspace...</Text>
        )}
      </View>
    );
  }

  return (
    <GestureHandlerRootView className="flex-1">
      <ThemeProvider value={PremiumDarkTheme}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: 'hsl(240, 5.8%, 9%)',
            },
            headerTintColor: 'hsl(0, 0%, 98%)',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
