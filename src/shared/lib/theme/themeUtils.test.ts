import { describe, expect, it } from 'vitest'
import {
	getToggledTheme,
	isPublicOnlyRoute,
	parseThemePreference,
	resolveAuthenticatedTheme,
	resolveTheme
} from './themeUtils'

describe('themeUtils', () => {
	describe('parseThemePreference', () => {
		it('acepta valores válidos de preferencia de tema', () => {
			expect(parseThemePreference('light')).toBe('light')
			expect(parseThemePreference('dark')).toBe('dark')
			expect(parseThemePreference('system')).toBe('system')
		})

		it('retorna "light" ante valores inválidos o nulos', () => {
			expect(parseThemePreference(null)).toBe('light')
			expect(parseThemePreference(undefined)).toBe('light')
			expect(parseThemePreference('sepia')).toBe('light')
			expect(parseThemePreference(123)).toBe('light')
		})
	})

	describe('resolveTheme', () => {
		it('respeta preferencias explícitas sin depender del sistema', () => {
			expect(resolveTheme('light', true)).toBe('light')
			expect(resolveTheme('dark', false)).toBe('dark')
		})

		it('resuelve "system" usando el modo del sistema operativo', () => {
			expect(resolveTheme('system', true)).toBe('dark')
			expect(resolveTheme('system', false)).toBe('light')
		})
	})

	describe('getToggledTheme', () => {
		it('alterna correctamente entre claro y oscuro', () => {
			expect(getToggledTheme('light')).toBe('dark')
			expect(getToggledTheme('dark')).toBe('light')
		})
	})

	describe('isPublicOnlyRoute', () => {
		it('identifica rutas públicas donde el modo oscuro debe quedar deshabilitado', () => {
			expect(isPublicOnlyRoute('/login')).toBe(true)
			expect(isPublicOnlyRoute('/login/reset')).toBe(true)
			expect(isPublicOnlyRoute('/payment-schedules')).toBe(true)
			expect(isPublicOnlyRoute('/employee-signature')).toBe(true)
			expect(isPublicOnlyRoute('/')).toBe(false)
			expect(isPublicOnlyRoute('/list/computer')).toBe(false)
		})
	})

	describe('resolveAuthenticatedTheme', () => {
		it('fuerza modo claro cuando no hay sesión iniciada', () => {
			expect(resolveAuthenticatedTheme('dark', true, false)).toBe('light')
			expect(resolveAuthenticatedTheme('system', true, false)).toBe('light')
			expect(resolveAuthenticatedTheme('light', false, false)).toBe('light')
		})

		it('respeta la preferencia guardada cuando el usuario está autenticado', () => {
			expect(resolveAuthenticatedTheme('dark', false, true)).toBe('dark')
			expect(resolveAuthenticatedTheme('system', true, true)).toBe('dark')
			expect(resolveAuthenticatedTheme('system', false, true)).toBe('light')
		})
	})
})
