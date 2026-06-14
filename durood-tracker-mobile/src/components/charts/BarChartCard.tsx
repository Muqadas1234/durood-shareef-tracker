import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';

interface BarChartCardProps {
  title: string;
  data: Array<{ label: string; value: number }>;
  horizontal?: boolean;
}

const chartWidth = Dimensions.get('window').width - 72;

export function BarChartCard({ title, data, horizontal }: BarChartCardProps) {
  const chartData = data.map((d) => ({
    value: d.value,
    label: d.label.length > 10 ? `${d.label.slice(0, 8)}…` : d.label,
    frontColor: Colors.emerald,
    gradientColor: Colors.teal,
    showGradient: true,
  }));

  return (
    <GlassCard style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {data.length === 0 ? (
        <Text style={styles.empty}>No data</Text>
      ) : horizontal ? (
        <BarChart
          data={chartData}
          horizontal
          barWidth={16}
          spacing={14}
          roundedTop
          roundedBottom
          hideRules
          xAxisThickness={0}
          yAxisThickness={0}
          yAxisTextStyle={styles.axis}
          xAxisLabelTextStyle={styles.axis}
          width={chartWidth}
          height={Math.max(200, data.length * 36)}
          isAnimated
        />
      ) : (
        <BarChart
          data={chartData}
          barWidth={28}
          spacing={20}
          roundedTop
          hideRules
          xAxisThickness={0}
          yAxisThickness={0}
          yAxisTextStyle={styles.axis}
          xAxisLabelTextStyle={styles.axis}
          width={chartWidth}
          height={220}
          isAnimated
        />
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
    marginBottom: 16,
  },
  empty: {
    textAlign: 'center',
    color: Colors.slate400,
    paddingVertical: 40,
  },
  axis: {
    fontSize: 10,
    color: Colors.slate500,
    fontWeight: '600',
  },
});
