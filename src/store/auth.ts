import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type AuthState = {
	isAuthenticated: boolean;
	userEmail: string | null;
	// Actions
	login: (email: string) => void;
	logout: () => void;
};

export const useAuthStore = create<AuthState>()(
	persist(
		(set) => ({
			isAuthenticated: false,
			userEmail: null,
			// Login sets the user as authenticated
			login: (email) => set({ isAuthenticated: true, userEmail: email }),
			// Logout clears authentication state
			logout: () => set({ isAuthenticated: false, userEmail: null }),
		}),
		{
			name: 'auth-store',
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);

