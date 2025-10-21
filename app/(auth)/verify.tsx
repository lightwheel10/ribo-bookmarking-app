import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from '~/src/utils/theme';
import { useLocalSearchParams, router } from 'expo-router';
import { AnimatedPressable } from '~/src/components/AnimatedPressable';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '~/src/store/auth';
import { useProfileStore } from '~/src/store/profile';
import { useToast } from '~/src/store/toast';

export default function VerifyScreen() {
	const { isDark, bg, text } = useThemeColor();
	const params = useLocalSearchParams<{ email: string; name?: string; flow: 'login' | 'signup' }>();
	const [code, setCode] = useState(['', '', '', '', '', '']);
	const [isLoading, setIsLoading] = useState(false);
	const inputRefs = useRef<(TextInput | null)[]>([]);
	const login = useAuthStore((s) => s.login);
	const updateProfile = useProfileStore((s) => s.updateProfile);
	const { show } = useToast();

	// Removed auto-focus so keyboard doesn't pop up immediately

	const handleCodeChange = (value: string, index: number) => {
		// Only allow numbers
		if (value && !/^\d+$/.test(value)) return;

		const newCode = [...code];
		newCode[index] = value;
		setCode(newCode);

		// Auto-focus next input
		if (value && index < 5) {
			inputRefs.current[index + 1]?.focus();
		}

		// Auto-verify when all digits are entered
		if (value && index === 5 && newCode.every((digit) => digit !== '')) {
			handleVerify(newCode.join(''));
		}
	};

	const handleKeyPress = (e: any, index: number) => {
		if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handleVerify = async (codeString?: string) => {
		const verificationCode = codeString || code.join('');
		
		if (verificationCode.length !== 6) {
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
			return;
		}

		setIsLoading(true);
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
		
		// Simulate API verification (replace with real API call later)
		await new Promise((resolve) => setTimeout(resolve, 1000));
		
		// For now, accept any 6-digit code as valid
		// In production, validate with backend
		
		// Update profile if signup
		if (params.flow === 'signup' && params.name) {
			updateProfile({
				displayName: params.name,
				email: params.email,
			});
		} else if (params.flow === 'login') {
			updateProfile({
				email: params.email,
			});
		}
		
		// Log the user in
		login(params.email);
		
		setIsLoading(false);
		Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
		show({ message: 'Successfully verified!', type: 'success' });
		
		// Navigate to main app - expo-router will automatically redirect
		router.replace('/(tabs)');
	};

	const handleResendCode = async () => {
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
		// Simulate resending code
		await new Promise((resolve) => setTimeout(resolve, 500));
		show({ message: 'Code resent to ' + params.email, type: 'success' });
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
				<View style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
					{/* Header */}
					<View style={{ marginBottom: 48, alignItems: 'center' }}>
						{/* Logo */}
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
							Verify Email
						</Text>
						<Text style={{ 
							fontSize: 16, 
							color: isDark ? '#94a3b8' : '#64748b',
							textAlign: 'center',
							marginBottom: 4,
						}}>
							Enter the 6-digit code sent to
						</Text>
						<Text style={{ 
							fontSize: 16, 
							color: isDark ? '#60a5fa' : '#2563eb',
							fontWeight: '600',
							textAlign: 'center',
						}}>
							{params.email}
						</Text>
					</View>

					{/* Code Input */}
					<View style={{ 
						flexDirection: 'row', 
						justifyContent: 'space-between',
						marginBottom: 32,
						paddingHorizontal: 12,
					}}>
						{code.map((digit, index) => (
							<LinearGradient
								key={index}
								colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
								start={{ x: 0, y: 0 }}
								end={{ x: 1, y: 1 }}
								style={{
									borderRadius: 12,
									borderWidth: 2,
									borderColor: digit ? (isDark ? '#3b82f6' : '#2563eb') : (isDark ? '#1a2440' : '#e5eaf2'),
									shadowColor: isDark ? '#000' : '#1e40af',
									shadowOffset: { width: 0, height: 2 },
									shadowOpacity: isDark ? 0.3 : 0.08,
									shadowRadius: 8,
									elevation: 2,
								}}
							>
								<TextInput
									ref={(ref) => {
										inputRefs.current[index] = ref;
									}}
									value={digit}
									onChangeText={(value) => handleCodeChange(value, index)}
									onKeyPress={(e) => handleKeyPress(e, index)}
									keyboardType="number-pad"
									maxLength={1}
									selectTextOnFocus
									style={{
										width: 48,
										height: 56,
										fontSize: 24,
										fontWeight: '700',
										color: text,
										textAlign: 'center',
									}}
								/>
							</LinearGradient>
						))}
					</View>

					{/* Verify Button */}
					<AnimatedPressable
						onPress={() => handleVerify()}
						disabled={isLoading || code.some((digit) => digit === '')}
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
								opacity: (isLoading || code.some((digit) => digit === '')) ? 0.7 : 1,
							}}
						>
							<Text style={{ 
								color: '#fff', 
								fontSize: 16, 
								fontWeight: '700',
							}}>
								{isLoading ? 'Verifying...' : 'Verify Code'}
							</Text>
						</LinearGradient>
					</AnimatedPressable>

					{/* Resend Code */}
					<View style={{ 
						marginTop: 24, 
						flexDirection: 'row', 
						justifyContent: 'center',
						alignItems: 'center',
					}}>
						<Text style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
							Didn't receive the code?{' '}
						</Text>
						<Pressable onPress={handleResendCode}>
							<Text style={{ 
								color: isDark ? '#60a5fa' : '#2563eb', 
								fontWeight: '600',
							}}>
								Resend
							</Text>
						</Pressable>
					</View>
				</View>
			</LinearGradient>
		</KeyboardAvoidingView>
	);
}

