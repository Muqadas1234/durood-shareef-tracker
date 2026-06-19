import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';
import { useLanguage } from '@/context/LanguageContext';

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
  const { t } = useLanguage();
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
      activeOpacity={0.8}
      onPress={() => navigation.navigate('GalleryImages', { category: item.name })}
    >
      <Image source={{ uri: item.coverImage }} style={styles.cardImage} />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.gradient} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{item.name.toUpperCase()}</Text>
        <View style={styles.badge}>
          <Ionicons name="images" size={14} color={Colors.emerald} />
          <Text style={styles.badgeText}>{item.count} Photos</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, '#f5f0e8', Colors.background]} style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t?.('gallery_title') || 'Gallery'}</Text>
          <Text style={styles.headerSubtitle}>{t?.('gallery_subtitle') || 'Explore our event memories'}</Text>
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
  header: { padding: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.primaryDark },
  headerSubtitle: { fontSize: 15, color: Colors.slate500, fontWeight: '500', marginTop: 4 },
  listContainer: { paddingHorizontal: 16, paddingBottom: 100, gap: 16 },
  cardContainer: { width: '100%', height: 200, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  gradient: { ...StyleSheet.absoluteFillObject, top: '40%' },
  content: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  title: { fontSize: 22, fontWeight: '900', color: 'white', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start', gap: 6 },
  badgeText: { fontSize: 12, fontWeight: '800', color: Colors.primaryDark },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 16 },
  emptyText: { fontSize: 16, color: Colors.slate500, fontWeight: '600' }
});
