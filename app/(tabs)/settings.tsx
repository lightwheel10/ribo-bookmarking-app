import { View, Text, Switch, Pressable, ScrollView, Alert, Image } from 'react-native';
import { exportBookmarks, importBookmarksFromUri } from '~/src/utils/io';
import { useBookmarksStore } from '~/src/store/bookmarks';
import * as DocumentPicker from 'expo-document-picker';
import { useThemeColor } from '~/src/utils/theme';
import { useSettingsStore } from '~/src/store/settings';
import { useProfileStore } from '~/src/store/profile';
import { useAuthStore } from '~/src/store/auth';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useToast } from '~/src/store/toast';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedPressable } from '~/src/components/AnimatedPressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Skeleton } from '~/src/components/Skeleton';
import { 
	MoonIcon, 
	UserCircleIcon, 
	ArrowDownTrayIcon, 
	ArrowUpTrayIcon, 
	BeakerIcon, 
	TrashIcon,
	ChevronRightIcon,
	ArrowRightOnRectangleIcon
} from 'react-native-heroicons/outline';
import { SAMPLE_CATEGORIES, getSamples, SAMPLE_COVERS } from '~/src/utils/samples';
import { useCollectionsStore } from '~/src/store/collections';

export default function SettingsScreen() {
	const { isDark, bg, text } = useThemeColor();
	const insets = useSafeAreaInsets();
	const themeMode = useSettingsStore((s) => s.themeMode);
	const setThemeMode = useSettingsStore((s) => s.setThemeMode);
    const hasHydratedSettings = useSettingsStore((s) => (s as any).hasHydrated);
	
	return (
		<View style={{ flex: 1, backgroundColor: bg }}>
			{/* Header with Gradient */}
			<LinearGradient
				colors={isDark ? ['#0b1220', 'transparent'] : ['#eaf2ff', 'transparent']}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }}
			>
				<View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
					{/* Logo */}
					<View style={{
						width: 40,
						height: 40,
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
					<Text style={{ fontSize: 28, fontWeight: '700', color: text }}>
						Settings
					</Text>
				</View>
				<Text style={{ fontSize: 14, color: isDark ? '#94a3b8' : '#64748b' }}>
					Customize your bookmark experience
				</Text>
			</LinearGradient>

            <ScrollView 
				style={{ flex: 1 }}
				contentContainerStyle={{ padding: 16, paddingTop: 8 }}
				showsVerticalScrollIndicator={false}
			>
                {!hasHydratedSettings ? (
                    <View>
                        {/* Appearance skeleton */}
                        <View style={{ marginBottom: 20 }}>
                            <Skeleton height={14} width={120} style={{ marginBottom: 12, marginLeft: 4, borderRadius: 4 }} />
                            <Skeleton height={88} />
                        </View>
                        {/* Account skeleton */}
                        <View style={{ marginBottom: 20 }}>
                            <Skeleton height={14} width={90} style={{ marginBottom: 12, marginLeft: 4, borderRadius: 4 }} />
                            <Skeleton height={64} style={{ marginBottom: 12 }} />
                            <Skeleton height={64} />
                        </View>
                        {/* Data skeleton */}
                        <View style={{ marginBottom: 20 }}>
                            <Skeleton height={14} width={150} style={{ marginBottom: 12, marginLeft: 4, borderRadius: 4 }} />
                            <Skeleton height={64} style={{ marginBottom: 12 }} />
                            <Skeleton height={64} style={{ marginBottom: 12 }} />
                            <Skeleton height={64} />
                        </View>
                    </View>
				) : (
				<>
				{/* Appearance Section */}
				<View style={{ marginBottom: 20 }}>
					<Text style={{ 
						fontSize: 13, 
						fontWeight: '600', 
						color: isDark ? '#94a3b8' : '#64748b',
						marginBottom: 12,
						marginLeft: 4,
						textTransform: 'uppercase',
						letterSpacing: 0.5,
					}}>
						Appearance
					</Text>
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 14,
							borderWidth: 1,
							borderColor: isDark ? '#1a2440' : '#e5eaf2',
							padding: 16,
							shadowColor: isDark ? '#000' : '#1e40af',
							shadowOffset: { width: 0, height: 2 },
							shadowOpacity: isDark ? 0.3 : 0.08,
							shadowRadius: 8,
							elevation: 2,
						}}
					>
						<View style={{ flexDirection: 'row', alignItems: 'center' }}>
							<View style={{
								width: 40,
								height: 40,
								borderRadius: 20,
								backgroundColor: isDark ? '#1e293b' : '#eff6ff',
								alignItems: 'center',
								justifyContent: 'center',
								marginRight: 12,
							}}>
								<MoonIcon size={20} color={isDark ? '#93c5fd' : '#3b82f6'} />
                </View>
							<View style={{ flex: 1 }}>
								<Text style={{ fontSize: 16, fontWeight: '600', color: text, marginBottom: 2 }}>
									Use System Theme
								</Text>
								<Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>
									Match device appearance
								</Text>
                </View>
							<Switch 
								value={themeMode === 'system'} 
								onValueChange={() => {
									Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
									setThemeMode('system');
								}}
								trackColor={{ false: isDark ? '#374151' : '#d1d5db', true: isDark ? '#3b82f6' : '#60a5fa' }}
								thumbColor="#fff"
							/>
						</View>
					</LinearGradient>
				</View>

				{/* Account Section */}
				<View style={{ marginBottom: 20 }}>
					<Text style={{ 
						fontSize: 13, 
						fontWeight: '600', 
						color: isDark ? '#94a3b8' : '#64748b',
						marginBottom: 12,
						marginLeft: 4,
						textTransform: 'uppercase',
						letterSpacing: 0.5,
					}}>
						Account
					</Text>
					<View style={{ gap: 12 }}>
						<AnimatedPressable
							hapticOnPress
							onPress={() => router.push('../profile' as any)}
						>
							<LinearGradient
								colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
								start={{ x: 0, y: 0 }}
								end={{ x: 1, y: 1 }}
								style={{
									borderRadius: 14,
									borderWidth: 1,
									borderColor: isDark ? '#1a2440' : '#e5eaf2',
									padding: 16,
									shadowColor: isDark ? '#000' : '#1e40af',
									shadowOffset: { width: 0, height: 2 },
									shadowOpacity: isDark ? 0.3 : 0.08,
									shadowRadius: 8,
									elevation: 2,
								}}
							>
								<View style={{ flexDirection: 'row', alignItems: 'center' }}>
									<View style={{
										width: 40,
										height: 40,
										borderRadius: 20,
										backgroundColor: isDark ? '#1e293b' : '#eff6ff',
										alignItems: 'center',
										justifyContent: 'center',
										marginRight: 12,
									}}>
										<UserCircleIcon size={20} color={isDark ? '#93c5fd' : '#3b82f6'} />
									</View>
									<View style={{ flex: 1 }}>
										<Text style={{ fontSize: 16, fontWeight: '600', color: text }}>
											Profile
										</Text>
									</View>
									<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
								</View>
							</LinearGradient>
						</AnimatedPressable>
						<LogoutRow />
					</View>
				</View>

				{/* Data Management Section */}
				<View style={{ marginBottom: 20 }}>
					<Text style={{ 
						fontSize: 13, 
						fontWeight: '600', 
						color: isDark ? '#94a3b8' : '#64748b',
						marginBottom: 12,
						marginLeft: 4,
						textTransform: 'uppercase',
						letterSpacing: 0.5,
					}}>
						Data Management
					</Text>
            <View style={{ gap: 12 }}>
                <SampleRow />
						<ImportRow />
						<ExportRow />
						<ClearRow />
					</View>
				</View>
				</>
				)}
			</ScrollView>
        </View>
	);
}

