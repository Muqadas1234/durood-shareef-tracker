import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { SplashScreen } from '@/screens/SplashScreen';
import { LanguageSelectionScreen } from '@/screens/LanguageSelectionScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { SignupScreen } from '@/screens/SignupScreen';
import { VerifyScreen } from '@/screens/VerifyScreen';
import { ForgotPasswordScreen } from '@/screens/ForgotPasswordScreen';
import { ResetPasswordScreen } from '@/screens/ResetPasswordScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { AdminDataScreen } from '@/screens/AdminDataScreen';
import { EventsScreen } from '@/screens/EventsScreen';
import { EventDetailsScreen } from '@/screens/EventDetailsScreen';
import { NotificationsScreen } from '@/screens/NotificationsScreen';
import { AdminEventsScreen } from '@/screens/AdminEventsScreen';
import { AboutScreen } from '@/screens/AboutScreen';
import { GalleryImagesScreen } from '@/screens/GalleryImagesScreen';
import { AdminGalleryScreen } from '@/screens/AdminGalleryScreen';
import { Colors } from '@/constants/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="Verify" component={VerifyScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen
        name="AdminData"
        component={AdminDataScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Events"
        component={EventsScreen}
        options={{ headerShown: true, headerTintColor: Colors.emerald, title: '' }}
      />
      <Stack.Screen
        name="EventDetails"
        component={EventDetailsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminEvents"
        component={AdminEventsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminGallery"
        component={AdminGalleryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GalleryImages"
        component={GalleryImagesScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
