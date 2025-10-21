import { View } from 'react-native';
import { Skeleton } from '~/src/components/Skeleton';
import { useThemeColor } from '~/src/utils/theme';

export function SkeletonBookmarkCard() {
    const { isDark } = useThemeColor();
    return (
        <View style={{ marginBottom: 16, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: isDark ? '#1a2440' : '#e5eaf2' }}>
            {/* Image placeholder */}
            <Skeleton height={160} width={'100%'} />
            <View style={{ padding: 16 }}>
                {/* Title lines */}
                <Skeleton height={18} width={'80%'} style={{ marginBottom: 10 }} />
                <Skeleton height={14} width={'50%'} style={{ marginBottom: 14 }} />
                {/* Tag chips row */}
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                    <Skeleton height={24} width={64} borderRadius={12} />
                    <Skeleton height={24} width={56} borderRadius={12} />
                    <Skeleton height={24} width={72} borderRadius={12} />
                </View>
                {/* Action bar */}
                <View style={{ flexDirection: 'row' }}>
                    <Skeleton height={36} style={{ flex: 1, marginRight: 8 }} />
                    <Skeleton height={36} style={{ flex: 1, marginRight: 8 }} />
                    <Skeleton height={36} width={40} />
                </View>
            </View>
        </View>
    );
}


