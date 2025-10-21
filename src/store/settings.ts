import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';
export type SortBy = 'date' | 'title';
export type SortDirection = 'asc' | 'desc';
export type LayoutMode = 'list' | 'grid' | 'masonry';

type SettingsState = {
	// Theme
	themeMode: ThemeMode;
	setThemeMode: (mode: ThemeMode) => void;

	// Hydration
	hasHydrated: boolean;

	// Sorting & Filters (persisted)
	sortBy: SortBy;
	sortDirection: SortDirection;
	favoritesOnly: boolean;
	hasImageOnly: boolean;
	activeTags: string[]; // when empty => no tag filtering
	activeCollectionId: string | null;

	// Layout
	layoutMode: LayoutMode;

	setSort: (by: SortBy, direction: SortDirection) => void;
	toggleFavoritesOnly: () => void;
	toggleHasImageOnly: () => void;
	setActiveTags: (tags: string[]) => void;
	clearFilters: () => void;
	setLayoutMode: (mode: LayoutMode) => void;
	setActiveCollectionId: (id: string | null) => void;
};

export const useSettingsStore = create<SettingsState>()(
	persist(
		(set, get) => ({
			themeMode: 'system',
			setThemeMode: (mode) => set({ themeMode: mode }),
			hasHydrated: false,

			// defaults
			sortBy: 'date',
			sortDirection: 'desc',
			favoritesOnly: false,
			hasImageOnly: false,
			activeTags: [],
			activeCollectionId: null,
			layoutMode: 'list',

			setSort: (by, direction) => set({ sortBy: by, sortDirection: direction }),
			toggleFavoritesOnly: () => set({ favoritesOnly: !get().favoritesOnly }),
			toggleHasImageOnly: () => set({ hasImageOnly: !get().hasImageOnly }),
			setActiveTags: (tags) => set({ activeTags: Array.from(new Set(tags)) }),
			clearFilters: () => set({ favoritesOnly: false, hasImageOnly: false, activeTags: [], activeCollectionId: null }),
			setLayoutMode: (mode) => set({ layoutMode: mode }),
			setActiveCollectionId: (id) => set({ activeCollectionId: id }),
		}),
		{
			name: 'settings-store',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);

// Mark settings hydration completion
(useSettingsStore as any).persist?.onFinishHydration?.(() => {
    useSettingsStore.setState({ hasHydrated: true });
});
if ((useSettingsStore as any).persist?.hasHydrated?.()) {
    useSettingsStore.setState({ hasHydrated: true });
}

