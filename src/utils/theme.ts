import { useColorScheme } from 'react-native';
import { useSettingsStore } from '~/src/store/settings';

export function useThemeColor() {
	const system = useColorScheme();
	const mode = useSettingsStore((s) => s.themeMode);
	const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
	return {
		isDark,
		bg: isDark ? '#0a0f1e' : '#f8fafc',
		card: isDark ? '#0d1428' : '#ffffff',
		text: isDark ? '#e5e7eb' : '#0f172a',
		subtle: isDark ? '#9aa3b2' : '#5b6677',
		primary: isDark ? '#8ab4ff' : '#1d4ed8',
		muted: isDark ? '#172036' : '#e9eef5',
		border: isDark ? '#1a2440' : '#d8e1ec',
	};
}

