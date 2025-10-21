import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useBookmarksStore, parseTags } from '~/src/store/bookmarks';
import { useToast } from '~/src/store/toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColor } from '~/src/utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { LinkIcon, DocumentTextIcon, TagIcon, FolderPlusIcon } from 'react-native-heroicons/outline';
import { useCollectionsStore } from '~/src/store/collections';
import { useSettingsStore } from '~/src/store/settings';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withSpring } from 'react-native-reanimated';

export default function EditBookmarkScreen() {
	const { isDark, bg, text } = useThemeColor();
	const insets = useSafeAreaInsets();
	const params = useLocalSearchParams<{ id?: string }>();
	const bookmarks = useBookmarksStore((s) => s.bookmarks);
	const edit = useBookmarksStore((s) => s.editBookmark);
	const [url, setUrl] = useState('');
	const [title, setTitle] = useState('');
	const [tags, setTags] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [collectionId, setCollectionId] = useState<string | null>(null);
    const { show } = useToast();
    const collections = useCollectionsStore((s) => s.collections);
    const setActiveCollectionId = useSettingsStore((s) => s.setActiveCollectionId);
	const buttonScale = useSharedValue(1);
	const buttonStyle = useAnimatedStyle(() => ({ transform: [{ scale: buttonScale.value }] }));

	const target = useMemo(() => bookmarks.find((b) => b.id === params.id), [bookmarks, params.id]);

	useMemo(() => {
		if (target) {
			setUrl(target.url);
			setTitle(target.title || '');
            setTags(target.tags.join(', '));
            setCollectionId(target.collectionId || null);
        }
	}, [target]);

	const handleSave = async () => {
		if (!target || isSaving) return;
		
		setIsSaving(true);
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
		buttonScale.value = withSequence(
			withSpring(0.96),
			withSpring(1)
		);

		// Small delay for UX
		await new Promise(resolve => setTimeout(resolve, 300));

        edit(target.id, { url, title: title || null, tags: parseTags(tags), collectionId });
		Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
		show({ message: 'Bookmark updated', type: 'success' });
		
		await new Promise(resolve => setTimeout(resolve, 200));
		router.back();
	};

	return (
		<ScrollView 
			contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }} 
			style={{ flex: 1, backgroundColor: bg }}
			showsVerticalScrollIndicator={false}
		>
			{/* URL Input - Premium Card Style */}
			<View style={{ marginBottom: 20 }}>
				<Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>URL</Text>
				<LinearGradient
					colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 1 }}
					style={{
						borderRadius: 14,
						borderWidth: 1,
						borderColor: isDark ? '#1a2440' : '#e5eaf2',
						overflow: 'hidden',
						shadowColor: isDark ? '#000' : '#1d4ed8',
						shadowOffset: { width: 0, height: 4 },
						shadowOpacity: isDark ? 0.3 : 0.1,
						shadowRadius: 8,
						elevation: 3,
					}}
				>
					<View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4 }}>
						<LinkIcon 
							size={20} 
							color={isDark ? '#64748b' : '#93c5fd'} 
							style={{ marginRight: 10 }} 
						/>
						<TextInput
							value={url}
							onChangeText={setUrl}
							placeholder="example.com"
							placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
							editable={!isSaving}
							keyboardType="url"
							autoCapitalize="none"
							autoCorrect={false}
							style={{
								flex: 1,
								paddingVertical: 14,
								fontSize: 16,
								color: text,
							}}
						/>
					</View>
				</LinearGradient>
			</View>

			{/* Title Input - Premium Card Style */}
			<View style={{ marginBottom: 20 }}>
				<Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>
					Title <Text style={{ color: isDark ? '#64748b' : '#94a3b8', fontWeight: '400' }}>(optional)</Text>
				</Text>
				<LinearGradient
					colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 1 }}
					style={{
						borderRadius: 14,
						borderWidth: 1,
						borderColor: isDark ? '#1a2440' : '#e5eaf2',
						overflow: 'hidden',
						shadowColor: isDark ? '#000' : '#1d4ed8',
						shadowOffset: { width: 0, height: 4 },
						shadowOpacity: isDark ? 0.3 : 0.1,
						shadowRadius: 8,
						elevation: 3,
					}}
				>
					<View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4 }}>
						<DocumentTextIcon 
							size={20} 
							color={isDark ? '#64748b' : '#93c5fd'} 
							style={{ marginRight: 10 }} 
						/>
						<TextInput
							value={title}
							onChangeText={setTitle}
							placeholder="Bookmark title"
							placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
							editable={!isSaving}
							style={{
								flex: 1,
								paddingVertical: 14,
								fontSize: 16,
								color: text,
							}}
						/>
					</View>
				</LinearGradient>
			</View>

            {/* Collection Picker */}
            <View style={{ marginBottom: 20 }}>
                <Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>Collection</Text>
                <LinearGradient
                    colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: isDark ? '#1a2440' : '#e5eaf2',
                        overflow: 'hidden',
                        shadowColor: isDark ? '#000' : '#1d4ed8',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: isDark ? 0.3 : 0.1,
                        shadowRadius: 8,
                        elevation: 3,
                    }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 }}>
                        <FolderPlusIcon size={20} color={isDark ? '#64748b' : '#93c5fd'} style={{ marginRight: 10 }} />
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Pressable onPress={() => setCollectionId(null)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, backgroundColor: !collectionId ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 6 }}>
                                    <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12 }}>None</Text>
                                </Pressable>
                                {collections.map((c) => (
                                    <Pressable key={c.id} onPress={() => setCollectionId(c.id)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, backgroundColor: collectionId === c.id ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 6 }}>
                                        <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12 }}>{c.name}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                </LinearGradient>
            </View>

            {/* Tags Input - Premium Card Style */}
			<View style={{ marginBottom: 28 }}>
				<Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>Tags</Text>
				<LinearGradient
					colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 1 }}
					style={{
						borderRadius: 14,
						borderWidth: 1,
						borderColor: isDark ? '#1a2440' : '#e5eaf2',
						overflow: 'hidden',
						shadowColor: isDark ? '#000' : '#1d4ed8',
						shadowOffset: { width: 0, height: 4 },
						shadowOpacity: isDark ? 0.3 : 0.1,
						shadowRadius: 8,
						elevation: 3,
					}}
				>
					<View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4 }}>
						<TagIcon 
							size={20} 
							color={isDark ? '#64748b' : '#93c5fd'} 
							style={{ marginRight: 10 }} 
						/>
						<TextInput
							value={tags}
							onChangeText={setTags}
							placeholder="reading, dev, ai"
							placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
							editable={!isSaving}
							autoCapitalize="none"
							style={{
								flex: 1,
								paddingVertical: 14,
								fontSize: 16,
								color: text,
							}}
						/>
					</View>
				</LinearGradient>
			</View>

			{/* Premium Save Button with Loading State */}
			<Animated.View style={buttonStyle}>
				<Pressable
					onPress={handleSave}
					disabled={isSaving}
				>
					<LinearGradient
						colors={isSaving 
							? (isDark ? ['#374151', '#1f2937'] : ['#93c5fd', '#60a5fa'])
							: (isDark ? ['#1f2937', '#111827'] : ['#1d4ed8', '#1e40af'])
						}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							paddingVertical: 16,
							borderRadius: 14,
							alignItems: 'center',
							shadowColor: isDark ? '#000' : '#1d4ed8',
							shadowOffset: { width: 0, height: 6 },
							shadowOpacity: isSaving ? 0.15 : 0.3,
							shadowRadius: 12,
							elevation: isSaving ? 2 : 4,
						}}
					>
						{isSaving ? (
							<View style={{ flexDirection: 'row', alignItems: 'center' }}>
								<ActivityIndicator color="#fff" size="small" />
								<Text style={{ color: '#fff', fontWeight: '700', marginLeft: 10, fontSize: 16 }}>
									Saving...
								</Text>
							</View>
						) : (
							<Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Update Bookmark</Text>
						)}
					</LinearGradient>
				</Pressable>
			</Animated.View>
		</ScrollView>
	);
}

