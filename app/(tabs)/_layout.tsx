import { Tabs, router } from 'expo-router';
import { BookOpenIcon, Cog6ToothIcon, PlusIcon, FolderIcon, ChartBarIcon } from 'react-native-heroicons/outline';
import { useThemeColor } from '~/src/utils/theme';
import { Pressable, View } from 'react-native';

export default function TabsLayout() {
	const { isDark } = useThemeColor();
	return (
		<Tabs
			screenOptions={{
				tabBarActiveTintColor: isDark ? '#93c5fd' : '#1d4ed8',
				headerShown: false, // Hide the header completely - we have custom headers in each screen
			}}
		>
			<Tabs.Screen
				name="index"
				options={{
					title: 'Bookmarks',
					tabBarIcon: ({ focused, size }) => (
						<BookOpenIcon
							color={focused ? (isDark ? '#8ab4ff' : '#1d4ed8') : (isDark ? '#9aa3b2' : '#6b7280')}
							size={size}
						/>
					),
				}}
			/>
        <Tabs.Screen
            name="collections"
            options={{
                title: 'Collections',
					tabBarIcon: ({ focused, size }) => (
						<FolderIcon
							color={focused ? (isDark ? '#c084fc' : '#7c3aed') : (isDark ? '#9aa3b2' : '#6b7280')}
							size={size}
						/>
                ),
            }}
        />
			<Tabs.Screen
				name="add-tab"
				options={{
					title: 'Add',
					tabBarButton: (props) => (
						<View style={[props.style, { alignItems: 'center', justifyContent: 'center' }] as any}>
							<Pressable
								onPress={() => router.push('/add')}
								android_ripple={{ color: 'transparent' }}
								style={{
									marginTop: -12,
									height: 64,
									width: 64,
									borderRadius: 32,
									alignItems: 'center',
									justifyContent: 'center',
									backgroundColor: isDark ? '#1f2937' : '#1d4ed8',
								}}
							>
								<PlusIcon color={isDark ? '#93c5fd' : '#fff'} size={24} />
							</Pressable>
						</View>
					),
				}}
			/>
        <Tabs.Screen
            name="stats"
            options={{
                title: 'Stats',
					tabBarIcon: ({ focused, size }) => (
						<ChartBarIcon
							color={focused ? (isDark ? '#86efac' : '#10b981') : (isDark ? '#9aa3b2' : '#6b7280')}
							size={size}
						/>
                ),
            }}
        />
			<Tabs.Screen
				name="settings"
				options={{
					title: 'Settings',
					tabBarIcon: ({ focused, size }) => (
						<Cog6ToothIcon
							color={focused ? (isDark ? '#fcd34d' : '#f59e0b') : (isDark ? '#9aa3b2' : '#6b7280')}
							size={size}
						/>
					),
				}}
			/>
		</Tabs>
	);
}

