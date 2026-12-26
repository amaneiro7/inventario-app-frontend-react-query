import { describe, expect, it } from 'vitest'
import {
	TicketPriorityEnum,
	TicketRoutingModeEnum,
	TicketTypeEnum,
	TicketVisibilityScopeEnum
} from '../../domain/ticket.enums'
import type { TicketTemplateDto } from '../../domain/ticketCatalog.types'
import {
	createInitialTicketFormState,
	extractEmployeeTicketDefaults,
	ticketCreateFormReducer
} from './ticketCreateFormReducer'

const sampleTemplate: TicketTemplateDto = {
	id: 'tpl-1',
	categoryId: 'cat-1',
	name: 'Falla de Laptop',
	ticketType: TicketTypeEnum.INCIDENT,
	defaultPriority: TicketPriorityEnum.HIGH,
	routingMode: TicketRoutingModeEnum.FIXED_UNIT,
	visibilityScope: TicketVisibilityScopeEnum.ALL_USERS,
	requiresDevice: true,
	requiresLocation: true,
	formSchema: [{ name: 'tag', label: 'Etiqueta', type: 'text' }]
}

describe('ticketCreateFormReducer', () => {
	it('extracts contactPhone, locationId and single assigned device from employee data', () => {
		const single = extractEmployeeTicketDefaults({
			extension: ['1234'],
			phone: ['0414-1234567'],
			locationId: 'loc-10',
			devices: [{ id: 'dev-1' }]
		})
		expect(single).toEqual({
			contactPhone: 'Ext. 1234 / 0414-1234567',
			locationId: 'loc-10',
			deviceId: 'dev-1'
		})

		const multiple = extractEmployeeTicketDefaults({
			extension: [],
			phone: ['0212-5550000'],
			locationId: 'loc-20',
			devices: [{ id: 'dev-1' }, { id: 'dev-2' }]
		})
		expect(multiple.deviceId).toBe('')
		expect(multiple.contactPhone).toBe('0212-5550000')
		expect(multiple.locationId).toBe('loc-20')
	})

	it('normalizes string extension/phone, avoids duplicate Ext. prefix, and supports contactPhone fallback', () => {
		expect(
			extractEmployeeTicketDefaults({
				extension: 'Ext. 4321',
				phone: '0414-0001122',
				locationId: 'loc-30'
			})
		).toEqual({
			contactPhone: 'Ext. 4321 / 0414-0001122',
			locationId: 'loc-30',
			deviceId: ''
		})

		expect(
			extractEmployeeTicketDefaults({
				extension: '  ',
				phone: [],
				contactPhone: '  0212-9998877  ',
				locationId: 'loc-31'
			})
		).toEqual({
			contactPhone: '0212-9998877',
			locationId: 'loc-31',
			deviceId: ''
		})
	})

	it('prefills defaults on template selection without overwriting dirty edits', () => {
		let state = createInitialTicketFormState()
		state = ticketCreateFormReducer(state, {
			type: 'selectTemplate',
			payload: {
				areaName: 'TI',
				categoryName: 'Hardware',
				template: sampleTemplate,
				defaults: { contactPhone: 'Ext. 100', locationId: 'loc-1', deviceId: 'dev-9' }
			}
		})

		expect(state.formData.priority).toBe(TicketPriorityEnum.HIGH)
		expect(state.formData.contactPhone).toBe('Ext. 100')
		expect(state.formData.locationId).toBe('loc-1')
		expect(state.formData.deviceId).toBe('dev-9')
		expect(state.formData.customFields).toEqual({ tag: '' })

		state = ticketCreateFormReducer(state, {
			type: 'setField',
			payload: { field: 'contactPhone', value: '0412-9999999' }
		})
		expect(state.dirty.contactPhone).toBe(true)

		state = ticketCreateFormReducer(state, {
			type: 'selectTemplate',
			payload: {
				areaName: 'TI',
				categoryName: 'Hardware',
				template: sampleTemplate,
				defaults: { contactPhone: 'Ext. 200', locationId: 'loc-2', deviceId: 'dev-2' }
			}
		})
		expect(state.formData.contactPhone).toBe('0412-9999999')
	})

	it('validates title and description inline on setField', () => {
		let state = createInitialTicketFormState()
		state = ticketCreateFormReducer(state, {
			type: 'setField',
			payload: { field: 'title', value: 'ab' }
		})
		expect(state.errors.title).toMatch(/al menos 3/i)

		state = ticketCreateFormReducer(state, {
			type: 'setField',
			payload: { field: 'title', value: 'Laptop no enciende' }
		})
		expect(state.errors.title).toBe('')
	})
})
