import {
	isPublicOnlyRoute,
	parseThemePreference,
	type ResolvedTheme,
	resolveTheme,
	THEME_STORAGE_KEY,
	type ThemePreference
} from './themeUtils'

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'

export function readStoredThemePreference(): ThemePreference {
	if (typeof window === 'undefined') {
		return 'light'
	}
	try {
		return parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY))
	} catch {
		return 'light'
	}
}

export function writeStoredThemePreference(preference: ThemePreference): void {
	if (typeof window === 'undefined') return
	try {
		window.localStorage.setItem(THEME_STORAGE_KEY, preference)
	} catch {
		// Ignorar errores de almacenamiento o modo privado
	}
}

export function getSystemPrefersDark(): boolean {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
		return false
	}
	return window.matchMedia(DARK_MEDIA_QUERY).matches
}

export function applyThemeToDocument(resolved: ResolvedTheme): void {
	if (typeof document === 'undefined') return
	const root = document.documentElement
	root.classList.toggle('dark', resolved === 'dark')
	root.style.colorScheme = resolved
}

export function initializeTheme(): ResolvedTheme {
	if (typeof window !== 'undefined' && isPublicOnlyRoute(window.location.pathname)) {
		applyThemeToDocument('light')
		return 'light'
	}
	const preference = readStoredThemePreference()
	const resolved = resolveTheme(preference, getSystemPrefersDark())
	applyThemeToDocument(resolved)
	return resolved
}
