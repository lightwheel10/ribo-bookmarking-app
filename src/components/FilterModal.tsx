import { useMemo, useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView } from 'react-native';
import { useThemeColor } from '~/src/utils/theme';
import { useBookmarksStore } from '~/src/store/bookmarks';
import { SortBy, SortDirection, useSettingsStore } from '~/src/store/settings';
import { useCollectionsStore } from '~/src/store/collections';
import * as Haptics from 'expo-haptics';

type Props = {
    visible: boolean;
    onClose: () => void;
};

export function FilterModal({ visible, onClose }: Props) {
    const { isDark, bg, text } = useThemeColor();
    const bookmarks = useBookmarksStore((s) => s.bookmarks);
    const tagCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        for (const b of bookmarks) for (const t of b.tags) counts[t] = (counts[t] || 0) + 1;
        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    }, [bookmarks.length]);

    const sortBy = useSettingsStore((s) => s.sortBy);
    const sortDirection = useSettingsStore((s) => s.sortDirection);
    const favoritesOnly = useSettingsStore((s) => s.favoritesOnly);
    const hasImageOnly = useSettingsStore((s) => s.hasImageOnly);
    const activeTags = useSettingsStore((s) => s.activeTags);
    const activeCollectionId = useSettingsStore((s) => s.activeCollectionId);

    const setSort = useSettingsStore((s) => s.setSort);
    const toggleFavoritesOnly = useSettingsStore((s) => s.toggleFavoritesOnly);
    const toggleHasImageOnly = useSettingsStore((s) => s.toggleHasImageOnly);
    const setActiveTags = useSettingsStore((s) => s.setActiveTags);
    const clearFilters = useSettingsStore((s) => s.clearFilters);
    const setActiveCollectionId = useSettingsStore((s) => s.setActiveCollectionId);
    const collections = useCollectionsStore((s) => s.collections);

    const toggleTag = (t: string) => {
        Haptics.selectionAsync();
        const next = activeTags.includes(t) ? activeTags.filter((x) => x !== t) : [...activeTags, t];
        setActiveTags(next);
    };

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
                <View style={{ backgroundColor: bg, padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
                    <View style={{ alignItems: 'center', marginBottom: 12 }}>
                        <View style={{ width: 40, height: 4, borderRadius: 9999, backgroundColor: isDark ? '#334155' : '#cbd5e1' }} />
                    </View>

                    {/* Sorting */}
                    <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Sort</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Chip label="Date" active={sortBy === 'date'} onPress={() => setSort('date', sortDirection)} isDark={isDark} />
                        <Chip label="A–Z" active={sortBy === 'title'} onPress={() => setSort('title', sortDirection)} isDark={isDark} />
                        <Chip label={sortDirection === 'asc' ? '↑ Asc' : '↓ Desc'} active={false} onPress={() => setSort(sortBy, sortDirection === 'asc' ? 'desc' : 'asc')} isDark={isDark} />
                    </View>

                    {/* Filters */}
                    <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Filters</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Chip label="Favorites" active={favoritesOnly} onPress={toggleFavoritesOnly} isDark={isDark} />
                        <Chip label="Has image" active={hasImageOnly} onPress={toggleHasImageOnly} isDark={isDark} />
                        {activeTags.length > 0 && (
                            <Chip label="Clear tags" active={false} onPress={() => { Haptics.selectionAsync(); setActiveTags([]); }} isDark={isDark} />
                        )}
                    </View>

                    {/* Collections */}
                    {collections.length > 0 && (
                        <>
                            <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Collections</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Chip label="All" active={!activeCollectionId} onPress={() => setActiveCollectionId(null)} isDark={isDark} />
                                    {collections.map((c) => (
                                        <Chip key={c.id} label={c.name} active={activeCollectionId === c.id} onPress={() => setActiveCollectionId(activeCollectionId === c.id ? null : c.id)} isDark={isDark} />
                                    ))}
                                </View>
                            </ScrollView>
                        </>
                    )}

                    {/* Tags */}
                    {tagCounts.length > 0 && (
                        <>
                            <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Tags</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {tagCounts.slice(0, 50).map(([t]) => (
                                        <Chip key={t} label={`#${t}`} active={activeTags.includes(t)} onPress={() => toggleTag(t)} isDark={isDark} />
                                    ))}
                                </View>
                            </ScrollView>
                        </>
                    )}

                    <View style={{ flexDirection: 'row', marginTop: 16 }}>
                        <Pressable onPress={() => { Haptics.selectionAsync(); clearFilters(); }} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#0f172a' : '#e2e8f0', marginRight: 8, alignItems: 'center' }}>
                            <Text style={{ color: text, fontWeight: '700' }}>Reset</Text>
                        </Pressable>
                        <Pressable onPress={() => { Haptics.selectionAsync(); onClose(); }} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#1e40af' : '#2563eb', alignItems: 'center' }}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>Done</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

function Chip({ label, active, onPress, isDark }: { label: string; active: boolean; onPress: () => void; isDark: boolean }) {
    return (
        <Pressable onPress={() => { Haptics.selectionAsync(); onPress(); }} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999, backgroundColor: active ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 8 }}>
            <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12, fontWeight: '600' }}>{label}</Text>
        </Pressable>
    );
}


