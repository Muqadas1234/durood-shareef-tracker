import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import type { MainTabParamList } from './types';
import { HomeScreen } from '@/screens/HomeScreen';
import DashboardScreen from '@/screens/DashboardScreen';
import { LogDuroodScreen } from '@/screens/LogDuroodScreen';
import { AnalyticsScreen } from '@/screens/AnalyticsScreen';
import { LiveFeedScreen } from '@/screens/LiveFeedScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { EventsScreen } from '@/screens/EventsScreen';
import { NotificationsScreen } from '@/screens/NotificationsScreen';
import { GalleryCategoriesScreen } from '@/screens/GalleryCategoriesScreen';
import { useAuthStore } from '@/store/authStore';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.emeraldDark,
        tabBarInactiveTintColor: Colors.slate400,
        tabBarStyle: {
          position: 'absolute',
          bottom: 24,
          left: 16,
          right: 16,
          backgroundColor: Colors.white,
          borderRadius: 32,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 0,
          shadowColor: '#64748b',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: t('nav_home'),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: t('nav_dashboard'),
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
      <Tab.Screen
        name="Log"
        component={LogDuroodScreen}
        options={{
          tabBarLabel: t('nav_log'),
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size + 4} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
      <Tab.Screen
        name="Events"
        component={EventsScreen as any}
        options={{
          tabBarLabel: 'Events',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen as any}
        options={{
          tabBarLabel: 'Alerts',
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
      <Tab.Screen
        name="GalleryCategories"
        component={GalleryCategoriesScreen as any}
        options={{
          tabBarLabel: 'Gallery',
          tabBarIcon: ({ color, size }) => <Ionicons name="images" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t('nav_profile', 'Profile'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isAuthenticated = useAuthStore.getState().isAuthenticated;
            if (!isAuthenticated) {
              e.preventDefault();
              (navigation as any).navigate('Login');
            }
          },
        })}
      />
    </Tab.Navigator>
  );
}