function ExportRow() {
	const { text, isDark } = useThemeColor();
	const bookmarks = useBookmarksStore((s) => s.bookmarks);
	const { show } = useToast();
	return (
		<AnimatedPressable
			hapticOnPress
			onPress={async () => {
				try {
					await exportBookmarks(bookmarks);
					// Note: We only provide haptic feedback, no success toast
					// because shareAsync doesn't tell us if user actually saved the file
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
				} catch (error) {
					// Only show error if the export/share actually failed
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
					show({ message: 'Export failed', type: 'error' });
				}
			}}
		>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					borderRadius: 14,
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#e5eaf2',
					padding: 16,
					flexDirection: 'row',
					alignItems: 'center',
					shadowColor: isDark ? '#000' : '#1e40af',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: isDark ? 0.3 : 0.08,
					shadowRadius: 8,
					elevation: 2,
				}}
			>
				<View style={{
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: isDark ? '#1e40af20' : '#dbeafe',
					alignItems: 'center',
					justifyContent: 'center',
					marginRight: 12,
				}}>
					<ArrowDownTrayIcon size={20} color={isDark ? '#60a5fa' : '#2563eb'} />
				</View>
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 15, fontWeight: '600', color: text, marginBottom: 2 }}>
						Export Bookmarks
					</Text>
					<Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>
						Save to file
					</Text>
				</View>
				<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
			</LinearGradient>
		</AnimatedPressable>
	);
}

