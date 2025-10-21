import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Bookmark } from '~/src/store/bookmarks';

export async function exportBookmarks(bookmarks: Bookmark[]) {
    const content = JSON.stringify({ bookmarks }, null, 2);
    // Use the legacy API with proper file path
    const fileName = `bookmarks-export-${Date.now()}.json`;
    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    
    // Write file using legacy API (encoding is a string in legacy API)
    await FileSystem.writeAsStringAsync(fileUri, content, { encoding: 'utf8' as any });
    
	const canShare = await Sharing.isAvailableAsync();
	if (canShare) {
		await Sharing.shareAsync(fileUri, { dialogTitle: 'Export bookmarks' });
	}
	return fileUri;
}

export async function importBookmarksFromUri(uri: string): Promise<Bookmark[]> {
	// Use the legacy API (encoding is a string in legacy API)
	const content = await FileSystem.readAsStringAsync(uri, { encoding: 'utf8' as any });
	const json = JSON.parse(content);
	if (!json || !Array.isArray(json.bookmarks)) return [];
	return json.bookmarks as Bookmark[];
}

export async function tryFetchTitleFromUrl(url: string): Promise<string | null> {
	try {
		const res = await fetch(url, { method: 'GET' });
		const html = await res.text();
		const match = html.match(/<title>([^<]+)<\/title>/i);
		return match?.[1]?.trim() || null;
	} catch {
		return null;
	}
}

export async function tryFetchPreviewImage(url: string): Promise<string | null> {
	try {
		// Try to fetch the page HTML
		const res = await fetch(url, { 
			method: 'GET',
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
			},
		});
		
		if (!res.ok) {
			console.log(`[Image Fetch] Failed to fetch ${url}: ${res.status}`);
			return null;
		}
		
		const html = await res.text();
		
		// Try multiple meta tag patterns for og:image and twitter:image
		const ogImage = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i);
		const ogImageAlt = html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["'][^>]*>/i);
		const twitterImage = html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["'][^>]*>/i);
		const twitterImageAlt = html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["'][^>]*>/i);
		
		const imageUrl = ogImage?.[1] || ogImageAlt?.[1] || twitterImage?.[1] || twitterImageAlt?.[1];
		
		if (imageUrl) {
			// Validate that it's a proper image URL (not a tiny favicon)
			const isValidImage = !imageUrl.includes('favicon') && 
			                     !imageUrl.includes('icon') &&
			                     !imageUrl.endsWith('.ico');
			
			if (isValidImage) {
				console.log(`[Image Fetch] ✅ Found quality image for ${url}`);
				return imageUrl;
			}
		}
		
		console.log(`[Image Fetch] ⚠️ No quality preview image found for ${url}`);
		return null;
		
	} catch (error) {
		console.log(`[Image Fetch] ❌ Error fetching ${url}:`, error);
		return null;
	}
}

