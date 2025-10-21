import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { useThemeColor } from '~/src/utils/theme';

type SkeletonProps = {
    width?: number | string;
    height?: number | string;
    borderRadius?: number;
    style?: any;
};

export function Skeleton({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
    const { isDark } = useThemeColor();
    const shimmer = useSharedValue(0);

    useEffect(() => {
        shimmer.value = withRepeat(
            withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
            -1,
            true,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        const base = isDark ? '#111827' : '#e5e7eb';
        const glow = isDark ? '#1f2937' : '#f3f4f6';
        return {
            backgroundColor: base,
            overflow: 'hidden',
            position: 'relative',
        } as any;
    });

    const shimmerStyle = useAnimatedStyle(() => {
        return {
            position: 'absolute',
            left: '-30%',
            top: 0,
            bottom: 0,
            width: '60%',
            transform: [{ translateX: shimmer.value * 160 }],
            backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.5)',
        } as any;
    });

    return (
        <View style={[{ width, height, borderRadius, backgroundColor: isDark ? '#111827' : '#e5e7eb' }, style]}>
            <Animated.View style={[{ width: '100%', height: '100%', borderRadius }, animatedStyle]}>
                <Animated.View style={[shimmerStyle]} />
            </Animated.View>
        </View>
    );
}


