import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Alert } from 'react-native';
import './src/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { queryClient, hydrateDashboardCache } from './src/store/queryClient';
import { getStoredLanguage } from './src/utils/storage';
import { useAppStore } from './src/store/appStore';
import { useApiStore } from './src/store/apiStore';
import { useAuthStore } from './src/store/authStore';
import { verifyApiConnection, apiFetch } from './src/api/client';
import { Colors } from './src/constants/colors';
import { LanguageProvider } from './src/context/LanguageContext';
import i18n from './src/i18n';
import Pushy from 'pushy-react-native';
import { usePushNotifications } from './src/hooks/usePushNotifications';

// Register Pushy background notification listener (runs when app is closed/backgrounded)
if (Pushy) {
  Pushy.setNotificationListener(async (data: any) => {
    const title = data.title || '📿 Anjuman Ghulaman-e-Qalandar';
    const message = data.message || '';
    Pushy.notify(title, message, data);
  });
} else {
  console.warn('Pushy native module is null. Push notifications are disabled (running in Expo Go?).');
}


function AppBootstrap() {
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setConnection = useApiStore((s) => s.setConnection);
  
  // Initialize Push Notifications
  const { expoPushToken } = usePushNotifications();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated && expoPushToken?.data) {
      const registerToken = async () => {
        try {
          await apiFetch('/api/auth/push-token', {
            method: 'POST',
            body: JSON.stringify({ token: expoPushToken.data }),
          });
          console.log('Registered expo push token:', expoPushToken.data);
        } catch (err) {
          console.warn('Failed to register push token with backend:', err);
        }
      };
      registerToken();
    }
  }, [isAuthenticated, expoPushToken]);

  useEffect(() => {
    const init = async () => {
      await hydrateDashboardCache();
      const lang = await getStoredLanguage();
      if (lang) {
        setLanguage(lang);
        await i18n.changeLanguage(lang);
      }

      const status = await verifyApiConnection();
      setConnection(status.connected, status.databaseReady, status.error ?? null);

      // Removed Pushy as we are using expo-notifications
    };
    init();
  }, [setLanguage, setConnection]);

  return <RootNavigator />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <NavigationContainer>
            <StatusBar style="dark" translucent={true} backgroundColor="transparent" />
            <AppBootstrap />
          </NavigationContainer>
        </LanguageProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
