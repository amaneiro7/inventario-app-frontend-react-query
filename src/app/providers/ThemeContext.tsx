import { createContext, useContext } from 'react'
import { type ResolvedTheme, type ThemePreference } from '@/shared/lib/theme/themeUtils'

export interface ThemeContextValue {
	theme: ThemePreference
	resolvedTheme: ResolvedTheme
	setTheme: (next: ThemePreference) => void
	toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error('useTheme debe usarse dentro de un ThemeProvider.')
	}
	return context
}
