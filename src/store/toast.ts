import { create } from 'zustand';

export type ToastType = 'info' | 'success' | 'error';

export type ToastAction = {
	label: string;
	onPress: () => void;
};

export type ToastItem = {
	id: number;
	message: string;
	type?: ToastType;
	action?: ToastAction;
	durationMs?: number;
};

type ToastState = {
	toasts: ToastItem[];
	show: (input: Omit<ToastItem, 'id'>) => number;
	hide: (id: number) => void;
	clear: () => void;
};

let nextId = 1;

export const useToastStore = create<ToastState>()((set, get) => ({
	toasts: [],
	show: (input) => {
		const id = nextId++;
		const item: ToastItem = { id, ...input };
		set({ toasts: [item, ...get().toasts].slice(0, 3) });
		return id;
	},
	hide: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
	clear: () => set({ toasts: [] }),
}));

export function useToast() {
	const show = useToastStore((s) => s.show);
	const hide = useToastStore((s) => s.hide);
	const clear = useToastStore((s) => s.clear);
	return { show, hide, clear };
}


