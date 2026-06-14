import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { formatNumber, formatTimeAgo } from '@/utils/format';

interface ActivityFeedItemProps {
  name: string;
  count: number;
  city: string;
  country: string;
  createdAt: string;
}

export function ActivityFeedItem({ name, count, city, country, createdAt }: ActivityFeedItemProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name="sparkles" size={16} color={Colors.gold} />
      </View>
      <View style={styles.content}>
        <Text style={styles.text}>
          <Text style={styles.name}>{name}</Text>
          {' '}{t('dash_feed_recited')}{' '}
          <Text style={styles.count}>{formatNumber(count)}</Text>
          {' '}{t('dash_feed_durood')}{' '}
          {t('dash_feed_from')} <Text style={styles.location}>{city}, {country}</Text>
        </Text>
        <Text style={styles.time}>{formatTimeAgo(createdAt)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(5,150,105,0.06)',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(217,119,6,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  text: {
    fontSize: 13,
    color: Colors.slate600,
    lineHeight: 20,
  },
  name: {
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  count: {
    fontWeight: '800',
    color: Colors.emerald,
    fontVariant: ['tabular-nums'],
  },
  location: {
    fontWeight: '600',
    color: Colors.emerald,
  },
  time: {
    fontSize: 11,
    color: Colors.slate400,
    marginTop: 4,
    fontWeight: '600',
  },
});
