import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from '~/src/utils/theme';
import { router } from 'expo-router';
import { AnimatedPressable } from '~/src/components/AnimatedPressable';
import * as Haptics from 'expo-haptics';
// Using animated GIF via Image (no video)

export default function SignupScreen() {
	const { isDark, bg, text } = useThemeColor();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const handleSignup = async () => {
		if (!name.trim() || !email.trim() || !email.includes('@')) {
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
			return;
		}

		setIsLoading(true);
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
		
		// Simulate sending code (replace with real API call later)
		await new Promise((resolve) => setTimeout(resolve, 800));
		
		setIsLoading(false);
		// Navigate to verification screen with signup flow
		router.push({ pathname: '/(auth)/verify' as any, params: { email, name, flow: 'signup' } });
	};

	return (
		<KeyboardAvoidingView 
			behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
			style={{ flex: 1, backgroundColor: bg }}
		>
			<LinearGradient
				colors={isDark ? ['#0f172a', '#0b1220'] : ['#dbeafe', '#eff6ff']}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={{ flex: 1 }}
			>
				<ScrollView 
					contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}
					keyboardShouldPersistTaps="handled"
				>
                    {/* Header */}
                    <View style={{ marginBottom: 48, alignItems: 'center' }}>
                        <View style={{
                            width: 100,
                            height: 100,
                            marginBottom: 24,
                            shadowColor: isDark ? '#000' : '#ff6b35',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 8,
                        }}>
                            <Image 
                                source={require('~/assets/logo.png')}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="contain"
                            />
                        </View>
						<Text style={{ 
							fontSize: 32, 
							fontWeight: '700', 
							color: text,
							marginBottom: 8,
							textAlign: 'center',
						}}>
							Create Account
						</Text>
						<Text style={{ 
							fontSize: 16, 
							color: isDark ? '#94a3b8' : '#64748b',
							textAlign: 'center',
						}}>
							Sign up to start saving your bookmarks
						</Text>
					</View>

					{/* Form Card */}
					<LinearGradient
						colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={{
							borderRadius: 16,
							borderWidth: 1,
							borderColor: isDark ? '#1a2440' : '#e5eaf2',
							padding: 20,
							marginBottom: 24,
							shadowColor: isDark ? '#000' : '#1e40af',
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: isDark ? 0.4 : 0.1,
							shadowRadius: 12,
							elevation: 4,
						}}
					>
						{/* Name Input */}
						<View style={{ marginBottom: 20 }}>
							<Text style={{ 
								fontSize: 14,
								fontWeight: '600',
								color: isDark ? '#94a3b8' : '#64748b',
								marginBottom: 8,
							}}>
								Full Name
							</Text>
							<TextInput
								value={name}
								onChangeText={setName}
								placeholder="John Doe"
								placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
								autoCapitalize="words"
								autoComplete="name"
								style={{
									fontSize: 16,
									color: text,
									padding: 14,
									backgroundColor: isDark ? '#1e293b' : '#f8fafc',
									borderRadius: 10,
									borderWidth: 1,
									borderColor: isDark ? '#334155' : '#e2e8f0',
								}}
							/>
						</View>

						{/* Email Input */}
						<View>
							<Text style={{ 
								fontSize: 14,
								fontWeight: '600',
								color: isDark ? '#94a3b8' : '#64748b',
								marginBottom: 8,
							}}>
								Email Address
							</Text>
							<TextInput
								value={email}
								onChangeText={setEmail}
								placeholder="you@example.com"
								placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
								keyboardType="email-address"
								autoCapitalize="none"
								autoComplete="email"
								style={{
									fontSize: 16,
									color: text,
									padding: 14,
									backgroundColor: isDark ? '#1e293b' : '#f8fafc',
									borderRadius: 10,
									borderWidth: 1,
									borderColor: isDark ? '#334155' : '#e2e8f0',
								}}
							/>
						</View>
					</LinearGradient>

					{/* Signup Button */}
					<AnimatedPressable
						onPress={handleSignup}
						disabled={isLoading}
					>
						<LinearGradient
							colors={isDark ? ['#1e40af', '#1e3a8a'] : ['#3b82f6', '#2563eb']}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 1 }}
							style={{
								borderRadius: 12,
								padding: 16,
								alignItems: 'center',
								shadowColor: '#3b82f6',
								shadowOffset: { width: 0, height: 4 },
								shadowOpacity: 0.3,
								shadowRadius: 8,
								elevation: 4,
								opacity: isLoading ? 0.7 : 1,
							}}
						>
							<Text style={{ 
								color: '#fff', 
								fontSize: 16, 
								fontWeight: '700',
							}}>
								{isLoading ? 'Creating Account...' : 'Sign Up'}
							</Text>
						</LinearGradient>
					</AnimatedPressable>

					{/* Login Link */}
					<View style={{ 
						marginTop: 24, 
						flexDirection: 'row', 
						justifyContent: 'center',
						alignItems: 'center',
					}}>
						<Text style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
							Already have an account?{' '}
						</Text>
						<Pressable onPress={() => router.push('/(auth)/login' as any)}>
							<Text style={{ 
								color: isDark ? '#60a5fa' : '#2563eb', 
								fontWeight: '600',
							}}>
								Log In
							</Text>
						</Pressable>
					</View>
				</ScrollView>
			</LinearGradient>
		</KeyboardAvoidingView>
	);
}

