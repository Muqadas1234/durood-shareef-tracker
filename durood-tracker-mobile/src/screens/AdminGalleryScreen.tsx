import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image, Alert, FlatList, TextInput, KeyboardAvoidingView, Platform, Dimensions, Modal } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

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

export function AdminGalleryScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  // Viewer State
  const [viewerVisible, setViewerVisible] = useState(false);
  const [initialIndex, setInitialIndex] = useState(0);

  // Category Filter State
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    fetchGallery();
  }, []);

  async function fetchGallery() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/admin/gallery`);
      const data = await res.json();
      if (data.success && data.data) {
        setImages(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch gallery', err);
      Alert.alert('Error', 'Failed to fetch gallery images');
    } finally {
      setLoading(false);
    }
  }

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageUri(result.assets[0].uri);
      // Construct Data URI string matching the web version
      const mimeType = result.assets[0].uri.endsWith('.png') ? 'image/png' : 'image/jpeg';
      setImageBase64(`data:${mimeType};base64,${result.assets[0].base64}`);
    }
  };

  const handleUpload = async () => {
    if (!title || !category || !imageBase64) {
      Alert.alert('Missing Fields', 'Title, category, and an image are required.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/admin/gallery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          description,
          image_data: imageBase64
        })
      });
      const data = await res.json();
      if (data.success) {
        Alert.alert('Success', 'Image uploaded successfully!');
        setTitle('');
        setCategory('');
        setDescription('');
        setImageUri(null);
        setImageBase64(null);
        fetchGallery();
      } else {
        Alert.alert('Error', data.error || 'Failed to upload image.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Network request failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Image', 'Are you sure you want to delete this image?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive', 
        onPress: async () => {
          try {
            const res = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/admin/gallery?id=${id}`, {
              method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
              setImages(prev => prev.filter(img => img.id !== id));
            } else {
              Alert.alert('Error', 'Failed to delete image');
            }
          } catch (err) {
            Alert.alert('Error', 'Network request failed');
          }
        } 
      }
    ]);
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

      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id)}
      >
        <Ionicons name="trash" size={16} color="white" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={['#fdfaf4', '#f5f0e8']} style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.emerald} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Gallery</Text>
        </View>

        <FlatList
          ListHeaderComponent={
            <View style={styles.uploadSection}>
              <Text style={styles.sectionTitle}>Upload New Image</Text>
              <View style={styles.card}>
                <Input label="Image Title *" placeholder="e.g. Annual Gathering" value={title} onChangeText={setTitle} />
                <Input label="Category *" placeholder="e.g. Sehwan Events" value={category} onChangeText={setCategory} />
                <TextInput 
                  placeholder="Description (Optional)" 
                  value={description} 
                  onChangeText={setDescription}
                  style={styles.textArea}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
                
                <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImage}>
                  {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                  ) : (
                    <View style={styles.imagePickerPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={32} color={Colors.emerald} />
                      <Text style={styles.imagePickerText}>Tap to select image</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <Button 
                  title={isUploading ? "Uploading..." : "Upload Image"} 
                  onPress={handleUpload} 
                  loading={isUploading}
                  disabled={isUploading}
                  style={{ marginTop: 16 }}
                />
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Existing Images ({filteredImages.length})</Text>
              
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
          }
          data={filteredImages}
          keyExtractor={item => item.id}
          numColumns={NUM_COLUMNS}
          renderItem={renderImage}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="images-outline" size={48} color={Colors.slate300} />
                <Text style={styles.emptyText}>No images uploaded yet.</Text>
              </View>
            ) : null
          }
          ListFooterComponent={
            loading ? <ActivityIndicator size="large" color={Colors.emerald} style={{ marginTop: 20 }} /> : null
          }
        />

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  backButton: { padding: 8, marginRight: 8, backgroundColor: 'white', borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.primaryDark },
  
  listContainer: { paddingHorizontal: 16, paddingBottom: 40 },
  uploadSection: { paddingTop: 24, paddingBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark, marginBottom: 12 },
  
  card: { backgroundColor: 'white', padding: 16, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  textArea: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 16, fontSize: 15, color: '#334155', minHeight: 80, marginBottom: 16 },
  
  imagePickerBtn: { height: 160, backgroundColor: '#f8fafc', borderWidth: 2, borderColor: '#e2e8f0', borderStyle: 'dashed', borderRadius: 16, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePickerPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  imagePickerText: { fontSize: 14, fontWeight: '600', color: Colors.slate500 },

  columnWrapper: { gap: COLUMN_SPACING, marginBottom: COLUMN_SPACING },
  gridItem: { width: ITEM_WIDTH, height: ITEM_WIDTH, borderRadius: 12, overflow: 'hidden', backgroundColor: 'white', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  titleOverlay: { position: 'absolute', top: 0, left: 0, right: 0, padding: 6, paddingTop: 6, paddingBottom: 12 },
  gridTitle: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  deleteButton: { position: 'absolute', bottom: 4, right: 4, backgroundColor: 'rgba(239, 68, 68, 0.9)', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  
  filtersContainer: { gap: 8, paddingBottom: 16, marginTop: 4 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0' },
  filterPillActive: { backgroundColor: Colors.emerald, borderColor: Colors.emerald },
  filterPillText: { fontSize: 13, fontWeight: '700', color: Colors.primaryDark },
  filterPillTextActive: { color: 'white' },

  emptyContainer: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 14, color: Colors.slate400, fontWeight: '500' },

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
