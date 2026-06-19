import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Image, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';

const { width } = Dimensions.get('window');

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

interface CategoryGroup {
  name: string;
  coverImage: string;
  count: number;
}

export function GalleryCategoriesScreen() {
  const navigation = useNavigation<any>();
  const [categories, setCategories] = useState<CategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGallery();
  }, []);

  async function fetchGallery() {
    try {
      const res = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/gallery`);
      const data = await res.json();
      if (data.success && data.data) {
        // Group by category
        const groups: Record<string, CategoryGroup> = {};
        data.data.forEach((img: GalleryImage) => {
          if (!groups[img.category]) {
            groups[img.category] = {
              name: img.category,
              coverImage: img.image_data, // Use first image found as cover
              count: 1
            };
          } else {
            groups[img.category].count++;
          }
        });
        setCategories(Object.values(groups));
      }
    } catch (err) {
      console.error('Failed to fetch gallery', err);
    } finally {
      setLoading(false);
    }
  };

  const renderCategory = ({ item }: { item: CategoryGroup }) => (
    <TouchableOpacity 
      style={styles.cardContainer} 
      activeOpacity={0.9}
      onPress={() => navigation.navigate('GalleryImages', { category: item.name })}
    >
      <Image source={{ uri: item.coverImage }} style={styles.cardImage} />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.gradient} />
      
      <View style={styles.content}>
        <View style={styles.contentHeader}>
          <Text style={styles.title} numberOfLines={2}>{item.name}</Text>
        </View>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Ionicons name="images" size={14} color={Colors.emerald} />
            <Text style={styles.badgeText}>{item.count} Photos</Text>
          </View>
          <View style={styles.arrowBadge}>
            <Ionicons name="chevron-forward" size={16} color={Colors.white} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, '#fdfaf4']} style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.primaryDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Photo Gallery</Text>
          <Text style={styles.headerSubtitle}>Explore moments and memories from our spiritual gatherings and events.</Text>
        </View>

        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Colors.emerald} />
          </View>
        ) : (
          <FlatList
            data={categories}
            keyExtractor={item => item.name}
            renderItem={renderCategory}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="images-outline" size={64} color={Colors.slate300} />
                <Text style={styles.emptyText}>No galleries found.</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 },
  backButton: { 
    marginBottom: 16, 
    width: 40, height: 40, 
    borderRadius: 20, 
    backgroundColor: '#fff', 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2
  },
  headerTitle: { fontSize: 32, fontWeight: '900', color: Colors.primaryDark, marginBottom: 8, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, color: Colors.slate600, fontWeight: '500', lineHeight: 22 },
  
  listContainer: { paddingHorizontal: 20, paddingBottom: 100, gap: 20 },
  cardContainer: { 
    width: '100%', 
    height: 220, 
    borderRadius: 24, 
    overflow: 'hidden', 
    backgroundColor: '#fff',
    shadowColor: '#059669', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 
  },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  gradient: { ...StyleSheet.absoluteFillObject, top: '30%' },
  
  content: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  contentHeader: { marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '900', color: 'white', textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, gap: 6 },
  badgeText: { fontSize: 13, fontWeight: '800', color: Colors.emerald, textTransform: 'uppercase' },
  
  arrowBadge: { backgroundColor: 'rgba(255,255,255,0.2)', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 16 },
  emptyText: { fontSize: 16, color: Colors.slate500, fontWeight: '600' }
});
