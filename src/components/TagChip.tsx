import { Text, View, useColorScheme, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '~/src/store/settings';

type Props = { label: string; onPress?: (label: string) => void };

export function TagChip({ label, onPress }: Props) {
	const colorScheme = useColorScheme();
	const isDark = colorScheme === 'dark';
    const activeTags = useSettingsStore((s) => s.activeTags);
    const setActiveTags = useSettingsStore((s) => s.setActiveTags);

    const isActive = activeTags.includes(label);

    return (
		<Pressable
            onPress={() => {
                Haptics.selectionAsync();
                if (onPress) {
                    onPress(label);
                    return;
                }
                const next = isActive
                    ? activeTags.filter((t) => t !== label)
                    : [...activeTags, label];
                setActiveTags(next);
            }}
            style={{ backgroundColor: isActive ? (isDark ? '#1e40af' : '#bfdbfe') : (isDark ? '#111827' : '#e5e7eb'), paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999, marginRight: 6 }}
        >
			<Text style={{ color: isDark ? '#e5e7eb' : '#111827', fontSize: 12 }}>#{label}</Text>
		</Pressable>
	);
}

