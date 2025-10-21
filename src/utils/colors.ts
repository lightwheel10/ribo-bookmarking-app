const DEFAULT_PALETTE = ['#1d4ed8', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#14b8a6'];

export function pickAccentFromName(name: string, palette: string[] = DEFAULT_PALETTE): string {
	let hash = 0;
	for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
	const idx = hash % palette.length;
	return palette[idx];
}

export function withAlpha(hex: string, alpha: number): string {
	const { r, g, b } = hexToRgb(hex);
	const a = Math.max(0, Math.min(1, alpha));
	return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
	let h = hex.trim();
	if (h[0] === '#') h = h.slice(1);
	if (h.length === 3) {
		const r = parseInt(h[0] + h[0], 16);
		const g = parseInt(h[1] + h[1], 16);
		const b = parseInt(h[2] + h[2], 16);
		return { r, g, b };
	}
	const r = parseInt(h.slice(0, 2), 16);
	const g = parseInt(h.slice(2, 4), 16);
	const b = parseInt(h.slice(4, 6), 16);
	return { r, g, b };
}


