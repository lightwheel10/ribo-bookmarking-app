import { useMemo, useState, useEffect } from 'react';
import { Modal, View, Text, Pressable, ScrollView } from 'react-native';
import { useThemeColor } from '~/src/utils/theme';
import { useBookmarksStore } from '~/src/store/bookmarks';

export type CollectionFilters = {
  sortBy: 'name' | 'recent' | 'size';
  hasCoverOnly: boolean;
  hasColorOnly: boolean;
  minCount: number; // 0,1,5,10
  tags: string[];
};

type Props = {
  visible: boolean;
  value: CollectionFilters;
  onApply: (next: CollectionFilters) => void;
  onClose: () => void;
};

export function CollectionFilterModal({ visible, value, onApply, onClose }: Props) {
  const { isDark, bg, text } = useThemeColor();
  const bookmarks = useBookmarksStore((s) => s.bookmarks);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookmarks) for (const t of b.tags) counts[t] = (counts[t] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [bookmarks.length]);

  const [sortBy, setSortBy] = useState(value.sortBy);
  const [hasCoverOnly, setHasCoverOnly] = useState(value.hasCoverOnly);
  const [hasColorOnly, setHasColorOnly] = useState(value.hasColorOnly);
  const [minCount, setMinCount] = useState<number>(value.minCount);
  const [tags, setTags] = useState<string[]>(value.tags);

  useEffect(() => {
    if (visible) {
      setSortBy(value.sortBy);
      setHasCoverOnly(value.hasCoverOnly);
      setHasColorOnly(value.hasColorOnly);
      setMinCount(value.minCount);
      setTags(value.tags);
    }
  }, [visible]);

  const toggleTag = (t: string) => {
    const next = tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t];
    setTags(next);
  };

  const reset = () => {
    setSortBy('name');
    setHasCoverOnly(false);
    setHasColorOnly(false);
    setMinCount(0);
    setTags([]);
  };

  const apply = () => onApply({ sortBy, hasCoverOnly, hasColorOnly, minCount, tags });

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: bg, padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 40, height: 4, borderRadius: 9999, backgroundColor: isDark ? '#334155' : '#cbd5e1' }} />
          </View>

          {/* Sort */}
          <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Sort</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Chip label="A–Z" active={sortBy === 'name'} onPress={() => setSortBy('name')} isDark={isDark} />
            <Chip label="Recent" active={sortBy === 'recent'} onPress={() => setSortBy('recent')} isDark={isDark} />
            <Chip label="Most" active={sortBy === 'size'} onPress={() => setSortBy('size')} isDark={isDark} />
          </View>

          {/* Filters */}
          <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Filters</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <ToggleChip label="Has cover" active={hasCoverOnly} onPress={() => setHasCoverOnly(!hasCoverOnly)} isDark={isDark} />
            <ToggleChip label="Has color" active={hasColorOnly} onPress={() => setHasColorOnly(!hasColorOnly)} isDark={isDark} />
          </View>

          {/* Size */}
          <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Minimum size</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            {[0, 1, 5, 10].map((n) => (
              <Chip key={n} label={n === 0 ? 'Any' : `${n}+`} active={minCount === n} onPress={() => setMinCount(n)} isDark={isDark} />
            ))}
          </View>

          {/* Tags */}
          {tagCounts.length > 0 ? (
            <>
              <Text style={{ color: text, fontWeight: '700', marginBottom: 8 }}>Tags in collections</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {tagCounts.slice(0, 50).map(([t]) => (
                    <Chip key={t} label={`#${t}`} active={tags.includes(t)} onPress={() => toggleTag(t)} isDark={isDark} />
                  ))}
                </View>
              </ScrollView>
            </>
          ) : null}

          <View style={{ flexDirection: 'row', marginTop: 16 }}>
            <Pressable onPress={reset} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#0f172a' : '#e2e8f0', marginRight: 8, alignItems: 'center' }}>
              <Text style={{ color: text, fontWeight: '700' }}>Reset</Text>
            </Pressable>
            <Pressable onPress={apply} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: isDark ? '#1e40af' : '#2563eb', alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Apply</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Chip({ label, active, onPress, isDark }: { label: string; active: boolean; onPress: () => void; isDark: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999, backgroundColor: active ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 8 }}>
      <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

function ToggleChip({ label, active, onPress, isDark }: { label: string; active: boolean; onPress: () => void; isDark: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999, backgroundColor: active ? (isDark ? '#14532d' : '#d1fae5') : (isDark ? '#0f172a' : '#eef2f7'), marginRight: 8, borderWidth: 1, borderColor: active ? (isDark ? '#166534' : '#10b981') : 'transparent' }}>
      <Text style={{ color: isDark ? '#e5e7eb' : '#0f172a', fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}


