import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { GlassCard } from '@/components/ui/GlassCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { TrendChartCard } from '@/components/charts/TrendChartCard';
import { useDashboardData } from '@/hooks/useDuroodData';
import { getGroupedBreakdown } from '@/utils/analytics';
import { useAppStore } from '@/store/appStore';
import { formatNumber } from '@/utils/format';
import { Colors } from '@/constants/colors';

export function AnalyticsScreen() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const { data, isFetching, refetch } = useDashboardData();
  const [chartTab, setChartTab] = useState('countries');
  const [breakdownTab, setBreakdownTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const countryChart = (data?.countryData || []).slice(0, 8).map((c) => ({
    label: c.country,
    value: c.total_count,
  }));

  const cityChart = (data?.cityData || []).slice(0, 8).map((c) => ({
    label: c.city,
    value: c.total_count,
  }));

  const trendChart = (data?.trendData || []).map((trend) => ({
    label: trend.date,
    value: trend.count,
  }));

  const breakdown = getGroupedBreakdown(data?.dailyLocationData || [], breakdownTab, language);

  return (
    <SafeScreen onRefresh={() => refetch()} refreshing={isFetching}>
      <ScreenHeader title={t('dash_title')} subtitle={t('dash_subtitle')} />

      <SegmentedControl
        segments={[
          { key: 'countries', label: t('dash_tab_countries') },
          { key: 'cities', label: t('dash_tab_cities') },
          { key: 'trend', label: t('dash_tab_trend') },
        ]}
        activeKey={chartTab}
        onChange={setChartTab}
      />

      {chartTab === 'countries' && (
        <BarChartCard title={t('dash_country_totals')} data={countryChart} />
      )}
      {chartTab === 'cities' && (
        <BarChartCard title={t('dash_city_totals')} data={cityChart} horizontal />
      )}
      {chartTab === 'trend' && (
        <TrendChartCard title={t('dash_tab_trend')} data={trendChart} />
      )}

      <View style={styles.breakdownHeader}>
        <Text style={styles.breakdownTitle}>{t('dash_breakdown_title')}</Text>
        <Text style={styles.breakdownDesc}>{t('dash_breakdown_desc')}</Text>
      </View>

      <SegmentedControl
        segments={[
          { key: 'daily', label: t('dash_breakdown_daily') },
          { key: 'weekly', label: t('dash_breakdown_weekly') },
          { key: 'monthly', label: t('dash_breakdown_monthly') },
        ]}
        activeKey={breakdownTab}
        onChange={(key) => setBreakdownTab(key as typeof breakdownTab)}
      />

      {breakdown.length === 0 ? (
        <GlassCard style={styles.empty}>
          <Text style={styles.emptyText}>{t('lead_no_records')}</Text>
        </GlassCard>
      ) : (
        breakdown.slice(0, 5).map((period) => (
          <GlassCard key={period.key} style={styles.periodCard}>
            <View style={styles.periodHeader}>
              <Text style={styles.periodLabel}>{period.label}</Text>
              <Text style={styles.periodTotal}>{formatNumber(period.totalRecitations)}</Text>
            </View>
            {period.locations.slice(0, 3).map((loc) => (
              <View key={`${loc.city}-${loc.country}`} style={styles.locRow}>
                <Text style={styles.locName}>{loc.city}, {loc.country}</Text>
                <Text style={styles.locCount}>{formatNumber(loc.totalCount)}</Text>
              </View>
            ))}
          </GlassCard>
        ))
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  breakdownHeader: {
    marginTop: 24,
    marginBottom: 12,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  breakdownDesc: {
    fontSize: 12,
    color: Colors.slate500,
    marginTop: 4,
  },
  empty: {
    marginTop: 12,
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    color: Colors.slate400,
    fontWeight: '600',
  },
  periodCard: {
    marginTop: 12,
  },
  periodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(5,150,105,0.08)',
  },
  periodLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primaryDark,
    flex: 1,
  },
  periodTotal: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.emerald,
  },
  locRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  locName: {
    fontSize: 12,
    color: Colors.slate600,
    fontWeight: '600',
    flex: 1,
  },
  locCount: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.emerald,
  },
});
