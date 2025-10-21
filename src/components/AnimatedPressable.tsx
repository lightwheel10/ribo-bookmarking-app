import Animated, { useSharedValue, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import { Pressable, PressableProps } from 'react-native';
import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';

type Props = PressableProps & { scaleTo?: number; hapticOnPress?: boolean };

export function AnimatedPressable({ scaleTo = 0.96, style, onPressIn, onPressOut, onPress, hapticOnPress, ...rest }: Props) {
	const scale = useSharedValue(1);
	const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

	const handleIn = useCallback<NonNullable<PressableProps['onPressIn']>>((e) => {
		scale.value = withTiming(scaleTo, { duration: 100 });
		onPressIn?.(e);
	}, [onPressIn, scaleTo]);

	const handleOut = useCallback<NonNullable<PressableProps['onPressOut']>>((e) => {
		scale.value = withTiming(1, { duration: 120 });
		onPressOut?.(e);
	}, [onPressOut]);

	const handlePress = useCallback<NonNullable<PressableProps['onPress']>>(
		(e) => {
			if (hapticOnPress) Haptics.selectionAsync();
			onPress?.(e);
		},
		[onPress, hapticOnPress],
	);

	return (
		<Animated.View style={[animStyle, style as any]}>
			<Pressable onPressIn={handleIn} onPressOut={handleOut} onPress={handlePress} {...rest} />
		</Animated.View>
	);
}

