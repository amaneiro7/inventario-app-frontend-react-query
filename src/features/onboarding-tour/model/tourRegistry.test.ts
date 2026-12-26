import { beforeEach, describe, expect, it } from 'vitest'
import {
	filterAvailableTourSteps,
	hasSeenWelcomeTour,
	markWelcomeTourSeen,
	resolveContextualTourId,
	TOUR_DEFINITIONS
} from './tourRegistry'

function createMemoryStorage() {
	const store = new Map<string, string>()
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value)
		},
		removeItem: (key: string) => {
			store.delete(key)
		},
		clear: () => {
			store.clear()
		}
	}
}

describe('tourRegistry', () => {
	beforeEach(() => {
		const storage = createMemoryStorage()
		Object.defineProperty(globalThis, 'localStorage', {
			value: storage,
			configurable: true,
			writable: true
		})
	})

	it('resuelve el tour contextual según la ruta actual', () => {
		expect(resolveContextualTourId('/todos')).toBe('todos')
		expect(resolveContextualTourId('/todos?tab=batches')).toBe('todos')
		expect(resolveContextualTourId('/software')).toBe('software')
		expect(resolveContextualTourId('/software?tab=profiles')).toBe('software')
		expect(resolveContextualTourId('/list/computer')).toBe('devices-list')
		expect(resolveContextualTourId('/list/parts')).toBe('devices-list')
		expect(resolveContextualTourId('/organization')).toBe('organization')
		expect(resolveContextualTourId('/explorer/locations')).toBe('location-explorer')
		expect(resolveContextualTourId('/form/device/add')).toBe('device-form')
		expect(resolveContextualTourId('/form/device/edit/123')).toBe('device-form')
		expect(resolveContextualTourId('/knowledge-base')).toBe('knowledge-base')
		expect(resolveContextualTourId('/list/history')).toBe('history')
		expect(resolveContextualTourId('/list/usuarios?isStillWorking=true')).toBe('employees-list')
		expect(resolveContextualTourId('/device/dev-123')).toBe('device-detail')
		expect(resolveContextualTourId('/list/shipment')).toBe('shipments-list')
		expect(resolveContextualTourId('/list/location')).toBe('locations-list')
		expect(resolveContextualTourId('/list/catalogs?tab=brand')).toBe('catalogs')
		expect(resolveContextualTourId('/monitoring/location')).toBe('monitoring')
		expect(resolveContextualTourId('/monitoring/device')).toBe('monitoring')
		expect(resolveContextualTourId('/audit')).toBe('audit')
		expect(resolveContextualTourId('/employee/emp-1')).toBe('employee-detail')
		expect(resolveContextualTourId('/location/loc-1')).toBe('location-detail')
		expect(resolveContextualTourId('/tickets')).toBe('tickets-console')
		expect(resolveContextualTourId('/tickets?tab=dashboard')).toBe('tickets-console')
		expect(resolveContextualTourId('/portal')).toBe('portal-tickets')
		expect(resolveContextualTourId('/')).toBe('welcome')
	})

	it('filtra pasos cuyo selector no existe en el DOM manteniendo pasos introductorios', () => {
		const fakeEl = {} as Element
		const filtered = filterAvailableTourSteps(TOUR_DEFINITIONS.todos.steps, selector => {
			if (selector === '[data-tour="todo-kpis"]' || selector === '[data-tour="todo-tabs"]') {
				return fakeEl
			}
			return null
		})

		expect(filtered.map(step => step.element)).toEqual([
			undefined,
			'[data-tour="todo-kpis"]',
			'[data-tour="todo-tabs"]'
		])
	})

	it('persiste si el usuario ya completó o cerró el recorrido de bienvenida', () => {
		expect(hasSeenWelcomeTour('user-1')).toBe(false)
		markWelcomeTourSeen('user-1')
		expect(hasSeenWelcomeTour('user-1')).toBe(true)
		expect(hasSeenWelcomeTour('user-2')).toBe(false)
	})

	it('define un selector element en todos los pasos del tour del modal ticket-create-form', () => {
		const steps = TOUR_DEFINITIONS['ticket-create-form'].steps
		expect(steps.length).toBeGreaterThan(0)
		for (const step of steps) {
			expect(typeof step.element).toBe('string')
			expect(step.element?.trim().length).toBeGreaterThan(0)
		}
	})
})
