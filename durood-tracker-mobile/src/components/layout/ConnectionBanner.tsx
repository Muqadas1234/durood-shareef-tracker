import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useApiStore } from '@/store/apiStore';
import { API_BASE_URL } from '@/constants/config';
import { Colors } from '@/constants/colors';

interface ConnectionBannerProps {
  onRetry?: () => void;
}

export function ConnectionBanner({ onRetry }: ConnectionBannerProps) {
  const { t } = useTranslation();
  const { isLive, databaseReady, connectionError } = useApiStore();

  if (isLive && databaseReady) {
    return (
      <View style={[styles.banner, styles.live]}>
        <Ionicons name="cloud-done" size={16} color={Colors.emerald} />
        <Text style={styles.liveText}>{t('connection_live')}</Text>
      </View>
    );
  }

  if (!isLive && connectionError) {
    return (
      <View style={[styles.banner, styles.offline]}>
        <Ionicons name="cloud-offline" size={16} color={Colors.gold} />
        <View style={styles.offlineContent}>
          <Text style={styles.offlineText}>{t('offline_banner')}</Text>
          <Text style={styles.apiHint} numberOfLines={1}>API: {API_BASE_URL}</Text>
        </View>
        {onRetry && (
          <TouchableOpacity onPress={onRetry} style={styles.retryBtn}>
            <Ionicons name="refresh" size={16} color={Colors.emerald} />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (isLive && !databaseReady) {
    return (
      <View style={[styles.banner, styles.warning]}>
        <Ionicons name="warning" size={16} color={Colors.gold} />
        <Text style={styles.warningText}>{connectionError || t('connection_db_error')}</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  live: {
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.2)',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.emerald,
    flex: 1,
  },
  offline: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: 'rgba(217,119,6,0.25)',
  },
  offlineContent: {
    flex: 1,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gold,
  },
  apiHint: {
    fontSize: 10,
    color: Colors.slate400,
    marginTop: 2,
  },
  warning: {
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: 'rgba(220,38,38,0.2)',
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
    flex: 1,
  },
  retryBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(5,150,105,0.1)',
  },
});
