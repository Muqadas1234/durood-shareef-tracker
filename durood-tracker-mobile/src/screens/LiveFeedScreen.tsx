import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { GlassCard } from '@/components/ui/GlassCard';
import { ActivityFeedItem } from '@/components/feed/ActivityFeedItem';
import { useDashboardData } from '@/hooks/useDuroodData';
import { Colors } from '@/constants/colors';

export function LiveFeedScreen() {
  const { t } = useTranslation();
  const { data, isFetching, refetch } = useDashboardData();
  const entries = data?.recentEntries || [];

  return (
    <SafeScreen onRefresh={() => refetch()} refreshing={isFetching}>
      <ScreenHeader title={t('dash_live_feed')} subtitle={t('dash_counter_polling')} />

      <GlassCard>
        {entries.length === 0 ? (
          <Text style={styles.empty}>{t('dash_waiting')}</Text>
        ) : (
          entries.map((entry) => (
            <ActivityFeedItem
              key={entry.id}
              name={entry.name}
              count={entry.count}
              city={entry.city}
              country={entry.country}
              createdAt={entry.created_at}
            />
          ))
        )}
      </GlassCard>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  empty: {
    textAlign: 'center',
    color: Colors.slate400,
    paddingVertical: 40,
    fontWeight: '600',
    fontSize: 14,
  },
});
