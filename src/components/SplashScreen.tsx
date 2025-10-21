import { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from '~/src/utils/theme';

type SplashScreenProps = {
	onFinish: () => void;
};

export function SplashScreen({ onFinish }: SplashScreenProps) {
	const { isDark } = useThemeColor();
	
    // Animation values
    const textOpacity = useRef(new Animated.Value(0)).current;
    const fadeOut = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Fade the subtitle text in while showing the logo
        Animated.timing(textOpacity, {
            toValue: 1,
            duration: 600,
            delay: 600,
            useNativeDriver: true,
        }).start();

        // Hide overlay after a short delay, then fade out
        const id = setTimeout(async () => {
            Animated.timing(fadeOut, {
                toValue: 0,
                duration: 400,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start(() => onFinish());
        }, 1200);
        return () => clearTimeout(id);
    }, []);

	return (
		<Animated.View 
			style={{ 
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				zIndex: 9999,
				opacity: fadeOut,
			}}
		>
            <LinearGradient
				colors={isDark ? ['#0f172a', '#1e293b', '#0f172a'] : ['#eff6ff', '#dbeafe', '#bfdbfe']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={{
					flex: 1,
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
                {/* Static logo */}
                <Image
                    source={require('~/assets/logo.png')}
                    style={{ width: 180, height: 180, marginBottom: 24 }}
                    resizeMode="contain"
                />

				{/* App Name */}
                <Animated.View style={{ opacity: textOpacity, alignItems: 'center' }}>
					<Text
						style={{
							fontSize: 42,
							fontWeight: '800',
							color: isDark ? '#f1f5f9' : '#0f172a',
							marginBottom: 8,
							letterSpacing: -1,
						}}
					>
						Ribo
					</Text>
					<Text
						style={{
							fontSize: 16,
							fontWeight: '500',
							color: isDark ? '#94a3b8' : '#64748b',
							letterSpacing: 1,
						}}
					>
						Your Bookmark Manager
					</Text>
				</Animated.View>
			</LinearGradient>
		</Animated.View>
	);
}

