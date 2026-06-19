import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Image, Dimensions, Modal, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';
import { useLanguage } from '@/context/LanguageContext';

const { width, height } = Dimensions.get('window');
const COLUMN_SPACING = 12;
const NUM_COLUMNS = 3;
const ITEM_WIDTH = (width - (32 + (NUM_COLUMNS - 1) * COLUMN_SPACING)) / NUM_COLUMNS;

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

export function GalleryCategoriesScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { t, language } = useLanguage();

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  // Category Filter State
  const [activeCategory, setActiveCategory] = useState<string>('All');

  // Viewer State
  const [viewerVisible, setViewerVisible] = useState(false);
  const [initialIndex, setInitialIndex] = useState(0);

  useEffect(() => {
    fetchGallery();
  }, []);

  async function fetchGallery() {
    try {
      const res = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/gallery`);
      const data = await res.json();
      if (data.success && data.data) {
        setImages(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch gallery', err);
    } finally {
      setLoading(false);
    }
  };

  const categoriesList = Array.from(new Set(images.map(img => img.category)));
  const filteredImages = activeCategory === 'All' ? images : images.filter(img => img.category === activeCategory);

  const openViewer = (index: number) => {
    setInitialIndex(index);
    setViewerVisible(true);
  };

  const renderImage = ({ item, index }: { item: GalleryImage, index: number }) => (
    <TouchableOpacity 
      style={styles.gridItem}
      activeOpacity={0.8}
      onPress={() => openViewer(index)}
    >
      <Image source={{ uri: item.image_data }} style={styles.gridImage} />
      <LinearGradient colors={['rgba(0,0,0,0.8)', 'transparent']} style={styles.titleOverlay}>
        <Text style={styles.gridTitle} numberOfLines={2}>{item.title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, '#fdfaf4']} style={styles.container}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {language === 'ur' ? 'تصویری گیلری' : 'Photo Gallery'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {language === 'ur' 
              ? 'ہماری روحانی محافل اور تقریبات کے لمحات اور یادیں دریافت کریں۔' 
              : 'Explore moments and memories from our spiritual gatherings and events.'}
          </Text>
        </View>

        {!loading && categoriesList.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
            <TouchableOpacity
              style={[styles.filterPill, activeCategory === 'All' && styles.filterPillActive]}
              onPress={() => setActiveCategory('All')}
            >
              <Text style={[styles.filterPillText, activeCategory === 'All' && styles.filterPillTextActive]}>All Photos</Text>
            </TouchableOpacity>
            {categoriesList.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.filterPill, activeCategory === cat && styles.filterPillActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text style={[styles.filterPillText, activeCategory === cat && styles.filterPillTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.emerald} />
        </View>
      ) : (
        <FlatList
          data={filteredImages}
          keyExtractor={item => item.id}
          numColumns={NUM_COLUMNS}
          renderItem={renderImage}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="images-outline" size={64} color={Colors.slate300} />
              <Text style={styles.emptyText}>No photos found.</Text>
            </View>
          }
        />
      )}

      {/* Full Screen Image Viewer Modal */}
      <Modal visible={viewerVisible} transparent={true} animationType="fade" onRequestClose={() => setViewerVisible(false)}>
        <View style={styles.viewerContainer}>
          <TouchableOpacity 
            style={[styles.closeButton, { top: insets.top > 0 ? insets.top : 20 }]}
            onPress={() => setViewerVisible(false)}
          >
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>

          <FlatList
            data={filteredImages}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={initialIndex}
            getItemLayout={(data, index) => ({ length: width, offset: width * index, index })}
            renderItem={({ item, index }) => (
              <View style={{ width, height, backgroundColor: '#f8f9fa' }}>
                
                {/* Image Section (Top half) */}
                <View style={{ flex: 1.2, justifyContent: 'center', alignItems: 'center', backgroundColor: '#e9ecef' }}>
                  <Image 
                    source={{ uri: item.image_data }} 
                    style={{ width: '100%', height: '100%', resizeMode: 'contain' }} 
                  />
                </View>

                {/* Details Section (Bottom half) */}
                <View style={styles.detailsContainer}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category}</Text>
                  </View>
                  <Text style={styles.viewerTitle}>{item.title}</Text>
                  
                  {item.description ? (
                    <Text style={styles.viewerDesc}>{item.description}</Text>
                  ) : (
                    <Text style={styles.viewerDescEmpty}>No description provided.</Text>
                  )}
                  
                  <View style={styles.viewerFooter}>
                    <Text style={styles.viewerCounter}>Photo {index + 1} of {filteredImages.length}</Text>
                  </View>
                </View>

              </View>
            )}
          />
        </View>
      </Modal>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginBottom: 16 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: Colors.primaryDark, marginBottom: 8, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, color: Colors.slate600, fontWeight: '500', lineHeight: 22 },
  
  filtersContainer: { gap: 8, paddingBottom: 8, paddingRight: 32 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0' },
  filterPillActive: { backgroundColor: Colors.emerald, borderColor: Colors.emerald },
  filterPillText: { fontSize: 13, fontWeight: '700', color: Colors.primaryDark },
  filterPillTextActive: { color: 'white' },

  listContainer: { paddingHorizontal: 16, paddingBottom: 100 },
  columnWrapper: { gap: COLUMN_SPACING, marginBottom: COLUMN_SPACING },
  
  gridItem: { 
    width: ITEM_WIDTH, 
    height: ITEM_WIDTH, 
    borderRadius: 12, 
    overflow: 'hidden', 
    backgroundColor: 'white',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 
  },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  titleOverlay: { position: 'absolute', top: 0, left: 0, right: 0, padding: 6, paddingTop: 6, paddingBottom: 12 },
  gridTitle: { color: 'white', fontSize: 10, fontWeight: 'bold' },

  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 16 },
  emptyText: { fontSize: 16, color: Colors.slate500, fontWeight: '600' },
  
  // Viewer styles
  viewerContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)' },
  closeButton: { position: 'absolute', right: 20, zIndex: 10, padding: 8, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 24 },
  
  detailsContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  categoryBadgeText: {
    color: '#065f46',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  viewerTitle: { color: Colors.primaryDark, fontSize: 24, fontWeight: '900', marginBottom: 12, lineHeight: 30 },
  viewerDesc: { color: Colors.slate600, fontSize: 15, lineHeight: 22, flex: 1 },
  viewerDescEmpty: { color: Colors.slate400, fontSize: 14, fontStyle: 'italic', flex: 1 },
  viewerFooter: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  viewerCounter: { color: Colors.slate400, fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }
});
