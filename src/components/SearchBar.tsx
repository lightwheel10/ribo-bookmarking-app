import { View, TextInput, useColorScheme, Pressable } from 'react-native';
import { FunnelIcon, Squares2X2Icon, ViewColumnsIcon } from 'react-native-heroicons/outline';
import * as Haptics from 'expo-haptics';
import { LayoutMode, useSettingsStore } from '~/src/store/settings';

type Props = {
    query: string;
    onChangeQuery: (q: string) => void;
    onPressFilter?: () => void; // optional compact filter trigger
    showLayoutToggle?: boolean; // optional layout toggle button
    placeholder?: string; // optional input placeholder
};

export function SearchBar({ query, onChangeQuery, onPressFilter, showLayoutToggle, placeholder }: Props) {
	const colorScheme = useColorScheme();
	const isDark = colorScheme === 'dark';
    const layoutMode = useSettingsStore((s) => s.layoutMode);
    const setLayoutMode = useSettingsStore((s) => s.setLayoutMode);

    const cycleLayout = () => {
        Haptics.selectionAsync();
        const order: LayoutMode[] = ['list', 'grid', 'masonry'];
        const next = order[(order.indexOf(layoutMode) + 1) % order.length];
        setLayoutMode(next);
    };
	return (
        <View style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
                <TextInput
                    value={query}
                    onChangeText={onChangeQuery}
                    placeholder={placeholder || "Search bookmarks by title, url, or tag"}
                    placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
                    style={{
                        borderWidth: 1,
                        borderColor: isDark ? '#1f2937' : '#cbd5e1',
                        borderRadius: 10,
                        padding: 12,
                        color: isDark ? '#e5e7eb' : '#0f172a',
                        backgroundColor: isDark ? '#0f172a' : '#fff',
                    }}
                />
            </View>
            {showLayoutToggle && (
                <Pressable
                    onPress={cycleLayout}
                    style={{ marginLeft: 8, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: isDark ? '#1f2937' : '#cbd5e1', backgroundColor: isDark ? '#0f172a' : '#fff' }}
                >
                    {layoutMode === 'list' ? (
                        <Squares2X2Icon size={20} color={isDark ? '#e5e7eb' : '#0f172a'} />
                    ) : layoutMode === 'grid' ? (
                        <ViewColumnsIcon size={20} color={isDark ? '#e5e7eb' : '#0f172a'} />
                    ) : (
                        <Squares2X2Icon size={20} color={isDark ? '#e5e7eb' : '#0f172a'} />
                    )}
                </Pressable>
            )}
            {onPressFilter && (
                <Pressable
                    onPress={() => { Haptics.selectionAsync(); onPressFilter(); }}
                    style={{ marginLeft: 8, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: isDark ? '#1f2937' : '#cbd5e1', backgroundColor: isDark ? '#0f172a' : '#fff' }}
                >
                    <FunnelIcon size={20} color={isDark ? '#e5e7eb' : '#0f172a'} />
                </Pressable>
            )}
		</View>
	);
}

