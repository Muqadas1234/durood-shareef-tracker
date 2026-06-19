import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Image, Modal, Dimensions } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';

const { width, height } = Dimensions.get('window');
const COLUMN_SPACING = 12;
const NUM_COLUMNS = 2;
const ITEM_WIDTH = (width - (32 + (NUM_COLUMNS - 1) * COLUMN_SPACING)) / NUM_COLUMNS;

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: string;
  image_data: string;
  created_at: string;
}

export function GalleryImagesScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  
  const category = route.params?.category || '';

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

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
        // Filter by category
        const filtered = data.data.filter((img: GalleryImage) => img.category === category);
        setImages(filtered);
      }
    } catch (err) {
      console.error('Failed to fetch gallery images', err);
    } finally {
      setLoading(false);
    }
  };

  const openViewer = (index: number) => {
    setInitialIndex(index);
    setViewerVisible(true);
  };

  const renderImage = ({ item, index }: { item: GalleryImage, index: number }) => (
    <View style={styles.gridItem}>
      <Image source={{ uri: item.image_data }} style={styles.gridImage} />
      
      {/* Title Overlay at Top */}
      <LinearGradient colors={['rgba(0,0,0,0.8)', 'transparent']} style={styles.titleOverlay}>
        <Text style={styles.gridTitle} numberOfLines={2}>{item.title}</Text>
      </LinearGradient>

      {/* Details Button Bottom Right */}
      <TouchableOpacity 
        style={styles.detailsButton}
        activeOpacity={0.8}
        onPress={() => openViewer(index)}
      >
        <Text style={styles.detailsButtonText}>Details</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={[Colors.background, '#f5f0e8', Colors.background]} style={styles.container}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, marginLeft: -8, marginRight: 8 }}>
          <Ionicons name="arrow-back" size={24} color={Colors.emerald} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{category.toUpperCase()}</Text>
          <Text style={styles.headerSubtitle}>{images.length} Photos</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.emerald} />
        </View>
      ) : (
        <FlatList
          data={images}
          keyExtractor={item => item.id}
          numColumns={NUM_COLUMNS}
          renderItem={renderImage}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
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
            data={images}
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
                    <Text style={styles.viewerCounter}>Photo {index + 1} of {images.length}</Text>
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
  headerTitle: { fontSize: 22, fontWeight: '900', color: Colors.primaryDark },
  headerSubtitle: { fontSize: 13, color: Colors.slate500, fontWeight: '600' },
  listContainer: { paddingHorizontal: 16, paddingBottom: 40 },
  columnWrapper: { gap: COLUMN_SPACING, marginBottom: COLUMN_SPACING },
  
  // Grid Item
  gridItem: { 
    width: ITEM_WIDTH, 
    height: ITEM_WIDTH, // Aspect ratio 1:1
    borderRadius: 16, 
    overflow: 'hidden', 
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  titleOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    padding: 8,
    paddingTop: 10,
    paddingBottom: 20,
  },
  gridTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  detailsButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(5, 150, 105, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  detailsButtonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },

  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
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