function ImportRow() {
	const { text, isDark } = useThemeColor();
	const importMany = useBookmarksStore((s) => s.importMany);
	const { show } = useToast();
	return (
		<AnimatedPressable
			hapticOnPress
			onPress={async () => {
				const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
				if (result.canceled || !result.assets?.length) return;
				const uri = result.assets[0].uri;
				try {
					const list = await importBookmarksFromUri(uri);
					importMany(list, 'merge');
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
					show({ message: `Imported ${list.length} bookmarks`, type: 'success' });
				} catch {
					show({ message: 'Import failed', type: 'error' });
				}
			}}
		>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					borderRadius: 14,
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#e5eaf2',
					padding: 16,
					flexDirection: 'row',
					alignItems: 'center',
					shadowColor: isDark ? '#000' : '#1e40af',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: isDark ? 0.3 : 0.08,
					shadowRadius: 8,
					elevation: 2,
				}}
			>
				<View style={{
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: isDark ? '#10b98120' : '#d1fae5',
					alignItems: 'center',
					justifyContent: 'center',
					marginRight: 12,
				}}>
					<ArrowUpTrayIcon size={20} color={isDark ? '#34d399' : '#059669'} />
				</View>
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 15, fontWeight: '600', color: text, marginBottom: 2 }}>
						Import Bookmarks
					</Text>
					<Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>
						Load from file
					</Text>
				</View>
				<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
			</LinearGradient>
		</AnimatedPressable>
	);
}

function SampleRow() {
	const { text, isDark } = useThemeColor();
    const add = useBookmarksStore((s) => s.addBookmark);
    const { show } = useToast();
    const collections = useCollectionsStore((s) => s.collections);
    const addCollection = useCollectionsStore((s) => s.addCollection);
    return (
		<AnimatedPressable
			hapticOnPress
            onPress={() => {
                // Only create sample collections and their bookmarks when requested here
                const seen = new Set<string>();
                let count = 0;
                for (const cat of SAMPLE_CATEGORIES) {
                    const existing = collections.find((c) => c.name.toLowerCase() === cat.toLowerCase());
                    const target = existing || addCollection({ name: cat, image: SAMPLE_COVERS[cat] });
                    for (const s of getSamples(cat)) {
                        if (seen.has(s.url)) continue;
                        seen.add(s.url);
                        add({ ...s, collectionId: target.id });
                        count++;
                    }
                }
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                show({ message: `Loaded ${count} sample bookmarks`, type: 'success' });
            }}
		>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					borderRadius: 14,
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#e5eaf2',
					padding: 16,
					flexDirection: 'row',
					alignItems: 'center',
					shadowColor: isDark ? '#000' : '#1e40af',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: isDark ? 0.3 : 0.08,
					shadowRadius: 8,
					elevation: 2,
				}}
			>
				<View style={{
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: isDark ? '#a78bfa20' : '#ede9fe',
					alignItems: 'center',
					justifyContent: 'center',
					marginRight: 12,
				}}>
					<BeakerIcon size={20} color={isDark ? '#a78bfa' : '#7c3aed'} />
				</View>
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 15, fontWeight: '600', color: text, marginBottom: 2 }}>
                        Load Sample Data
					</Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>Add a variety of bookmarks for quick demo</Text>
				</View>
				<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
			</LinearGradient>
		</AnimatedPressable>
	);
}

