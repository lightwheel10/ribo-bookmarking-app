import { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';
import { useToastStore, ToastItem } from '~/src/store/toast';
import { useThemeColor } from '~/src/utils/theme';

function ToastBubble({ toast }: { toast: ToastItem }) {
	const { isDark } = useThemeColor();
	const hide = useToastStore((s) => s.hide);

	useEffect(() => {
		const duration = toast.durationMs ?? (toast.type === 'error' ? 3000 : 2000);
		const id = setTimeout(() => hide(toast.id), duration);
		return () => clearTimeout(id);
	}, [toast.id, toast.durationMs, toast.type, hide]);

	const bg = toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? (isDark ? '#065f46' : '#059669') : (isDark ? '#1f2937' : '#111827');
	const fg = toast.type ? '#fff' : '#fff';

	return (
		<Animated.View
			entering={FadeInUp.duration(180)}
			exiting={FadeOutDown.duration(160)}
			style={{
				marginTop: 8,
				paddingHorizontal: 14,
				paddingVertical: 10,
				borderRadius: 10,
				backgroundColor: bg,
				shadowColor: '#000',
				shadowOpacity: 0.2,
				shadowRadius: 8,
				elevation: 3,
				flexDirection: 'row',
				alignItems: 'center',
			}}
		>
			<Text style={{ color: fg, fontWeight: '600', flexShrink: 1 }}>{toast.message}</Text>
			{toast.action ? (
				<Pressable
					onPress={() => {
						toast.action?.onPress?.();
						hide(toast.id);
					}}
					style={{ marginLeft: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.18)' }}
				>
					<Text style={{ color: '#fff', fontWeight: '700' }}>{toast.action.label}</Text>
				</Pressable>
			) : null}
		</Animated.View>
	);
}

export function ToastHost() {
	const toasts = useToastStore((s) => s.toasts);

	return (
		<View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' }}>
			{[...toasts].reverse().map((t) => (
				<ToastBubble key={t.id} toast={t} />
			))}
		</View>
	);
}


