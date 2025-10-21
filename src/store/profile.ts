import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Profile = {
	displayName: string;
	email?: string | null;
	avatarUri?: string | null;
};

type ProfileState = {
	profile: Profile;
	updateProfile: (updates: Partial<Profile>) => void;
	resetProfile: () => void;
};

export const useProfileStore = create<ProfileState>()(
	persist(
		(set, get) => ({
			profile: { displayName: 'Your Name', email: null, avatarUri: null },
			updateProfile: (updates) => set({ profile: { ...get().profile, ...updates } }),
			// Reset profile to default values
			resetProfile: () => set({ profile: { displayName: 'Your Name', email: null, avatarUri: null } }),
		}),
		{
			name: 'profile-store',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);

