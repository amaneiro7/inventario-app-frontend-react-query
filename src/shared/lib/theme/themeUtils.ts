export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'srvsoporte-theme-v1'

const PUBLIC_ONLY_PREFIXES = ['/login', '/payment-schedules', '/employee-signature'] as const

/**
 * Returns `true` for public routes where dark mode should stay disabled before authentication.
 */
export function isPublicOnlyRoute(pathname: string): boolean {
	return PUBLIC_ONLY_PREFIXES.some(
		prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
	)
}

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
 * Forces light mode when there is no authenticated session while preserving the saved preference.
 */
export function resolveAuthenticatedTheme(
	preference: ThemePreference,
	systemPrefersDark: boolean,
	isAuthenticated: boolean
): ResolvedTheme {
	if (!isAuthenticated) {
		return 'light'
	}
	return resolveTheme(preference, systemPrefersDark)
}

/**
 * Computes the next explicit theme when toggling from a resolved light/dark state.
 */
export function getToggledTheme(resolvedTheme: ResolvedTheme): 'light' | 'dark' {
	return resolvedTheme === 'light' ? 'dark' : 'light'
}
