import { useState, useEffect } from 'react';
import Pushy from 'pushy-react-native';

export interface PushNotificationState {
  expoPushToken?: { data: string }; // Retained property name to minimize changes in App.tsx
  notification?: any;
}

export const usePushNotifications = (): PushNotificationState => {
  const [pushyToken, setPushyToken] = useState<string | undefined>();

  useEffect(() => {
    if (!Pushy) {
      console.warn('Pushy native module is null. Push notifications are disabled (running in Expo Go?).');
      return;
    }

    // Start Pushy background socket listener
    Pushy.listen();

    // Register the device and fetch the Pushy Token
    Pushy.register()
      .then((deviceToken) => {
        console.log('Pushy Device Token registered:', deviceToken);
        setPushyToken(deviceToken);
      })
      .catch((err) => {
        console.warn('Pushy registration failed:', err);
      });

    // Listen to incoming notifications in the foreground
    Pushy.setNotificationListener(async (data: any) => {
      console.log('Received notification in foreground:', data);
      
      const title = data.title || '📿 Anjuman Ghulaman-e-Qalandar';
      const message = data.message || '';
      
      // Present a local notification on the screen with sound
      Pushy.notify(title, message, data);
    });
  }, []);

  return {
    expoPushToken: pushyToken ? { data: pushyToken } : undefined,
  };
};
