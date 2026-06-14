import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

interface RankBadgeProps {
  rank: number;
}

export function RankBadge({ rank }: RankBadgeProps) {
  const style = rank === 1 ? styles.gold : rank === 2 ? styles.silver : rank === 3 ? styles.bronze : styles.default;

  return (
    <View style={[styles.badge, style]}>
      <Text style={[styles.text, rank <= 3 && styles.textDark]}>{rank}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  gold: {
    backgroundColor: 'rgba(223,197,133,0.15)',
    borderColor: 'rgba(223,197,133,0.6)',
  },
  silver: {
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
  },
  bronze: {
    backgroundColor: '#fff7ed',
    borderColor: '#fed7aa',
  },
  default: {
    backgroundColor: 'rgba(5,150,105,0.06)',
    borderColor: 'rgba(5,150,105,0.1)',
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.emerald,
  },
  textDark: {
    color: Colors.primaryDark,
  },
});
