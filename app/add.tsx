import { router } from 'expo-router';
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useBookmarksStore, parseTags } from '~/src/store/bookmarks';
import { useCollectionsStore } from '~/src/store/collections';
import { useSettingsStore } from '~/src/store/settings';
import { tryFetchTitleFromUrl, tryFetchPreviewImage } from '~/src/utils/io';
import * as Haptics from 'expo-haptics';
import { useToast } from '~/src/store/toast';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming, FadeIn, withSpring } from 'react-native-reanimated';
import { useThemeColor } from '~/src/utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { LinkIcon, DocumentTextIcon, TagIcon, FolderPlusIcon } from 'react-native-heroicons/outline';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AddBookmarkScreen() {
	const { isDark, bg, text } = useThemeColor();
	const insets = useSafeAreaInsets();
	const [url, setUrl] = useState('');
	const [title, setTitle] = useState('');
	const [tags, setTags] = useState('');
    const collections = useCollectionsStore((s) => s.collections);
    const editBookmark = useBookmarksStore((s) => s.editBookmark);
    const activeCollectionId = useSettingsStore((s) => s.activeCollectionId);
    const setActiveCollectionId = useSettingsStore((s) => s.setActiveCollectionId);
	const [isSaving, setIsSaving] = useState(false);
	const add = useBookmarksStore((s) => s.addBookmark);
	const [error, setError] = useState<string | null>(null);
	const { show } = useToast();
	const shakeX = useSharedValue(0);
	const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.value }] }));
	const buttonScale = useSharedValue(1);
	const buttonStyle = useAnimatedStyle(() => ({ transform: [{ scale: buttonScale.value }] }));

	// Auto-add https:// if missing
	const normalizeUrl = (input: string) => {
		const trimmed = input.trim();
		if (!trimmed) return trimmed;
		
		// If already has protocol, return as-is
		if (trimmed.match(/^https?:\/\//i)) {
			return trimmed;
		}
		
		// Add https:// prefix
		return `https://${trimmed}`;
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
				<Animated.View style={shakeStyle}>
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 14,
							borderWidth: 1,
							borderColor: error ? '#ef4444' : (isDark ? '#1a2440' : '#e5eaf2'),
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
								onChangeText={(text) => {
									setUrl(text);
									if (error) setError(null);
								}}
								placeholder="example.com or www.example.com"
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
				</Animated.View>
				{error ? (
					<Animated.Text 
						entering={FadeIn.duration(200)}
						style={{ color: '#ef4444', marginTop: 6, fontSize: 14, marginLeft: 4 }}
					>
						{error}
					</Animated.Text>
				) : null}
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
							placeholder="Auto-detected if blank"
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
                                <Pressable onPress={() => setActiveCollectionId(null)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, backgroundColor: !activeCollectionId ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 6 }}>
                                    <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12 }}>None</Text>
                                </Pressable>
                                {collections.map((c) => (
                                    <Pressable key={c.id} onPress={() => setActiveCollectionId(c.id)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, backgroundColor: activeCollectionId === c.id ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 6 }}>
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
					onPress={() => {
						if (isSaving) return;
						
						const create = async () => {
							setIsSaving(true);
							setError(null);
							Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
							buttonScale.value = withSequence(
								withSpring(0.96),
								withSpring(1)
							);

							// Small delay so user sees the loading state
							await new Promise(resolve => setTimeout(resolve, 300));

							// Normalize URL (add https:// if missing)
							const normalizedUrl = normalizeUrl(url);

							let finalTitle = title.trim();
							if (!finalTitle) {
								const detected = await tryFetchTitleFromUrl(normalizedUrl);
								if (detected) finalTitle = detected;
							}
							const image = await tryFetchPreviewImage(normalizedUrl);
							const created = add({ url: normalizedUrl, title: finalTitle || null, image: image || null, tags: parseTags(tags) });
					// Assign to active collection if set
					if (created && activeCollectionId) {
						// lightweight inline edit to attach collection
                        editBookmark(created.id, { collectionId: activeCollectionId } as any);
					}
							
							if (!created) {
								setError('Please enter a valid URL (e.g., example.com)');
								shakeX.value = withSequence(
									withTiming(-8, { duration: 40 }),
									withTiming(8, { duration: 70 }),
									withTiming(-6, { duration: 60 }),
									withTiming(6, { duration: 50 }),
									withTiming(0, { duration: 40 }),
								);
								Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
								show({ message: 'Invalid URL', type: 'error' });
								setIsSaving(false);
								return;
							}

							Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
							show({ message: 'Bookmark added', type: 'success' });
							
							await new Promise(resolve => setTimeout(resolve, 200));
							router.back();
						};
						create();
					}}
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
							<Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Save Bookmark</Text>
						)}
					</LinearGradient>
				</Pressable>
			</Animated.View>
		</ScrollView>
	);
}

