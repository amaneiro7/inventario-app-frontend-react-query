import { type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
	applyThemeToDocument,
	getSystemPrefersDark,
	readStoredThemePreference,
	writeStoredThemePreference
} from '@/shared/lib/theme/applyTheme'
import {
	getToggledTheme,
	parseThemePreference,
	resolveAuthenticatedTheme,
	THEME_STORAGE_KEY,
	type ThemePreference
} from '@/shared/lib/theme/themeUtils'
import { AuthContext } from './AuthContext'
import { ThemeContext, type ThemeContextValue } from './ThemeContext'

export function ThemeProvider({ children }: PropsWithChildren) {
	const { auth } = useContext(AuthContext)
	const isAuthenticated = Boolean(auth?.isLogged)

	const [theme, setThemeState] = useState<ThemePreference>(() => readStoredThemePreference())
	const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => getSystemPrefersDark())

	const resolvedTheme = useMemo(
		() => resolveAuthenticatedTheme(theme, systemPrefersDark, isAuthenticated),
		[theme, systemPrefersDark, isAuthenticated]
	)

	useEffect(() => {
		applyThemeToDocument(resolvedTheme)
	}, [resolvedTheme])

	useEffect(() => {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
			return
		}
		const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
		const handleMediaChange = (event: MediaQueryListEvent) => {
			setSystemPrefersDark(event.matches)
		}
		mediaQuery.addEventListener('change', handleMediaChange)
		return () => {
			mediaQuery.removeEventListener('change', handleMediaChange)
		}
	}, [])

	useEffect(() => {
		if (typeof window === 'undefined') return
		const handleStorage = (event: StorageEvent) => {
			if (event.key === THEME_STORAGE_KEY) {
				setThemeState(parseThemePreference(event.newValue))
			}
		}
		window.addEventListener('storage', handleStorage)
		return () => {
			window.removeEventListener('storage', handleStorage)
		}
	}, [])

	const setTheme = useCallback((next: ThemePreference) => {
		setThemeState(next)
		writeStoredThemePreference(next)
	}, [])

	const toggleTheme = useCallback(() => {
		const next = getToggledTheme(resolvedTheme)
		setTheme(next)
	}, [resolvedTheme, setTheme])

	const value = useMemo<ThemeContextValue>(
		() => ({
			theme,
			resolvedTheme,
			setTheme,
			toggleTheme
		}),
		[theme, resolvedTheme, setTheme, toggleTheme]
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
