import { Stack, Redirect, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { useThemeColor } from '~/src/utils/theme';
import { ToastHost } from '~/src/components/ToastHost';
import { useAuthStore } from '~/src/store/auth';
import { SplashScreen as CustomSplashScreen } from '~/src/components/SplashScreen';
import { Asset } from 'expo-asset';
import { Image, StatusBar } from 'react-native';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
	const { isDark } = useThemeColor();
	const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
	const segments = useSegments();
	const [showSplash, setShowSplash] = useState(true);
	const [assetsLoaded, setAssetsLoaded] = useState(false);

	const [loaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

	useEffect(() => {
		// Preload critical assets (logo) for instant display
		async function loadAssets() {
			try {
				// Preload the logo image
				await Asset.fromModule(require('~/assets/logo.png')).downloadAsync();
				// Also cache it in Image component
				await Image.prefetch(Image.resolveAssetSource(require('~/assets/logo.png')).uri);
				setAssetsLoaded(true);
			} catch (error) {
				console.warn('Asset preload failed:', error);
				setAssetsLoaded(true); // Continue anyway
			}
		}
		loadAssets();
	}, []);

	useEffect(() => {
		if (loaded && assetsLoaded) {
			// Hide the native splash screen once everything is loaded
			SplashScreen.hideAsync().catch(() => {});
		}
	}, [loaded, assetsLoaded]);

	// Don't render anything until fonts AND assets are loaded
	if (!loaded || !assetsLoaded) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
			{/* Configure StatusBar for safe area */}
			<StatusBar 
				barStyle={isDark ? 'light-content' : 'dark-content'}
				backgroundColor="transparent"
				translucent
			/>
			<Stack>
				{/* Auth screens - shown when not authenticated */}
				<Stack.Screen name="(auth)" options={{ headerShown: false }} />
				
				{/* Main app screens - shown when authenticated */}
				<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
				<Stack.Screen 
					name="edit" 
					options={{ 
						title: 'Edit Bookmark',
						presentation: 'modal',
						headerBackTitle: '',
					}} 
				/>
				<Stack.Screen 
					name="add" 
					options={{ 
						title: 'Add Bookmark',
						presentation: 'modal',
						headerBackTitle: '',
					}} 
				/>
				<Stack.Screen 
					name="profile" 
					options={{ 
						headerShown: false,
					}} 
				/>
			</Stack>
			<ToastHost />
			{/* Auto redirect based on auth state */}
			<AuthRedirect isAuthenticated={isAuthenticated} segments={segments} />
			
			{/* Custom Splash Screen */}
			{showSplash && <CustomSplashScreen onFinish={() => setShowSplash(false)} />}
        </ThemeProvider>
        </GestureHandlerRootView>
	);
}

// Helper component to handle redirects
function AuthRedirect({ isAuthenticated, segments }: { isAuthenticated: boolean; segments: string[] }) {
	const inAuthGroup = segments[0] === '(auth)';

	useEffect(() => {
		// Don't redirect during initial render to avoid flashing
		if (segments.length === 0) return;
	}, [segments]);

	if (!isAuthenticated && !inAuthGroup) {
		return <Redirect href={'/(auth)/login' as any} />;
	}

	if (isAuthenticated && inAuthGroup) {
		return <Redirect href="/(tabs)" />;
	}

	return null;
}

