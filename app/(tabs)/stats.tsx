import { View, Text, ScrollView } from 'react-native';
import { useMemo } from 'react';
import { useThemeColor } from '~/src/utils/theme';
import { useBookmarksStore } from '~/src/store/bookmarks';
import { computeSimpleStats, histogramByMonth, topTags, topDomains } from '~/src/utils/analytics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Skeleton } from '~/src/components/Skeleton';

function StatCard({ label, value, accent }: { label: string; value: string | number; accent: string }) {
	const { card, text, subtle, border, isDark } = useThemeColor();
	return (
		<View
			style={{
				backgroundColor: card,
				borderRadius: 16,
				padding: 16,
				borderWidth: 1,
				borderColor: border,
				flex: 1,
			}}
		>
			<Text style={{ color: subtle, fontSize: 12, fontWeight: '600' as any }}>{label.toUpperCase()}</Text>
			<Text style={{ color: text, fontSize: 24, fontWeight: '700' as any, marginTop: 8 }}>{String(value)}</Text>
			<View style={{ height: 4, borderRadius: 2, backgroundColor: isDark ? 'rgba(138,180,255,0.18)' : 'rgba(29,78,216,0.15)', marginTop: 12 }}>
				<View style={{ height: 4, borderRadius: 2, width: '100%', backgroundColor: accent }} />
			</View>
		</View>
	);
}

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
	const { primary, muted, text, subtle } = useThemeColor();
	const widthPct = max === 0 ? 0 : Math.max(Math.min((value / max) * 100, 100), 0);
	return (
		<View style={{ marginBottom: 10 }}>
			<View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
				<Text style={{ color: subtle, fontSize: 12 }}>{label}</Text>
				<Text style={{ color: subtle, fontSize: 12 }}>{value}</Text>
			</View>
			<View style={{ height: 8, backgroundColor: muted, borderRadius: 4, overflow: 'hidden', marginTop: 6 }}>
				<View style={{ width: `${widthPct}%`, height: 8, backgroundColor: primary }} />
			</View>
		</View>
	);
}

export default function StatsScreen() {
	const insets = useSafeAreaInsets();
	const { isDark, bg, text, subtle, primary, card, border } = useThemeColor();
    const bookmarks = useBookmarksStore((s) => s.bookmarks);
    const hasHydrated = useBookmarksStore((s) => s.hasHydrated);

	const simple = useMemo(() => computeSimpleStats(bookmarks), [bookmarks.length]);
	const months = useMemo(() => histogramByMonth(bookmarks, 8), [bookmarks.length]);
	const tags = useMemo(() => topTags(bookmarks, 6), [bookmarks.length]);
	const domains = useMemo(() => topDomains(bookmarks, 6), [bookmarks.length]);

	const maxMonth = useMemo(() => months.reduce((m, b) => Math.max(m, b.count), 0), [months]);

	return (
		<View style={{ flex: 1, backgroundColor: bg }}>
			<LinearGradient
				colors={isDark ? ['#0b1220', 'transparent'] : ['#eaf2ff', 'transparent']}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={{ paddingTop: insets.top + 20, paddingHorizontal: 16, paddingBottom: 12 }}
			>
				<Text style={{ color: text, fontSize: 28, fontWeight: '700' as any }}>Stats</Text>
				<Text style={{ color: isDark ? '#94a3b8' : '#64748b', marginTop: 4 }}>Your reading trends at a glance</Text>
			</LinearGradient>

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
                {!hasHydrated ? (
                    <View>
                        <View style={{ flexDirection: 'row', gap: 12 as any }}>
                            <Skeleton height={84} style={{ flex: 1 }} />
                            <Skeleton height={84} style={{ flex: 1 }} />
                        </View>
                        <View style={{ height: 12 }} />
                        <View style={{ flexDirection: 'row', gap: 12 as any }}>
                            <Skeleton height={84} style={{ flex: 1 }} />
                            <Skeleton height={84} style={{ flex: 1 }} />
                        </View>
                        <View style={{ height: 20 }} />
                        <Skeleton height={200} />
                        <View style={{ height: 20 }} />
                        <Skeleton height={180} />
                        <View style={{ height: 20 }} />
                        <Skeleton height={180} />
                    </View>
                ) : (
                <>
                    <Animated.View entering={FadeInDown.duration(240)}>
                        <View style={{ flexDirection: 'row', gap: 12 as any }}>
                            <StatCard label="Total" value={simple.total} accent={isDark ? '#8ab4ff' : '#1d4ed8'} />
                            <StatCard label="Favorites" value={simple.favorites} accent={isDark ? '#fca5a5' : '#ef4444'} />
                        </View>
                        <View style={{ height: 12 }} />
                        <View style={{ flexDirection: 'row', gap: 12 as any }}>
                            <StatCard label="Unique Tags" value={simple.uniqueTags} accent={isDark ? '#fcd34d' : '#f59e0b'} />
                            <StatCard label="This Month" value={simple.addedThisMonth} accent={isDark ? '#86efac' : '#10b981'} />
                        </View>
                    </Animated.View>

                    <View style={{ height: 20 }} />

                    {/* Monthly additions chart */}
                    <View style={{ backgroundColor: card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: border }}>
                        <Text style={{ color: text, fontWeight: '700' as any, marginBottom: 8 }}>Bookmarks per Month</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 140 }}>
                            {months.map((b, i) => {
                                const h = maxMonth === 0 ? 0 : Math.max((b.count / maxMonth) * 120, 2);
                                return (
                                    <View key={b.key} style={{ flex: 1, alignItems: 'center' }}>
                                        <View style={{ width: 16, height: h, backgroundColor: primary, borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
                                        <Text style={{ color: subtle, fontSize: 10, marginTop: 6 }}>{b.label}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>

                    <View style={{ height: 20 }} />

                    {/* Top Tags */}
                    <View style={{ backgroundColor: card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: border }}>
                        <Text style={{ color: text, fontWeight: '700' as any, marginBottom: 12 }}>Top Tags</Text>
                        {tags.length === 0 ? (
                            <Text style={{ color: subtle }}>No tags yet</Text>
                        ) : (
                            <View>
                                {tags.map((t) => (
                                    <Bar key={t.tag} value={t.count} max={tags[0].count} label={t.tag} />
                                ))}
                            </View>
                        )}
                    </View>

                    <View style={{ height: 20 }} />

                    {/* Top Domains */}
                    <View style={{ backgroundColor: card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: border }}>
                        <Text style={{ color: text, fontWeight: '700' as any, marginBottom: 12 }}>Top Domains</Text>
                        {domains.length === 0 ? (
                            <Text style={{ color: subtle }}>No domains yet</Text>
                        ) : (
                            <View>
                                {domains.map((d) => (
                                    <Bar key={d.domain} value={d.count} max={domains[0].count} label={d.domain} />
                                ))}
                            </View>
                        )}
                    </View>
                </>
                )}
            </ScrollView>
		</View>
	);
}


