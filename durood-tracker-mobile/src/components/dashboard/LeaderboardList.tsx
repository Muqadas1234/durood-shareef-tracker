import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '@/components/ui/GlassCard';
import { RankBadge } from '@/components/ui/RankBadge';
import { Colors } from '@/constants/colors';
import { formatNumber } from '@/utils/format';

export interface LeaderboardRow {
  id: string;
  title: string;
  subtitle?: string;
  count: number;
  meta?: string;
}

interface LeaderboardListProps {
  title: string;
  rows: LeaderboardRow[];
  emptyMessage?: string;
}

export function LeaderboardList({ title, rows, emptyMessage }: LeaderboardListProps) {
  const { t } = useTranslation();

  return (
    <GlassCard style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {rows.length === 0 ? (
        <Text style={styles.empty}>{emptyMessage || t('lead_no_records')}</Text>
      ) : (
        rows.map((row, index) => (
          <View key={row.id} style={styles.row}>
            <RankBadge rank={index + 1} />
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>{row.title}</Text>
              {row.subtitle && <Text style={styles.subtitle} numberOfLines={1}>{row.subtitle}</Text>}
              {row.meta && <Text style={styles.meta}>{row.meta}</Text>}
            </View>
            <View style={styles.countCol}>
              <Text style={styles.count}>{formatNumber(row.count)}</Text>
              <Text style={styles.countLabel}>{t('lead_recitations')}</Text>
            </View>
          </View>
        ))
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
    marginBottom: 12,
  },
  empty: {
    textAlign: 'center',
    color: Colors.slate400,
    paddingVertical: 24,
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(5,150,105,0.06)',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.slate800,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.slate400,
    marginTop: 2,
    fontWeight: '600',
  },
  meta: {
    fontSize: 10,
    color: Colors.emerald,
    marginTop: 2,
    fontWeight: '600',
  },
  countCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  count: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.emerald,
    fontVariant: ['tabular-nums'],
  },
  countLabel: {
    fontSize: 9,
    color: Colors.slate400,
    fontWeight: '600',
  },
});
