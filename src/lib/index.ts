// Barrel. Every task that adds a component appends its export here.
export * from './motion';
export { createTheme, type ThemePreference, type ThemeOptions, type ThemeStore } from './theme.svelte';
export { prepaint } from './prepaint';
export { default as M3Modal } from './components/M3Modal.svelte';
export { default as M3Drawer } from './components/M3Drawer.svelte';
export { default as M3Input } from './components/M3Input.svelte';
export { default as M3Select } from './components/M3Select.svelte';
export { default as PageHeader } from './components/PageHeader.svelte';
export { default as ScrollToTop } from './components/ScrollToTop.svelte';
export { initialsOf } from './initials';
export { default as SegmentedToggle, type SegmentedOption } from './components/SegmentedToggle.svelte';
export { trackPill } from './actions/pill';
export { default as Toast } from './components/Toast.svelte';
export { toasts, type Toast as ToastMessage, type ToastType } from './toasts.svelte';
export { default as SiteHeader } from './components/SiteHeader.svelte';
export { default as BottomNav } from './components/BottomNav.svelte';
export { isActive, type NavItem } from './nav';
