export type NavigationLayoutMode = 'glpi' | 'legacy'

export const resolveNavigationLayout = (rawValue?: string): NavigationLayoutMode => {
	return rawValue?.trim().toLowerCase() === 'legacy' ? 'legacy' : 'glpi'
}

export const NAVIGATION_LAYOUT: NavigationLayoutMode = resolveNavigationLayout(
	import.meta.env.VITE_NAV_LAYOUT
)

export const isLegacyNavigationLayout = (mode: NavigationLayoutMode = NAVIGATION_LAYOUT): boolean =>
	mode === 'legacy'
