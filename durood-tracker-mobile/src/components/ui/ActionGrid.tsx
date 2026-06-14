import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface ActionItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color?: string;
}

interface ActionGridProps {
  items: ActionItem[];
}

export function ActionGrid({ items }: ActionGridProps) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <TouchableOpacity key={item.id} style={styles.card} onPress={item.onPress}>
          <View style={[styles.iconBox, { backgroundColor: item.color ? `${item.color}15` : Colors.cardBorder }]}>
            <Ionicons name={item.icon} size={28} color={item.color || Colors.emeraldDark} />
          </View>
          <Text style={styles.title}>{item.title}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 24,
    rowGap: 16,
  },
  card: {
    width: '31%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate600,
    textAlign: 'center',
  },
});
