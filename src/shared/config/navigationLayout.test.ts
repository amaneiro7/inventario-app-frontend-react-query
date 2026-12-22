import { describe, expect, it } from 'vitest'
import { isLegacyNavigationLayout, resolveNavigationLayout } from './navigationLayout'

describe('navigationLayout feature flag', () => {
	it('usa glpi por defecto cuando no está definido o tiene valores desconocidos', () => {
		expect(resolveNavigationLayout(undefined)).toBe('glpi')
		expect(resolveNavigationLayout('')).toBe('glpi')
		expect(resolveNavigationLayout('glpi')).toBe('glpi')
		expect(resolveNavigationLayout('otro')).toBe('glpi')
		expect(isLegacyNavigationLayout('glpi')).toBe(false)
	})

	it('activa legacy cuando VITE_NAV_LAYOUT es legacy sin importar mayúsculas o espacios', () => {
		expect(resolveNavigationLayout('legacy')).toBe('legacy')
		expect(resolveNavigationLayout('  LEGACY ')).toBe('legacy')
		expect(isLegacyNavigationLayout('legacy')).toBe(true)
	})
})
