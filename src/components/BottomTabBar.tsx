import { View, Text, Pressable, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { useThemeColor } from '~/src/utils/theme';
import { router } from 'expo-router';
import { PlusIcon } from 'react-native-heroicons/outline';

export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
	const { isDark } = useThemeColor();
	const [containerWidth, setContainerWidth] = useState(0);
	const left = useSharedValue(8);
	const width = useSharedValue(0);

	const routes = state.routes;
	const addIndex = routes.findIndex((r) => r.name === 'add-tab');
	const visibleRoutes = routes.filter((r) => r.name !== 'add-tab');

	useEffect(() => {
		const isAddSelected = routes[state.index]?.name === 'add-tab';
		const count = Math.max(visibleRoutes.length, 1);
		const contentWidth = Math.max(containerWidth - 16, 0); // minus horizontal padding (8+8)
		const tabW = contentWidth / count;
		width.value = withTiming(tabW, { duration: 180 });
		if (!isAddSelected) {
			const currentName = routes[state.index]?.name;
			const idx = Math.max(visibleRoutes.findIndex((r) => r.name === currentName), 0);
			left.value = withTiming(8 + idx * tabW, { duration: 180 });
		}
	}, [state.index, containerWidth, routes.length]);

	const indicatorStyle = useAnimatedStyle(() => ({ left: left.value, width: width.value }));

	return (
		<SafeAreaView edges={['bottom']} style={{ backgroundColor: 'transparent' }}>
			<View
				style={{
					marginHorizontal: 12,
					marginBottom: Platform.OS === 'android' ? 12 : 0,
					borderRadius: 16,
					backgroundColor: isDark ? 'rgba(16,24,39,0.9)' : 'rgba(255,255,255,0.95)',
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#dfe7f2',
					padding: 8,
					flexDirection: 'row',
					alignItems: 'center',
					justifyContent: 'space-between',
				}}
				onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
			>
				{visibleRoutes.map((route, idx) => {
					const { options } = descriptors[route.key];
					const isFocused = state.routes[state.index]?.name === route.name;
					const onPress = () => {
						if (!isFocused) navigation.navigate(route.name);
					};
					const color = isFocused ? (isDark ? '#8ab4ff' : '#1d4ed8') : isDark ? '#9aa3b2' : '#6b7280';
					const icon = options.tabBarIcon?.({ color, size: 22, focused: isFocused });
					return (
						<Pressable key={route.key} onPress={onPress} style={{ flex: 1, alignItems: 'center', paddingVertical: 6 }}>
							{icon ?? (
								<Text style={{ fontWeight: isFocused ? '700' as any : '600' as any, color }}>{String(options.title || route.name)}</Text>
							)}
						</Pressable>
					);
				})}

				{/* Floating center add button */}
				{addIndex !== -1 ? (
					<Pressable
						onPress={() => router.push('/add')}
						style={{
							position: 'absolute',
							left: Math.max((containerWidth - 64) / 2, 0),
							top: -16,
							height: 64,
							width: 64,
							borderRadius: 32,
							alignItems: 'center',
							justifyContent: 'center',
							backgroundColor: isDark ? '#1f2937' : '#1d4ed8',
							shadowColor: isDark ? '#000' : '#1d4ed8',
							shadowOpacity: 0.25,
							shadowRadius: 8,
							elevation: 3,
						}}
					>
						<PlusIcon color={isDark ? '#93c5fd' : '#fff'} size={24} />
					</Pressable>
				) : null}

				{/* Active indicator for non-add tabs */}
				{routes[state.index]?.name !== 'add-tab' ? (
					<Animated.View
						style={[
							{
								position: 'absolute',
								top: 8,
								bottom: 8,
								backgroundColor: isDark ? 'rgba(138,180,255,0.12)' : 'rgba(29,78,216,0.12)',
								borderRadius: 12,
							},
							indicatorStyle,
						]}
					/>
				) : null}
			</View>
		</SafeAreaView>
	);
}

