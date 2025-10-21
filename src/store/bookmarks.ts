import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { z } from 'zod';

export const BookmarkSchema = z.object({
	id: z.string(),
	url: z.string().url(),
	title: z.string().min(1).optional().nullable(),
	image: z.string().url().optional().nullable(),
	isFavorite: z.boolean().default(false),
	tags: z.array(z.string()).default([]),
  collectionId: z.string().optional().nullable(),
	createdAt: z.string(),
});
export type Bookmark = z.infer<typeof BookmarkSchema>;

type BookmarksState = {
	bookmarks: Bookmark[];
    hasHydrated: boolean;
  addBookmark: (input: { url: string; title?: string | null; image?: string | null; tags?: string[]; collectionId?: string | null }) => Bookmark | null;
	editBookmark: (id: string, updates: Partial<Omit<Bookmark, 'id' | 'createdAt'>>) => void;
	removeBookmark: (id: string) => void;
	clearAll: () => void;
  importMany: (incoming: Bookmark[], strategy?: 'merge' | 'replace') => void;
  toggleFavorite: (id: string) => void;
  detachCollection: (collectionId: string) => void;
};

export const useBookmarksStore = create<BookmarksState>()(
	persist(
		(set, get) => ({
            bookmarks: [],
            hasHydrated: false,
      addBookmark: ({ url, title, image, tags, collectionId }) => {
				try {
					const parsedUrl = z.string().url().parse(url.trim());
					const newBookmark: Bookmark = {
						id: String(uuid.v4()),
						url: parsedUrl,
						title: title?.trim() || null,
						image: image || null,
						isFavorite: false,
						tags: (tags || []).map((t) => t.trim()).filter(Boolean),
            collectionId: collectionId || null,
						createdAt: new Date().toISOString(),
					};
					set({ bookmarks: [newBookmark, ...get().bookmarks] });
					return newBookmark;
				} catch {
					return null;
				}
			},
			editBookmark: (id, updates) => {
				set({
					bookmarks: get().bookmarks.map((b) => (b.id === id ? { ...b, ...updates } : b)),
				});
			},
			removeBookmark: (id) => {
				set({ bookmarks: get().bookmarks.filter((b) => b.id !== id) });
			},
			clearAll: () => set({ bookmarks: [] }),
			importMany: (incoming, strategy = 'merge') => {
				const parsed: Bookmark[] = [];
				for (const raw of incoming) {
					const result = BookmarkSchema.safeParse(raw);
					if (result.success) parsed.push(result.data);
				}
				if (strategy === 'replace') {
					set({ bookmarks: parsed });
					return;
				}
				const byId = new Map<string, Bookmark>();
				for (const b of get().bookmarks) byId.set(b.id, b);
				for (const b of parsed) byId.set(b.id, b);
				set({ bookmarks: Array.from(byId.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) });
			},
			toggleFavorite: (id) => {
				set({
					bookmarks: get().bookmarks.map((b) => (b.id === id ? { ...b, isFavorite: !b.isFavorite } : b)),
				});
			},
      detachCollection: (collectionId) => {
        set({ bookmarks: get().bookmarks.map((b) => (b.collectionId === collectionId ? { ...b, collectionId: null } : b)) });
      },
		}),
		{
			name: 'bookmarks-store',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);

// Mark hydration completion using persist helpers
// Note: The 'persist' plugin adds helpers onto the store instance
(useBookmarksStore as any).persist?.onFinishHydration?.(() => {
    useBookmarksStore.setState({ hasHydrated: true });
});

// If hydration already finished before this module loaded, mark it
if ((useBookmarksStore as any).persist?.hasHydrated?.()) {
    useBookmarksStore.setState({ hasHydrated: true });
}

export function parseTags(input: string): string[] {
	return input
		.split(',')
		.map((t) => t.trim())
		.filter(Boolean);
}