function ClearRow() {
	const { text, isDark } = useThemeColor();
	const clear = useBookmarksStore((s) => s.clearAll);
	const { show } = useToast();
	return (
		<AnimatedPressable
			hapticOnPress
			onPress={() => {
				Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
				clear();
				show({ message: 'Cleared all bookmarks', type: 'success' });
			}}
		>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					borderRadius: 14,
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#e5eaf2',
					padding: 16,
					flexDirection: 'row',
					alignItems: 'center',
					shadowColor: isDark ? '#000' : '#1e40af',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: isDark ? 0.3 : 0.08,
					shadowRadius: 8,
					elevation: 2,
				}}
			>
				<View style={{
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: isDark ? '#ef444420' : '#fee2e2',
					alignItems: 'center',
					justifyContent: 'center',
					marginRight: 12,
				}}>
					<TrashIcon size={20} color={isDark ? '#f87171' : '#dc2626'} />
				</View>
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 15, fontWeight: '600', color: text, marginBottom: 2 }}>
						Clear All Bookmarks
					</Text>
					<Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>
						Delete everything
					</Text>
				</View>
				<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
			</LinearGradient>
		</AnimatedPressable>
	);
}

function LogoutRow() {
	const { text, isDark } = useThemeColor();
	const clearBookmarks = useBookmarksStore((s) => s.clearAll);
	const resetProfile = useProfileStore((s) => s.resetProfile);
	const setThemeMode = useSettingsStore((s) => s.setThemeMode);
	const logout = useAuthStore((s) => s.logout);
	const { show } = useToast();
	
	const handleLogout = () => {
		// Show confirmation alert before logging out
		Alert.alert(
			'Logout',
			'This will clear all your data and reset the app. Are you sure?',
			[
				{
					text: 'Cancel',
					style: 'cancel',
					onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
				},
				{
					text: 'Logout',
					style: 'destructive',
					onPress: () => {
						// Clear all user data
						clearBookmarks();
						resetProfile();
						setThemeMode('system');
						logout(); // Clear auth state - this will trigger redirect to login
						
						// Provide haptic feedback
						Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
						
						// Show success toast
						show({ message: 'Logged out successfully', type: 'success' });
					},
				},
			]
		);
	};
	
	return (
		<AnimatedPressable
			hapticOnPress
			onPress={handleLogout}
		>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					borderRadius: 14,
					borderWidth: 1,
					borderColor: isDark ? '#1a2440' : '#e5eaf2',
					padding: 16,
					flexDirection: 'row',
					alignItems: 'center',
					shadowColor: isDark ? '#000' : '#1e40af',
					shadowOffset: { width: 0, height: 2 },
					shadowOpacity: isDark ? 0.3 : 0.08,
					shadowRadius: 8,
					elevation: 2,
				}}
			>
				<View style={{
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: isDark ? '#fb923c20' : '#fed7aa',
					alignItems: 'center',
					justifyContent: 'center',
					marginRight: 12,
				}}>
					<ArrowRightOnRectangleIcon size={20} color={isDark ? '#fb923c' : '#ea580c'} />
				</View>
				<View style={{ flex: 1 }}>
					<Text style={{ fontSize: 16, fontWeight: '600', color: text }}>
						Logout
					</Text>
					<Text style={{ fontSize: 13, color: isDark ? '#64748b' : '#94a3b8' }}>
						Clear all data and reset
					</Text>
				</View>
				<ChevronRightIcon size={20} color={isDark ? '#64748b' : '#94a3b8'} />
			</LinearGradient>
		</AnimatedPressable>
	);
}

