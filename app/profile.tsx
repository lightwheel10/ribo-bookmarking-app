import { View, Text, TextInput, Image, Pressable, ScrollView } from 'react-native';
import { useProfileStore } from '~/src/store/profile';
import { useThemeColor } from '~/src/utils/theme';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { UserCircleIcon, EnvelopeIcon, CameraIcon, ChevronLeftIcon } from 'react-native-heroicons/outline';
import * as Haptics from 'expo-haptics';
import { useToast } from '~/src/store/toast';
import { AnimatedPressable } from '~/src/components/AnimatedPressable';
import { router } from 'expo-router';

export default function ProfileScreen() {
	const { isDark, bg, text } = useThemeColor();
	const insets = useSafeAreaInsets();
	const profile = useProfileStore((s) => s.profile);
	const update = useProfileStore((s) => s.updateProfile);
	const { show } = useToast();

	const handleChangeAvatar = async () => {
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
		const res = await ImagePicker.launchImageLibraryAsync({ 
			mediaTypes: ImagePicker.MediaTypeOptions.Images, 
			quality: 0.8,
			allowsEditing: true,
			aspect: [1, 1],
		});
		if (!res.canceled && res.assets?.[0]?.uri) {
			update({ avatarUri: res.assets[0].uri });
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
			show({ message: 'Avatar updated', type: 'success' });
		}
	};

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
					{/* Back Button */}
					<AnimatedPressable
						hapticOnPress
						onPress={() => router.back()}
						style={{
							width: 40,
							height: 40,
							borderRadius: 20,
							backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
							alignItems: 'center',
							justifyContent: 'center',
							marginRight: 12,
						}}
					>
						<ChevronLeftIcon size={24} color={isDark ? '#93c5fd' : '#3b82f6'} />
					</AnimatedPressable>
					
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
						Profile
					</Text>
				</View>
				<Text style={{ fontSize: 14, color: isDark ? '#94a3b8' : '#64748b', marginLeft: 104 }}>
					Manage your account settings
				</Text>
			</LinearGradient>

			<ScrollView 
				style={{ flex: 1 }}
				contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}
				showsVerticalScrollIndicator={false}
			>
				{/* Avatar Section */}
				<View style={{ alignItems: 'center', marginBottom: 32 }}>
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 80,
							padding: 6,
							shadowColor: isDark ? '#000' : '#1d4ed8',
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: isDark ? 0.4 : 0.15,
							shadowRadius: 12,
							elevation: 6,
						}}
					>
						<Image
							source={{ uri: profile.avatarUri || 'https://i.pravatar.cc/200' }}
							style={{ 
								width: 120, 
								height: 120, 
								borderRadius: 60,
								borderWidth: 3,
								borderColor: isDark ? '#1e293b' : '#f1f5f9',
							}}
						/>
					</LinearGradient>
					
					{/* Change Avatar Button */}
					<AnimatedPressable
						hapticOnPress
						onPress={handleChangeAvatar}
						style={{ marginTop: 16 }}
					>
						<LinearGradient
							colors={isDark ? ['#1e40af', '#1e3a8a'] : ['#3b82f6', '#2563eb']}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 1 }}
							style={{
								paddingHorizontal: 20,
								paddingVertical: 12,
								borderRadius: 12,
								flexDirection: 'row',
								alignItems: 'center',
								shadowColor: '#3b82f6',
								shadowOffset: { width: 0, height: 4 },
								shadowOpacity: 0.3,
								shadowRadius: 8,
								elevation: 4,
							}}
						>
							<CameraIcon size={18} color="#fff" style={{ marginRight: 8 }} />
							<Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
								Change Avatar
							</Text>
						</LinearGradient>
					</AnimatedPressable>
				</View>

				{/* Display Name Input */}
				<View style={{ marginBottom: 20 }}>
					<Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>
						Display Name
					</Text>
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 14,
							borderWidth: 1,
							borderColor: isDark ? '#1a2440' : '#e5eaf2',
							overflow: 'hidden',
							shadowColor: isDark ? '#000' : '#1d4ed8',
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: isDark ? 0.3 : 0.1,
							shadowRadius: 8,
							elevation: 3,
						}}
					>
						<View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4 }}>
							<UserCircleIcon 
								size={20} 
								color={isDark ? '#64748b' : '#93c5fd'} 
								style={{ marginRight: 10 }} 
							/>
							<TextInput
								value={profile.displayName}
								onChangeText={(v) => update({ displayName: v })}
								placeholder="Your name"
								placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
								style={{
									flex: 1,
									paddingVertical: 14,
									fontSize: 16,
									color: text,
								}}
							/>
						</View>
					</LinearGradient>
				</View>

				{/* Email Input */}
				<View style={{ marginBottom: 20 }}>
					<Text style={{ color: text, marginBottom: 8, fontSize: 15, fontWeight: '600' }}>
						Email Address
					</Text>
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 14,
							borderWidth: 1,
							borderColor: isDark ? '#1a2440' : '#e5eaf2',
							overflow: 'hidden',
							shadowColor: isDark ? '#000' : '#1d4ed8',
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: isDark ? 0.3 : 0.1,
							shadowRadius: 8,
							elevation: 3,
						}}
					>
						<View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4 }}>
							<EnvelopeIcon 
								size={20} 
								color={isDark ? '#64748b' : '#93c5fd'} 
								style={{ marginRight: 10 }} 
							/>
							<TextInput
								value={profile.email || ''}
								onChangeText={(v) => update({ email: v })}
								placeholder="you@example.com"
								placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
								keyboardType="email-address"
								autoCapitalize="none"
								autoCorrect={false}
								style={{
									flex: 1,
									paddingVertical: 14,
									fontSize: 16,
									color: text,
								}}
							/>
						</View>
					</LinearGradient>
				</View>
			</ScrollView>
		</View>
	);
}

