import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Image, Modal, Dimensions } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/config';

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
    <TouchableOpacity 
      style={styles.gridItem}
      activeOpacity={0.8}
      onPress={() => openViewer(index)}
    >
      <Image source={{ uri: item.image_data }} style={styles.gridImage} />
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, '#f5f0e8', Colors.background]} style={styles.container}>
      <View style={{ paddingTop: insets.top, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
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
              <View style={{ width, height, justifyContent: 'center', alignItems: 'center' }}>
                <Image 
                  source={{ uri: item.image_data }} 
                  style={{ width: '100%', height: '80%', resizeMode: 'contain' }} 
                />
                <View style={styles.viewerOverlay}>
                  <Text style={styles.viewerTitle}>{item.title}</Text>
                  {item.description ? <Text style={styles.viewerDesc}>{item.description}</Text> : null}
                  <Text style={styles.viewerCounter}>{index + 1} / {images.length}</Text>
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
  gridItem: { width: ITEM_WIDTH, height: ITEM_WIDTH * 1.2, borderRadius: 16, overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.05)' },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Viewer styles
  viewerContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' },
  closeButton: { position: 'absolute', right: 20, zIndex: 10, padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
  viewerOverlay: { position: 'absolute', bottom: 40, left: 20, right: 20, padding: 20, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20 },
  viewerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  viewerDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  viewerCounter: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 'bold' }
});
