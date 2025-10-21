import { Bookmark } from '~/src/store/bookmarks';

export type MonthBucket = {
	key: string; // YYYY-MM
	label: string; // e.g., Oct
	year: number;
	month: number; // 0-11
	count: number;
};

export type SimpleStats = {
	total: number;
	favorites: number;
	uniqueTags: number;
	addedThisWeek: number;
	addedThisMonth: number;
};

export function computeSimpleStats(bookmarks: Bookmark[], now: Date = new Date()): SimpleStats {
	const total = bookmarks.length;
	let favorites = 0;
	const tagSet = new Set<string>();
	let addedThisWeek = 0;
	let addedThisMonth = 0;

	const weekAgo = new Date(now);
	weekAgo.setDate(now.getDate() - 7);
	const currentYear = now.getFullYear();
	const currentMonth = now.getMonth();

	for (const b of bookmarks) {
		if (b.isFavorite) favorites++;
		for (const t of b.tags) tagSet.add(t);
		const created = new Date(b.createdAt);
		if (created >= weekAgo) addedThisWeek++;
		if (created.getFullYear() === currentYear && created.getMonth() === currentMonth) addedThisMonth++;
	}

	return { total, favorites, uniqueTags: tagSet.size, addedThisWeek, addedThisMonth };
}

export function histogramByMonth(bookmarks: Bookmark[], numMonths = 12, now: Date = new Date()): MonthBucket[] {
	const buckets: MonthBucket[] = [];
	// Build buckets from oldest to newest over the last numMonths
	for (let i = numMonths - 1; i >= 0; i--) {
		const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
		const year = d.getFullYear();
		const month = d.getMonth();
		const key = `${year}-${String(month + 1).padStart(2, '0')}`;
		buckets.push({ key, label: monthShortName(month), year, month, count: 0 });
	}
	const byKey = new Map(buckets.map((b) => [b.key, b] as const));
	for (const b of bookmarks) {
		const d = new Date(b.createdAt);
		const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
		const bucket = byKey.get(key);
		if (bucket) bucket.count++;
	}
	return buckets;
}

export function topTags(bookmarks: Bookmark[], limit = 5): Array<{ tag: string; count: number }> {
	const counts = new Map<string, number>();
	for (const b of bookmarks) {
		for (const t of b.tags) counts.set(t, (counts.get(t) || 0) + 1);
	}
	return Array.from(counts.entries())
		.sort((a, b) => (a[1] === b[1] ? a[0].localeCompare(b[0]) : b[1] - a[1]))
		.slice(0, limit)
		.map(([tag, count]) => ({ tag, count }));
}

export function topDomains(bookmarks: Bookmark[], limit = 5): Array<{ domain: string; count: number }> {
	const counts = new Map<string, number>();
	for (const b of bookmarks) {
		const d = extractDomain(b.url);
		if (!d) continue;
		counts.set(d, (counts.get(d) || 0) + 1);
	}
	return Array.from(counts.entries())
		.sort((a, b) => (a[1] === b[1] ? a[0].localeCompare(b[0]) : b[1] - a[1]))
		.slice(0, limit)
		.map(([domain, count]) => ({ domain, count }));
}

export function extractDomain(url: string): string | null {
	try {
		const u = new URL(url);
		return u.hostname.replace(/^www\./, '');
	} catch {
		// Fallback for malformed URLs
		const match = url.match(/^[a-zA-Z]+:\/\/(?:www\.)?([^\/]+)/);
		return match ? match[1] : null;
	}
}

function monthShortName(monthIndex: number): string {
	return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][monthIndex] || '';
}


