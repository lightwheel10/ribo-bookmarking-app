import { useMemo, useState, useEffect, useCallback } from 'react';
import { View, Text, Image, Pressable, RefreshControl } from 'react-native';
import { SearchBar } from '~/src/components/SearchBar';
import { BookmarkCard } from '~/src/components/BookmarkCard';
import { SkeletonBookmarkCard } from '~/src/components/SkeletonBookmarkCard';
import { useBookmarksStore } from '~/src/store/bookmarks';
import { useThemeColor } from '~/src/utils/theme';
import { FlashList } from '@shopify/flash-list';
import { LinearGradient } from 'expo-linear-gradient';
import { tryFetchPreviewImage } from '~/src/utils/io';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useToast } from '~/src/store/toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '~/src/store/settings';
import { FilterModal } from '~/src/components/FilterModal';
import { CollectionModal } from '~/src/components/CollectionModal';
import { useCollectionsStore } from '~/src/store/collections';

export default function BookmarksScreen() {
	const { isDark, bg, text } = useThemeColor();
	const insets = useSafeAreaInsets();

	const bookmarks = useBookmarksStore((s) => s.bookmarks);
	const remove = useBookmarksStore((s) => s.removeBookmark);
	const add = useBookmarksStore((s) => s.addBookmark);
	const { show } = useToast();
    const edit = useBookmarksStore((s) => s.editBookmark);
    const [query, setQuery] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [filterVisible, setFilterVisible] = useState(false);
    const [collectionModalVisible, setCollectionModalVisible] = useState(false);

	// Sort & filter settings (persisted)
	const sortBy = useSettingsStore((s) => s.sortBy);
	const sortDirection = useSettingsStore((s) => s.sortDirection);
	const favoritesOnly = useSettingsStore((s) => s.favoritesOnly);
	const hasImageOnly = useSettingsStore((s) => s.hasImageOnly);
	const activeTags = useSettingsStore((s) => s.activeTags);
    const activeCollectionId = useSettingsStore((s) => s.activeCollectionId);
    const setActiveCollectionId = useSettingsStore((s) => s.setActiveCollectionId);
    const collections = useCollectionsStore((s) => s.collections);
    const setSort = useSettingsStore((s) => s.setSort);
    const hasHydrated = useBookmarksStore((s) => s.hasHydrated);

    const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		let list = bookmarks.filter((b) => {
			const inQuery = !q
				? true
				: ((b.title || '').toLowerCase().includes(q) ||
					b.url.toLowerCase().includes(q) ||
					b.tags.join(' ').toLowerCase().includes(q));
			if (!inQuery) return false;
			if (favoritesOnly && !b.isFavorite) return false;
			if (hasImageOnly && !b.image) return false;
			if (activeTags.length > 0) {
				// require all active tags to be present
				for (const t of activeTags) if (!b.tags.includes(t)) return false;
			}
            if (activeCollectionId && b.collectionId !== activeCollectionId) return false;
            return true;
		});

		// Sorting
		list = list.sort((a, b) => {
			let cmp = 0;
			if (sortBy === 'date') {
				cmp = a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
			} else {
				const at = (a.title || a.url).toLowerCase();
				const bt = (b.title || b.url).toLowerCase();
				cmp = at < bt ? -1 : at > bt ? 1 : 0;
			}
			return sortDirection === 'asc' ? cmp : -cmp;
		});

        return list;
    }, [bookmarks, query, favoritesOnly, hasImageOnly, activeTags, activeCollectionId, sortBy, sortDirection]);

    const sortSummary = useMemo(() => `${sortBy === 'date' ? 'Date' : 'A–Z'} ${sortDirection === 'asc' ? '↑' : '↓'}`, [sortBy, sortDirection]);
    const filterSummary = useMemo(() => {
        const parts: string[] = [];
        if (favoritesOnly) parts.push('Favorites');
        if (hasImageOnly) parts.push('Has image');
        if (activeTags.length) parts.push(`Tags:${activeTags.length}`);
        return parts.join(' • ');
    }, [favoritesOnly, hasImageOnly, activeTags.length]);

    // Backfill preview images for existing bookmarks without image
    useEffect(() => {
        let cancelled = false;
        (async () => {
            for (const b of bookmarks) {
                if (!b.image) {
                    const img = await tryFetchPreviewImage(b.url);
                    if (img && !cancelled) {
                        edit(b.id, { image: img });
                    }
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [bookmarks.length]);

    const onRefresh = useCallback(async () => {
        if (refreshing || filtered.length === 0) return;
        setRefreshing(true);
        try {
            for (const b of bookmarks) {
                if (!b.image) {
                    const img = await tryFetchPreviewImage(b.url);
                    if (img) {
                        edit(b.id, { image: img });
                    }
                }
            }
            // small delay for UX
            await new Promise((r) => setTimeout(r, 400));
        } finally {
            setRefreshing(false);
        }
    }, [bookmarks.length, refreshing, filtered.length]);

	return (
		<View style={{ flex: 1, padding: 0, backgroundColor: bg }}>
			<LinearGradient
				colors={isDark ? ['#0b1220', 'transparent'] : ['#eaf2ff', 'transparent']}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 8 }}
			>
			{/* Header with Logo */}
			<View style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
				{/* Logo */}
				<View style={{
					width: 48,
					height: 48,
					marginRight: 12,
					shadowColor: isDark ? '#000' : '#ff6b35',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: 0.3,
					shadowRadius: 6,
					elevation: 4,
				}}>
					<Image 
						source={require('~/assets/logo.png')}
						style={{ width: '100%', height: '100%' }}
						resizeMode="contain"
					/>
				</View>
				{/* Title */}
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 28, fontWeight: '700', color: text }}>
						Ribo
					</Text>
					<Text style={{ fontSize: 14, color: isDark ? '#94a3b8' : '#64748b' }}>
						Your saved links
					</Text>
				</View>
			</View>
			{/* Search with filter icon (space efficient) */}
            <SearchBar query={query} onChangeQuery={setQuery} onPressFilter={() => setFilterVisible(true)} />
			</LinearGradient>

            {/* Modal */}
            <FilterModal visible={filterVisible} onClose={() => setFilterVisible(false)} />
            <CollectionModal visible={collectionModalVisible} onClose={() => setCollectionModalVisible(false)} />

        {/* Collections moved into Filter modal; no chip bar here */}

        {hasHydrated ? (
            <FlashList
                data={filtered}
                renderItem={({ item, index }) => (
                    <Animated.View entering={FadeInDown.duration(200).delay(index * 30)} exiting={FadeOutUp.duration(160)}>
                        <BookmarkCard
                            bookmark={item}
                            onDelete={() => {
                                const deleted = item;
                                remove(item.id);
                                show({
                                    message: 'Bookmark deleted',
                                    type: 'info',
                                    action: {
                                        label: 'Undo',
                                        onPress: () => {
                                            add({ url: deleted.url, title: deleted.title, image: deleted.image, tags: deleted.tags });
                                        },
                                    },
                                });
                            }}
                        />
                    </Animated.View>
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
                refreshControl={filtered.length > 0 ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={isDark ? '#e5e7eb' : '#0f172a'}
                    />
                ) : undefined}
                ListEmptyComponent={(
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingTop: 64 }}>
                        <View style={{ width: 120, height: 120, marginBottom: 24, opacity: 0.5 }}>
                            <Image source={require('~/assets/logo.png')} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                        </View>
                        <Text style={{ color: isDark ? '#9ca3af' : '#475569', fontSize: 18, fontWeight: '600', textAlign: 'center', marginBottom: 8 }}>
                            No bookmarks yet
                        </Text>
                        <Text style={{ color: isDark ? '#6b7280' : '#64748b', fontSize: 14, textAlign: 'center' }}>
                            Pull to refresh or tap + to create your first one
                        </Text>
                    </View>
                )}
            />
        ) : (
            <View style={{ padding: 16, paddingBottom: 24 }}>
                {Array.from({ length: 6 }, (_, i) => (
                    <Animated.View key={i} entering={FadeInDown.duration(200).delay(i * 30)}>
                        <SkeletonBookmarkCard />
                    </Animated.View>
                ))}
            </View>
        )}
		</View>
	);
}

