import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';
import { formatNumber } from '@/utils/format';

interface GlobalCounterCardProps {
  totalCount: number;
  totalSubmissions: number;
  loading?: boolean;
  onRefresh?: () => void;
  title?: string;
  showLiveSub?: boolean;
  style?: any;
}

export function GlobalCounterCard({
  totalCount,
  totalSubmissions,
  loading,
  onRefresh,
  title,
  showLiveSub = false,
  style,
}: GlobalCounterCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={{ width: 34 }} />
        <Text style={styles.headerLabel}>{title || t('dash_global_counter')}</Text>
        {onRefresh ? (
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh" size={18} color={Colors.emerald} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 34 }} />
        )}
      </View>

      <Text style={styles.counter} adjustsFontSizeToFit numberOfLines={1}>
        {loading ? '—' : formatNumber(totalCount)}
      </Text>

      {showLiveSub ? (
        <Text style={styles.liveSubInside}>
          {t('home_live_sub')}{' '}
          <Text style={styles.liveBoldInside}>{formatNumber(totalSubmissions)}</Text>
        </Text>
      ) : (
        <View style={styles.subRow}>
          <Ionicons name="people" size={16} color={Colors.emerald} />
          <Text style={styles.subText}>
            {t('dash_counter_sub')} <Text style={styles.subBold}>{formatNumber(totalSubmissions)}</Text>
          </Text>
        </View>
      )}

      <Text style={styles.polling}>{t('dash_counter_polling')}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.emerald,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textAlign: 'center',
    flex: 1,
  },
  refreshBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(5,150,105,0.08)',
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counter: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.primaryDark,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  subText: {
    fontSize: 13,
    color: Colors.slate500,
    fontWeight: '600',
  },
  subBold: {
    color: Colors.primaryDark,
    fontWeight: '800',
  },
  polling: {
    fontSize: 10,
    color: Colors.slate400,
    marginTop: 8,
    fontWeight: '600',
  },
  liveSubInside: {
    fontSize: 12,
    color: Colors.slate500,
    marginTop: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  liveBoldInside: {
    color: Colors.emerald,
    fontWeight: '800',
  },
});
