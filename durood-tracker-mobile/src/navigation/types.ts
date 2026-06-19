import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type RootStackParamList = {
  Splash: undefined;
  LanguageSelection: undefined;
  Login: undefined;
  Signup: undefined;
  Verify: { email: string };
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  MainTabs: undefined;
  AdminData: undefined;
  Events: undefined;
  EventDetails: { id: string };
  AdminEvents: undefined;
  AdminGallery: undefined;
  About: undefined;
  GalleryImages: { category: string };
};

export type MainTabParamList = {
  Home: undefined;
  Dashboard: undefined;
  Log: undefined;
  Events: undefined;
  Analytics: undefined;
  Feed: undefined;
  Notifications: undefined;
  Profile: undefined;
  GalleryCategories: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
