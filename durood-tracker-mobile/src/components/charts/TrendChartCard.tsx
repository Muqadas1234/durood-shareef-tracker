import React from 'react';
import { Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';

interface TrendChartCardProps {
  title: string;
  data: Array<{ label: string; value: number }>;
}

const chartWidth = Dimensions.get('window').width - 72;

export function TrendChartCard({ title, data }: TrendChartCardProps) {
  const chartData = data.map((d) => ({
    value: d.value,
    label: d.label,
    dataPointColor: Colors.emerald,
  }));

  return (
    <GlassCard style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {data.length === 0 ? (
        <Text style={styles.empty}>No data</Text>
      ) : (
        <LineChart
          data={chartData}
          width={chartWidth}
          height={200}
          color={Colors.emerald}
          thickness={3}
          startFillColor="rgba(5,150,105,0.3)"
          endFillColor="rgba(5,150,105,0.0)"
          areaChart
          hideRules
          yAxisTextStyle={styles.axis}
          xAxisLabelTextStyle={styles.axis}
          isAnimated
          curved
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
