import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { z } from 'zod';

export const CollectionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  color: z.string().optional().nullable(), // optional accent
  image: z.string().url().optional().nullable(), // optional user image URL
  createdAt: z.string(),
});
export type Collection = z.infer<typeof CollectionSchema>;

type CollectionsState = {
  collections: Collection[];
  hasHydrated: boolean;
  addCollection: (input: { name: string; color?: string | null; image?: string | null }) => Collection;
  editCollection: (id: string, updates: Partial<Omit<Collection, 'id' | 'createdAt'>>) => void;
  removeCollection: (id: string) => void;
  clearAllCollections: () => void;
};

export const useCollectionsStore = create<CollectionsState>()(
  persist(
    (set, get) => ({
      collections: [],
      hasHydrated: false,
      addCollection: ({ name, color, image }) => {
        const c: Collection = {
          id: String(uuid.v4()),
          name: name.trim(),
          color: color || null,
          image: image || null,
          createdAt: new Date().toISOString(),
        };
        set({ collections: [c, ...get().collections] });
        return c;
      },
      editCollection: (id, updates) => {
        set({ collections: get().collections.map((c) => (c.id === id ? { ...c, ...updates } : c)) });
      },
      removeCollection: (id) => {
        set({ collections: get().collections.filter((c) => c.id !== id) });
      },
      clearAllCollections: () => set({ collections: [] }),
    }),
    {
      name: 'collections-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// Mark hydration completion similar to bookmarks store
(useCollectionsStore as any).persist?.onFinishHydration?.(() => {
  useCollectionsStore.setState({ hasHydrated: true });
});
if ((useCollectionsStore as any).persist?.hasHydrated?.()) {
  useCollectionsStore.setState({ hasHydrated: true });
}


