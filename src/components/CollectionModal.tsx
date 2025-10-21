import { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, Pressable, Image, Platform } from 'react-native';
import { useThemeColor } from '~/src/utils/theme';
import { useCollectionsStore } from '~/src/store/collections';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS } from 'react-native-reanimated';

type Props = { visible: boolean; onClose: () => void; editingId?: string | null };

export function CollectionModal({ visible, onClose, editingId = null }: Props) {
  const { isDark, bg, text } = useThemeColor();
  const add = useCollectionsStore((s) => s.addCollection);
  const edit = useCollectionsStore((s) => s.editCollection);
  const remove = useCollectionsStore((s) => s.removeCollection);
  const detach = (require('~/src/store/bookmarks') as any).useBookmarksStore?.getState?.()?.detachCollection;
  const collections = useCollectionsStore((s) => s.collections);
  const target = editingId ? collections.find((c) => c.id === editingId) : null;

  const [name, setName] = useState(target?.name || '');
  const [image, setImage] = useState<string | null>(target?.image || null);
  const [color, setColor] = useState<string | null>(target?.color || null);
  const COLOR_CHOICES = ['#1d4ed8', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#14b8a6'];

  // Drag-to-dismiss using Reanimated + Gesture Handler
  const translateY = useSharedValue(0);
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const onDismiss = () => onClose();
  useEffect(() => { if (visible) translateY.value = 0; }, [visible]);
  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) translateY.value = e.translationY;
    })
    .onEnd((e) => {
      const shouldClose = e.translationY > 140 || e.velocityY > 900;
      if (shouldClose) {
        translateY.value = withTiming(600, { duration: 180 }, () => runOnJS(onDismiss)());
      } else {
        translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  async function pickImage() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.9 });
    if (!res.canceled && res.assets?.[0]?.uri) setImage(res.assets[0].uri);
  }

  function save() {
    if (editingId) {
      edit(editingId, { name: name.trim(), image, color });
    } else {
      add({ name: name.trim(), image, color });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  }

  function handleDelete() {
    if (!editingId) return;
    if (detach) detach(editingId);
    remove(editingId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  }

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'transparent', justifyContent: 'flex-end' }}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[{ backgroundColor: bg, padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, sheetStyle]}>
            <View style={{ alignItems: 'center', marginBottom: 12, paddingVertical: 8 }}>
              <View style={{ width: 40, height: 4, borderRadius: 9999, backgroundColor: isDark ? '#334155' : '#cbd5e1' }} />
            </View>
            {/* Content below header */}
          <Text style={{ color: text, fontWeight: '700', fontSize: 16, marginBottom: 12 }}>{editingId ? 'Edit Collection' : 'New Collection'}</Text>

          {/* Name Input - Premium Card Style */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>Name</Text>
            <View style={{ borderWidth: 1, borderColor: isDark ? '#1a2440' : '#e5eaf2', borderRadius: 14, overflow: 'hidden', backgroundColor: isDark ? '#0f172a' : '#fff' }}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Reading list"
                placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
                style={{ padding: 12, color: text }}
              />
            </View>
          </View>

          {/* Image Picker - Premium Card Style */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>Cover Image (optional)</Text>
            <View style={{ borderWidth: 1, borderColor: isDark ? '#1a2440' : '#e5eaf2', borderRadius: 14, padding: 12, backgroundColor: isDark ? '#0f172a' : '#fff' }}>
              {image ? (
                <Image source={{ uri: image }} style={{ width: '100%', height: 140, borderRadius: 10, marginBottom: 8 }} />
              ) : null}
              <Pressable onPress={pickImage} style={{ paddingVertical: 12, borderRadius: 10, alignItems: 'center', backgroundColor: isDark ? '#1f2937' : '#f1f5f9' }}>
                <Text style={{ color: isDark ? '#93c5fd' : '#64748b', fontWeight: '600' }}>{image ? 'Change Image' : 'Pick Image'}</Text>
              </Pressable>
            </View>
          </View>

          {/* Color Picker */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>Accent Color (optional)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 as any }}>
              {COLOR_CHOICES.map((c) => {
                const selected = color === c;
                return (
                  <Pressable key={c} onPress={() => setColor(selected ? null : c)} style={{ padding: 4, borderRadius: 9999, borderWidth: selected ? 2 : 1, borderColor: selected ? (isDark ? '#e5e7eb' : '#0f172a') : (isDark ? '#1a2440' : '#e5eaf2') }}>
                    <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c }} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Actions */}
          <View style={{ flexDirection: 'row' }}>
            <Pressable onPress={onClose} style={{ flex: 1, paddingVertical: 16, borderRadius: 14, backgroundColor: isDark ? '#0f172a' : '#e2e8f0', marginRight: 8, alignItems: 'center' }}>
              <Text style={{ color: text, fontWeight: '700' }}>Cancel</Text>
            </Pressable>
            <Pressable onPress={save} disabled={!name.trim()} style={{ flex: 1, paddingVertical: 16, borderRadius: 14, backgroundColor: !name.trim() ? (isDark ? '#1f2937' : '#cbd5e1') : (isDark ? '#1d4ed8' : '#1e40af'), alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{editingId ? 'Save' : 'Create'}</Text>
            </Pressable>
          </View>
          {editingId && (
            <Pressable onPress={handleDelete} style={{ marginTop: 12, paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: isDark ? '#7f1d1d' : '#fecaca', backgroundColor: isDark ? '#7f1d1d22' : '#fee2e2' }}>
              <Text style={{ color: isDark ? '#fecaca' : '#b91c1c', fontWeight: '700' }}>Delete Collection</Text>
            </Pressable>
          )}
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}


