const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Clock = () => <svg {...base} width={14} height={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
export const Search = () => <svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
export const Arrow = () => <svg {...base}><path d="M19 12H5m6-6-6 6 6 6" /></svg>;
export const Chevron = () => <svg {...base} width={18} height={18}><path d="m9 6 6 6-6 6" /></svg>;
export const Close = () => <svg {...base} width={14} height={14} strokeWidth={2.2}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const Home =() => <svg {...base} width={24} height={24}><path d="M4 11 12 4l8 7v9H4z" /><path d="M10 20v-6h4v6" /></svg>;
export const Book = () => <svg {...base} width={24} height={24}><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" /><path d="M5 16a4 4 0 0 1 4-4h10" /></svg>;
export const User = () => <svg {...base} width={24} height={24}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
