import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';
import { formatNumber } from '@/utils/format';

interface StatGridProps {
  activeCountries: number;
  activeCities: number;
  topCountry: string;
  topCity: string;
}

export function StatGrid({ activeCountries, activeCities, topCountry, topCity }: StatGridProps) {
  const { t } = useTranslation();

  const stats = [
    { label: t('dash_active_countries'), value: formatNumber(activeCountries) },
    { label: t('dash_active_cities'), value: formatNumber(activeCities) },
    { label: t('dash_top_country'), value: topCountry || '—', wide: true },
    { label: t('dash_top_city'), value: topCity || '—', wide: true },
  ];

  return (
    <View style={styles.grid}>
      {stats.map((stat) => (
        <GlassCard key={stat.label} style={[styles.stat, stat.wide && styles.wide]}>
          <Text style={styles.label}>{stat.label}</Text>
          <Text style={styles.value} numberOfLines={1}>{stat.value}</Text>
        </GlassCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  stat: {
    width: '48%',
    flexGrow: 1,
    padding: 14,
  },
  wide: {
    width: '100%',
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.emerald,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
});
