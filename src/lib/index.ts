// Barrel for @frc2064/ui v1.0
export * from './motion';
export { createTheme, type ThemePreference, type ThemeOptions, type ThemeStore } from './theme.svelte';
export { prepaint } from './prepaint';
export { initialsOf } from './initials';
export { isActive, type NavItem } from './nav';
export {
  MOBILE_BREAKPOINT,
  MOBILE_QUERY,
  NARROW_PHONE_QUERY,
  COARSE_POINTER_QUERY,
  createMediaQuery,
  phone,
  narrowPhone,
  coarsePointer,
  type ReactiveMediaQuery
} from './viewport';
export { trackPill } from './actions/pill';
export { focusTrap } from './actions/focusTrap';
export { inView, type InViewOptions } from './actions/inView';
export { toasts, type Toast as ToastMessage, type ToastType } from './toasts.svelte';
export {
  clampPercent,
  rangePosition,
  scalePoints,
  segmentShares,
  flowColor,
  isEmptyMetric,
  EMPTY_METRIC,
  type ScalePointsOptions,
  type ScaledPoint,
  type ScaledPointsResult
} from './viz';

// Shell & navigation
export { default as TeamWordmark } from './components/TeamWordmark.svelte';
export { default as SiteHeader } from './components/SiteHeader.svelte';
export { default as BottomNav } from './components/BottomNav.svelte';
export { default as PageHeader } from './components/PageHeader.svelte';
export { default as ScrollToTop } from './components/ScrollToTop.svelte';
export { default as ThemeToggle } from './components/ThemeToggle.svelte';
export { default as ThemePicker } from './components/ThemePicker.svelte';

// Surfaces & structure
export {
  default as Card,
  type CardVariant,
  type CardPadding,
  type CardTag
} from './components/Card.svelte';
export { default as LandscapeScene } from './components/LandscapeScene.svelte';
export { default as LandscapeBand } from './components/LandscapeBand.svelte';
export { default as LandscapeMark, type LandscapeVariant } from './components/LandscapeMark.svelte';
export { default as HeroBand, type HeroTone } from './components/HeroBand.svelte';
export {
  default as SectionHeader,
  type SectionActionVariant
} from './components/SectionHeader.svelte';
export { default as WavyDivider } from './components/WavyDivider.svelte';
export { default as EmptyState } from './components/EmptyState.svelte';

// Lists, grids & filtering
export { default as SegmentedToggle, type SegmentedOption } from './components/SegmentedToggle.svelte';
export { default as SegmentedList } from './components/SegmentedList.svelte';
export { default as SegmentedRow } from './components/SegmentedRow.svelte';
export { default as DataGrid, type DataGridColumn } from './components/DataGrid.svelte';
export { default as Directory } from './components/Directory.svelte';
export {
  default as FilterBar,
  type FilterOption,
  type FilterMobileOptionsMode
} from './components/FilterBar.svelte';
export { default as FilterPopover } from './components/FilterPopover.svelte';
export { default as FilterDrawer } from './components/FilterDrawer.svelte';
export { default as ActionMenu, type ActionMenuItem } from './components/ActionMenu.svelte';

// Metrics & data-viz
export { default as MetricTile, type MetricStatusTone } from './components/MetricTile.svelte';
export { default as ProgressTile, type ProgressTileTone } from './components/ProgressTile.svelte';
export { default as RingGauge, type RingGaugeTone } from './components/RingGauge.svelte';
export { default as RangeMeter, type RangeMeterTone } from './components/RangeMeter.svelte';
export {
  default as CapsuleBarChart,
  type CapsuleBarItem,
  type CapsuleBarTone,
  type CapsuleBarSecondaryTone
} from './components/CapsuleBarChart.svelte';
export { default as Sparkline, type SparklinePoint, type SparklineTone } from './components/Sparkline.svelte';
export { default as StatusTile, type StatusTileTone } from './components/StatusTile.svelte';
export { default as ProportionBar, type ProportionSegment } from './components/ProportionBar.svelte';

// Controls & forms
export { default as M3Input } from './components/M3Input.svelte';
export { default as M3Select, type SelectOption } from './components/M3Select.svelte';
export { default as M3Textarea } from './components/M3Textarea.svelte';
export { default as Switch, type SwitchSize } from './components/Switch.svelte';
export { default as Checkbox } from './components/Checkbox.svelte';
export { default as Fab } from './components/Fab.svelte';

// Feedback & overlays
export { default as StatusPill, type StatusTone, type StatusPillSize } from './components/StatusPill.svelte';
export { default as StatusText, type StatusTextMode } from './components/StatusText.svelte';
export { default as Banner, type BannerTone } from './components/Banner.svelte';
export { default as Avatar, type AvatarSize, type AvatarTone } from './components/Avatar.svelte';
export { default as CodeBlock } from './components/CodeBlock.svelte';
export { default as M3Modal } from './components/M3Modal.svelte';
export { default as M3Drawer, type DrawerSide } from './components/M3Drawer.svelte';
export { default as Toast } from './components/Toast.svelte';
