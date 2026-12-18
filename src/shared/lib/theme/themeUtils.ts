export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'srvsoporte-theme-v1'

/**
 * Validates and normalizes an unknown value into a supported `ThemePreference`.
 */
export function parseThemePreference(value: unknown): ThemePreference {
	if (value === 'light' || value === 'dark' || value === 'system') {
		return value
	}
	return 'light'
}

/**
 * Resolves a user preference (`light`, `dark`, or `system`) against the OS setting.
 */
export function resolveTheme(
	preference: ThemePreference,
	systemPrefersDark: boolean
): ResolvedTheme {
	if (preference === 'system') {
		return systemPrefersDark ? 'dark' : 'light'
	}
	return preference
}

/**
 * Computes the next explicit theme when toggling from a resolved light/dark state.
 */
export function getToggledTheme(resolvedTheme: ResolvedTheme): 'light' | 'dark' {
	return resolvedTheme === 'light' ? 'dark' : 'light'
}
