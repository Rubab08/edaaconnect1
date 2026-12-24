import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';

const CLOUDINARY_CLOUD_NAME = 'tycro3xk';
const CLOUDINARY_UPLOAD_PRESET = 'insta-posts';
const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

export default function InstaFeedScreen({ route }) {
  const userId = route?.params?.userId || 'guest';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create-post modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedUri, setSelectedUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  //  Real-time Firestore listener for posts
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedPosts = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosts(fetchedPosts);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore feed error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  //  Pick & resize image on device before uploading
  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 1,
    });

    if (result.canceled) return;

    const compressed = await ImageManipulator.manipulateAsync(
      result.assets[0].uri,
      [{ resize: { width: 1080 } }],
      { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG }
    );

    setSelectedUri(compressed.uri);
    setModalVisible(true);
  };

  // Upload to Cloudinary then save URLs to Firestore
  const handleUploadPost = async () => {
    if (!selectedUri) return;
    setUploading(true);

    try {
      const uploadResult = await FileSystem.uploadAsync(
        CLOUDINARY_UPLOAD_URL,
        selectedUri,
        {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'file',
          parameters: {
            upload_preset: CLOUDINARY_UPLOAD_PRESET,
          },
        }
      );

      const data = JSON.parse(uploadResult.body);
      if (uploadResult.status < 200 || uploadResult.status >= 300 || !data.secure_url) {
        throw new Error(data.error?.message || 'Cloudinary upload failed');
      }

      // Generate Instagram-style optimized URLs
      const imageUrl = data.secure_url.replace(
        '/upload/',
        '/upload/w_1080,q_auto,f_auto/'
      );
      const thumbnailUrl = data.secure_url.replace(
        '/upload/',
        '/upload/w_300,q_auto,f_auto/'
      );

      await addDoc(collection(db, 'posts'), {
        userId,
        caption: caption.trim(),
        imageUrl,
        thumbnailUrl,
        createdAt: serverTimestamp(),
      });

      setModalVisible(false);
      setCaption('');
      setSelectedUri(null);
    } catch (error) {
      Alert.alert('Upload Failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  const renderPost = ({ item }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Text style={styles.username}>{item.userId}</Text>
      </View>

      <Image
        source={{ uri: item.imageUrl }}
        placeholder={{ uri: item.thumbnailUrl }}
        style={styles.postImage}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />

      {item.caption ? (
        <View style={styles.captionContainer}>
          <Text style={styles.captionText}>
            <Text style={styles.username}>{item.userId} </Text>
            {item.caption}
          </Text>
        </View>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0095f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.newPostBtn} onPress={handlePickImage}>
          <Text style={styles.newPostBtnText}>+ New Post</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {'No posts yet. Tap "+ New Post" to share!'}
          </Text>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent={false}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>New Post</Text>

          {selectedUri && (
            <Image
              source={{ uri: selectedUri }}
              style={styles.previewImage}
              contentFit="cover"
            />
          )}

          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            value={caption}
            onChangeText={setCaption}
            multiline
          />

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalBtn, styles.cancelBtn]}
              onPress={() => {
                setModalVisible(false);
                setSelectedUri(null);
              }}
              disabled={uploading}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalBtn, styles.shareBtn]}
              onPress={handleUploadPost}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.shareBtnText}>Share</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#202957' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#202957',
  },
  title: { fontSize: 22, fontWeight: 'bold' },
  newPostBtn: {
    backgroundColor: '#0095f6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newPostBtnText: { color: '#ffff', fontWeight: '600' },
  postCard: { marginBottom: 16 },
  postHeader: { padding: 12 },
  username: { fontWeight: '700', fontSize: 14, color: '#fff' },
  postImage: { width: '100%', aspectRatio: 4 / 5, backgroundColor: '#f0f0f0' },
  captionContainer: { paddingHorizontal: 12, paddingTop: 8 },
  captionText: { fontSize: 14, color: '#ffff' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#777' },
  modalContainer: { flex: 1, padding: 20, backgroundColor: '#fff' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, marginTop: 30 },
  previewImage: {
    width: '100%',
    height: 320,
    borderRadius: 10,
    marginBottom: 16,
    backgroundColor: '#eee',
  },
  captionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  modalBtn: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#8b3dff' },
  cancelBtnText: { color: '#ffff', fontWeight: '600' },
  shareBtn: { backgroundColor: '#8b3dff' },
  shareBtnText: { color: '#ffff', fontWeight: '600' },
});