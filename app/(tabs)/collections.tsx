import { View, Text, Image, Pressable, ScrollView, Alert } from 'react-native';
import { useCollectionsStore } from '~/src/store/collections';
import { useBookmarksStore } from '~/src/store/bookmarks';
import { useSettingsStore } from '~/src/store/settings';
import { useThemeColor } from '~/src/utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlusIcon, PencilSquareIcon } from 'react-native-heroicons/outline';
import { CollectionModal } from '~/src/components/CollectionModal';
import { CollectionFilterModal, CollectionFilters } from '~/src/components/CollectionFilterModal';
import { SearchBar } from '~/src/components/SearchBar';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { pickAccentFromName, withAlpha } from '~/src/utils/colors';
import { router } from 'expo-router';
import { Skeleton } from '~/src/components/Skeleton';

export default function CollectionsScreen() {
  const { isDark, bg, text } = useThemeColor();
  const insets = useSafeAreaInsets();
  const collections = useCollectionsStore((s) => s.collections);
  const hasHydratedCollections = useCollectionsStore((s) => (s as any).hasHydrated);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const setActiveCollectionId = useSettingsStore((s) => s.setActiveCollectionId);
  const removeCollection = useCollectionsStore((s) => s.removeCollection);
  const detach = useBookmarksStore((s) => (s as any).detachCollection);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Collection-specific filters (independent of bookmarks filter)
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<CollectionFilters>({ sortBy: 'name', hasCoverOnly: false, hasColorOnly: false, minCount: 0, tags: [] });

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of bookmarks) {
      if (!b.collectionId) continue;
      map.set(b.collectionId, (map.get(b.collectionId) || 0) + 1);
    }
    return map;
  }, [bookmarks]);
  const countFor = (id: string) => counts.get(id) || 0;

  const filteredSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = collections.filter((c) => (q ? c.name.toLowerCase().includes(q) : true));
    // hasCoverOnly / hasColorOnly
    if (filters.hasCoverOnly) list = list.filter((c) => Boolean(c.image));
    if (filters.hasColorOnly) list = list.filter((c) => Boolean(c.color));
    // minCount
    if (filters.minCount > 0) list = list.filter((c) => countFor(c.id) >= filters.minCount);
    // tags: include collection if ANY bookmark in it has ALL selected tags
    if (filters.tags.length > 0) {
      const byCollection = new Map<string, { tags: Set<string> }>();
      for (const b of bookmarks) {
        if (!b.collectionId) continue;
        const entry = byCollection.get(b.collectionId) || { tags: new Set<string>() };
        for (const t of b.tags) entry.tags.add(t);
        byCollection.set(b.collectionId, entry);
      }
      list = list.filter((c) => {
        const entry = byCollection.get(c.id);
        if (!entry) return false;
        for (const t of filters.tags) if (!entry.tags.has(t)) return false;
        return true;
      });
    }
    // sort
    if (filters.sortBy === 'name') list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
    else if (filters.sortBy === 'recent') list = list.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    else if (filters.sortBy === 'size') list = list.slice().sort((a, b) => (countFor(a.id) < countFor(b.id) ? 1 : -1));
    return list;
  }, [collections, bookmarks, query, filters, counts]);

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <LinearGradient
        colors={isDark ? ['#0b1220', 'transparent'] : ['#eaf2ff', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 12 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 28, fontWeight: '700', color: text }}>Collections</Text>
          <Pressable onPress={() => setModalVisible(true)} style={{ padding: 10, borderRadius: 10, backgroundColor: isDark ? '#1f2937' : '#1d4ed8' }}>
            <PlusIcon size={18} color={isDark ? '#93c5fd' : '#fff'} />
          </Pressable>
        </View>
        {/* Controls: real search + filter icon consistent with main page */}
        <View style={{ marginTop: 12 }}>
          <SearchBar
            query={query}
            onChangeQuery={setQuery}
            onPressFilter={() => setFilterVisible(true)}
            placeholder="Search collections"
          />
        </View>
      </LinearGradient>
      <CollectionFilterModal visible={filterVisible} value={filters} onApply={(f) => { setFilters(f); setFilterVisible(false); }} onClose={() => setFilterVisible(false)} />

      <ScrollView contentContainerStyle={{ padding: 16, flexGrow: 1 }}>
        {!hasHydratedCollections ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <View key={i} style={{ width: '50%', padding: 8 }}>
                <View style={{ borderRadius: 14, borderWidth: 1, borderColor: isDark ? '#1a2440' : '#e5eaf2', overflow: 'hidden' }}>
                  <View style={{ height: 6, backgroundColor: isDark ? '#1f2937' : '#e5e7eb' }} />
                  <Skeleton height={120} width={'100%'} />
                  <View style={{ padding: 12 }}>
                    <Skeleton height={14} width={'60%'} style={{ marginBottom: 8 }} />
                    <Skeleton height={12} width={'40%'} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : collections.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 140, height: 140, marginBottom: 16, opacity: 0.9 }}>
              <Image source={require('~/assets/logo.png')} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
            </View>
            <Text style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: 8 }}>No collections yet</Text>
            <Text style={{ color: isDark ? '#6b7280' : '#475569', fontSize: 12, marginBottom: 12 }}>Tap + to create your first collection</Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>
            {filteredSorted.map((c) => {
              const accent = c.color || pickAccentFromName(c.name);
              const initial = (c.name || '').trim().charAt(0).toUpperCase() || '•';
              return (
              <Pressable key={c.id} onPress={() => { setActiveCollectionId(c.id); Haptics.selectionAsync(); router.navigate('/(tabs)/index' as any); }} style={{ width: '50%', padding: 8 }}>
                <LinearGradient
                  colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 14, borderWidth: 1, borderColor: isDark ? '#1a2440' : '#e5eaf2', overflow: 'hidden' }}
                >
                  {/* Accent color strip */}
                  <View style={{ height: 6, backgroundColor: accent }} />
                  {c.image ? (
                    <Image source={{ uri: c.image }} style={{ width: '100%', height: 120 }} />
                  ) : (
                    <View style={{ width: '100%', height: 120, backgroundColor: withAlpha(accent, 0.12), alignItems: 'center', justifyContent: 'center' }}>
                      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: withAlpha(accent, 0.18), alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: accent, fontSize: 24, fontWeight: '700' as any }}>{initial}</Text>
                      </View>
                    </View>
                  )}
                  {/* Edit icon overlay */}
                  <Pressable onPress={() => { setEditingId(c.id); setModalVisible(true); }} style={{ position: 'absolute', top: 8, right: 8, backgroundColor: isDark ? 'rgba(15,23,42,0.8)' : 'rgba(255,255,255,0.9)', padding: 6, borderRadius: 8, borderWidth: 1, borderColor: isDark ? '#1f2937' : '#e5e7eb' }}>
                    <PencilSquareIcon size={16} color={isDark ? '#93c5fd' : '#0f172a'} />
                  </Pressable>
                  <View style={{ padding: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: accent, marginRight: 6 }} />
                      <Text style={{ fontWeight: '700', color: text }} numberOfLines={1}>{c.name}</Text>
                    </View>
                    <Text style={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}>{countFor(c.id)} bookmarks</Text>
                  </View>
                </LinearGradient>
              </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <CollectionModal visible={modalVisible} onClose={() => { setModalVisible(false); setEditingId(null); }} editingId={editingId} />
    </View>
  );
}


