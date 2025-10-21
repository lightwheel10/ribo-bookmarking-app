import { View, Text, Alert, Pressable, Share, Image } from 'react-native';
import { useState } from 'react';
import { Bookmark } from '~/src/store/bookmarks';
import { TagChip } from '~/src/components/TagChip';
import * as WebBrowser from 'expo-web-browser';
import { Link } from 'expo-router';
import { useThemeColor } from '~/src/utils/theme';
import * as Clipboard from 'expo-clipboard';
import { AnimatedPressable } from '~/src/components/AnimatedPressable';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useBookmarksStore } from '~/src/store/bookmarks';
import { useCollectionsStore } from '~/src/store/collections';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming, withSpring } from 'react-native-reanimated';
import { Skeleton } from '~/src/components/Skeleton';
import { useToast } from '~/src/store/toast';
import { ArrowTopRightOnSquareIcon, PencilSquareIcon, DocumentDuplicateIcon, TrashIcon, StarIcon as StarOutlineIcon, ShareIcon } from 'react-native-heroicons/outline';
import { StarIcon as StarSolidIcon } from 'react-native-heroicons/solid';

type Props = {
	bookmark: Bookmark;
	onOpen?: () => void;
	onDelete?: () => void;
};

export function BookmarkCard({ bookmark, onDelete }: Props) {
    const { isDark } = useThemeColor();
    const toggleFav = useBookmarksStore((s) => s.toggleFavorite);
    const collections = useCollectionsStore((s) => s.collections);
    const collection = bookmark.collectionId ? collections.find(c => c.id === bookmark.collectionId) : null;
    const { show } = useToast();
    const favScale = useSharedValue(1);
    const favStyle = useAnimatedStyle(() => ({ transform: [{ scale: favScale.value }] }));
    const imgOpacity = useSharedValue(0);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const imgStyle = useAnimatedStyle(() => ({ opacity: imgOpacity.value }));
	const cardScale = useSharedValue(1);
	const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));
	
	// Extract domain from URL for cleaner display
	const getDomain = (url: string) => {
		try {
			const domain = new URL(url).hostname.replace('www.', '');
			return domain;
		} catch {
			return url;
		}
	};

	return (
		<Animated.View style={[{ marginBottom: 16 }, cardStyle as any]}>
			<Pressable
				onPress={() => WebBrowser.openBrowserAsync(bookmark.url)}
				onPressIn={() => {
					cardScale.value = withSpring(0.98, { damping: 15 });
					Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
				}}
				onPressOut={() => {
					cardScale.value = withSpring(1, { damping: 12 });
				}}
				style={{ borderRadius: 16, overflow: 'hidden' }}
			>
			<LinearGradient
				colors={isDark ? ['#0e172a', '#0b1220'] : ['#ffffff', '#f7fafc']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
					style={{
						borderWidth: 1,
						borderColor: isDark ? '#1a2440' : '#e5eaf2',
						borderRadius: 16,
						shadowColor: isDark ? '#000' : '#1e40af',
						shadowOffset: { width: 0, height: 4 },
						shadowOpacity: isDark ? 0.4 : 0.1,
						shadowRadius: 12,
						elevation: 3,
					}}
				>
				{/* Image Section */}
                {bookmark.image && !imageError ? (
					<View style={{ position: 'relative' }}>
                        <Animated.Image
                            onLoad={() => { imgOpacity.value = withTiming(1, { duration: 300 }); setImageLoaded(true); }}
                            onError={() => { setImageError(true); }}
							source={{ uri: bookmark.image }}
							style={[{ height: 180, width: '100%' }, imgStyle as any]}
							resizeMode="cover"
						/>
                        {!imageLoaded ? (
                            <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
                                <Skeleton width={'100%'} height={180} borderRadius={0} />
                            </View>
                        ) : null}
						{/* Favorite badge overlay */}
						<View style={{ position: 'absolute', top: 12, right: 12 }}>
							<Pressable
								onPress={(e) => {
									e.stopPropagation();
									favScale.value = withSequence(withTiming(1.3, { duration: 100 }), withTiming(1, { duration: 150 }));
									toggleFav(bookmark.id);
									Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
								}}
								style={{
									backgroundColor: 'rgba(0,0,0,0.6)',
									backdropFilter: 'blur(10px)',
									borderRadius: 20,
									padding: 8,
									shadowColor: '#000',
									shadowOffset: { width: 0, height: 2 },
									shadowOpacity: 0.3,
									shadowRadius: 4,
								}}
							>
								<Animated.View style={favStyle as any}>
									{bookmark.isFavorite ? (
										<StarSolidIcon size={20} color="#fbbf24" />
									) : (
										<StarOutlineIcon size={20} color="#fff" />
									)}
								</Animated.View>
							</Pressable>
						</View>
					</View>
				) : (
					/* No image - show decorative placeholder */
					<View style={{ position: 'relative' }}>
						<LinearGradient
							colors={isDark 
								? ['#1e3a8a', '#1e293b', '#0f172a'] 
								: ['#3b82f6', '#60a5fa', '#93c5fd']
							}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 1 }}
							style={{
								height: 140,
								width: '100%',
								justifyContent: 'center',
								alignItems: 'center',
								position: 'relative',
							}}
						>
							{/* Decorative circles in background */}
							<View style={{
								position: 'absolute',
								top: -20,
								right: -20,
								width: 120,
								height: 120,
								borderRadius: 60,
								backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.2)',
							}} />
							<View style={{
								position: 'absolute',
								bottom: -30,
								left: -30,
								width: 100,
								height: 100,
								borderRadius: 50,
								backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.15)',
							}} />
							
							{/* Large first letter */}
							<Text style={{
								fontSize: 72,
								fontWeight: '800',
								color: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.95)',
								textTransform: 'uppercase',
								letterSpacing: -2,
								textShadowColor: 'rgba(0,0,0,0.2)',
								textShadowOffset: { width: 0, height: 2 },
								textShadowRadius: 4,
							}}>
								{(bookmark.title || bookmark.url).charAt(0)}
							</Text>
							
							{/* Favorite badge overlay */}
							<View style={{ position: 'absolute', top: 12, right: 12 }}>
								<Pressable
									onPress={(e) => {
										e.stopPropagation();
										favScale.value = withSequence(withTiming(1.3, { duration: 100 }), withTiming(1, { duration: 150 }));
										toggleFav(bookmark.id);
										Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
									}}
									style={{
										backgroundColor: 'rgba(0,0,0,0.3)',
										backdropFilter: 'blur(10px)',
										borderRadius: 20,
										padding: 8,
									}}
								>
									<Animated.View style={favStyle as any}>
										{bookmark.isFavorite ? (
											<StarSolidIcon size={20} color="#fbbf24" />
										) : (
											<StarOutlineIcon size={20} color="#fff" />
										)}
									</Animated.View>
								</Pressable>
							</View>
						</LinearGradient>
					</View>
				)}

					{/* Content Section */}
					<View style={{ padding: 16, paddingTop: bookmark.image ? 16 : 8 }}>
						{/* Title */}
						<Text
							style={{
								fontWeight: '700',
								fontSize: 18,
								color: isDark ? '#e5e7eb' : '#0f172a',
								marginBottom: 6,
								lineHeight: 24,
							}}
							numberOfLines={2}
						>
					{bookmark.title || bookmark.url}
				</Text>

                    {/* Domain + Collection */}
						<Text
							style={{
								fontSize: 13,
								color: isDark ? '#93c5fd' : '#1d4ed8',
								marginBottom: 12,
							}}
							numberOfLines={1}
						>
                            {getDomain(bookmark.url)}
				</Text>

                    {collection && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                            {collection.image ? (
                                <Image source={{ uri: collection.image }} style={{ width: 16, height: 16, borderRadius: 3, marginRight: 6 }} />
                            ) : (
                                <View style={{ width: 16, height: 16, borderRadius: 3, marginRight: 6, backgroundColor: isDark ? '#1e40af' : '#bfdbfe' }} />
                            )}
                            <Text style={{ fontSize: 12, color: isDark ? '#94a3b8' : '#64748b' }}>{collection.name}</Text>
                        </View>
                    )}

					{/* Tags */}
					{bookmark.tags.length > 0 && (
						<View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, gap: 6 }}>
					{bookmark.tags.map((t) => (
						<TagChip key={t} label={t} />
					))}
				</View>
					)}

				{/* Action Buttons */}
				<View style={{ flexDirection: 'row', alignItems: 'stretch', marginTop: 4 }}>
					{/* Edit Button */}
					<Link href={{ pathname: '/edit', params: { id: bookmark.id } }} asChild style={{ flex: 1, marginRight: 8 }}>
						<AnimatedPressable
							hapticOnPress
							style={{
								flexDirection: 'row',
								alignItems: 'center',
								justifyContent: 'center',
								paddingVertical: 10,
								backgroundColor: isDark ? '#1f2937' : '#f1f5f9',
								borderRadius: 10,
							}}
						>
							<View style={{ flexDirection: 'row', alignItems: 'center' }}>
								<PencilSquareIcon size={18} color={isDark ? '#93c5fd' : '#64748b'} />
								<Text style={{ color: isDark ? '#93c5fd' : '#64748b', fontWeight: '600', marginLeft: 6, fontSize: 14 }}>
									Edit
								</Text>
							</View>
						</AnimatedPressable>
					</Link>

					{/* Copy Button */}
					<AnimatedPressable
						hapticOnPress
						onPress={async (e) => {
							e.stopPropagation();
							await Clipboard.setStringAsync(bookmark.url);
							show({ message: 'Link copied', type: 'success' });
						}}
						style={{
							flex: 1,
							flexDirection: 'row',
							alignItems: 'center',
							justifyContent: 'center',
							paddingVertical: 10,
							backgroundColor: isDark ? '#1f2937' : '#f1f5f9',
							borderRadius: 10,
							marginRight: 8,
						}}
					>
						<View style={{ flexDirection: 'row', alignItems: 'center' }}>
							<DocumentDuplicateIcon size={18} color={isDark ? '#93c5fd' : '#64748b'} />
							<Text style={{ color: isDark ? '#93c5fd' : '#64748b', fontWeight: '600', marginLeft: 6, fontSize: 14 }}>
								Copy
							</Text>
						</View>
					</AnimatedPressable>

					{/* Share Button */}
					<AnimatedPressable
						hapticOnPress
						onPress={async (e) => {
							e.stopPropagation();
							try {
								await Share.share({
									message: bookmark.title 
										? `${bookmark.title}\n\n${bookmark.url}`
										: bookmark.url,
									title: bookmark.title || 'Check out this link',
									url: bookmark.url,
								});
							} catch (error) {
								console.log('Share failed:', error);
							}
						}}
						style={{
							flexDirection: 'row',
							alignItems: 'center',
							justifyContent: 'center',
							paddingVertical: 10,
							paddingHorizontal: 14,
							backgroundColor: isDark ? '#1f2937' : '#f1f5f9',
							borderRadius: 10,
							marginRight: 8,
						}}
					>
						<ShareIcon size={18} color={isDark ? '#93c5fd' : '#64748b'} />
					</AnimatedPressable>

					{/* Delete Button */}
					{onDelete && (
						<AnimatedPressable
							hapticOnPress
							onPress={(e) => {
								e.stopPropagation();
								Alert.alert('Delete bookmark', 'Are you sure?', [
									{ text: 'Cancel', style: 'cancel' },
									{ text: 'Delete', style: 'destructive', onPress: onDelete },
								]);
							}}
							style={{
								flexDirection: 'row',
								alignItems: 'center',
								justifyContent: 'center',
								paddingVertical: 10,
								paddingHorizontal: 14,
								backgroundColor: isDark ? '#991b1b' : '#fee2e2',
								borderRadius: 10,
							}}
						>
							<TrashIcon size={18} color={isDark ? '#fca5a5' : '#dc2626'} />
						</AnimatedPressable>
					)}
				</View>
				</View>
			</LinearGradient>
			</Pressable>
		</Animated.View>
	);
}

