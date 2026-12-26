import { describe, expect, it, vi } from 'vitest'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketFormFieldSchema } from '@/entities/ticket/domain/ticketCatalog.types'

vi.mock('@/entities/ticket/infra/useTicketQueries', () => ({
	useSubmitTicketCsat: () => ({ mutateAsync: vi.fn(), isPending: false })
}))

import { isTicketCsatEligible } from './TicketCsatCard'
import {
	buildInitialCustomFields,
	validateTicketCustomFields
} from './TicketDynamicFormFields'

describe('TicketDynamicFormFields helpers', () => {
	const schema: TicketFormFieldSchema[] = [
		{ name: 'system', label: 'Sistema', type: 'text', required: true },
		{ name: 'usersCount', label: 'Usuarios', type: 'number', min: 1, max: 10 },
		{
			name: 'modules',
			label: 'Módulos',
			type: 'multiselect',
			required: true,
			options: ['Ventas', 'Caja']
		},
		{ name: 'urgentAck', label: 'Confirmación', type: 'boolean', defaultValue: true }
	]

	it('builds initial values respecting defaultValue and field types', () => {
		expect(buildInitialCustomFields(schema)).toEqual({
			system: '',
			usersCount: '',
			modules: [],
			urgentAck: true
		})
	})

	it('validates required fields and numeric bounds', () => {
		const errors = validateTicketCustomFields(schema, {
			system: '   ',
			usersCount: 25,
			modules: [],
			urgentAck: true
		})
		expect(errors.system).toMatch(/obligatorio/i)
		expect(errors.usersCount).toMatch(/mayor que 10/i)
		expect(errors.modules).toMatch(/al menos una opción/i)
		expect(errors.urgentAck).toBeUndefined()

		const validErrors = validateTicketCustomFields(schema, {
			system: 'ERP',
			usersCount: 5,
			modules: ['Caja'],
			urgentAck: true
		})
		expect(validErrors).toEqual({})
	})
})

describe('isTicketCsatEligible', () => {
	it('returns true only for RESOLVED/CLOSED tickets without rating and unexpired', () => {
		const future = new Date(Date.now() + 86_400_000).toISOString()
		const past = new Date(Date.now() - 86_400_000).toISOString()

		expect(
			isTicketCsatEligible({
				status: TicketStatusEnum.OPEN,
				csatRating: null,
				csatExpiresAt: future
			})
		).toBe(false)

		expect(
			isTicketCsatEligible({
				status: TicketStatusEnum.RESOLVED,
				csatRating: null,
				csatExpiresAt: future
			})
		).toBe(true)

		expect(
			isTicketCsatEligible({
				status: TicketStatusEnum.RESOLVED,
				csatRating: 5,
				csatExpiresAt: future
			})
		).toBe(false)

		expect(
			isTicketCsatEligible({
				status: TicketStatusEnum.CLOSED,
				csatRating: null,
				csatExpiresAt: past
			})
		).toBe(false)
	})
})
