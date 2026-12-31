import { describe, expect, it } from 'vitest'
import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import {
	appendBulkPlaceholder,
	buildBulkVisibilityOptions,
	resolveBulkSubmitErrorTitle
} from './todoBulkHelpers'
import {
	buildTodoVisibilityOptions,
	resolveTodoSubmitErrorTitle,
	TODO_FORM_STATUS_OPTIONS
} from './todoFormHelpers'

describe('todo-management helpers', () => {
	it('builds visibility options for single todo form respecting permissions and unit access', () => {
		expect(
			buildTodoVisibilityOptions({
				canCreateTeam: false,
				canAssign: false,
				canUseTeamVisibility: false
			}).map(o => o.value)
		).toEqual(['privada'])

		const teamOpts = buildTodoVisibilityOptions({
			canCreateTeam: true,
			canAssign: true,
			canUseTeamVisibility: false
		})
		expect(teamOpts.find(o => o.value === 'equipo')?.disabled).toBe(true)
		expect(teamOpts.some(o => o.value === 'asignada')).toBe(true)
	})

	it('excludes eliminada from form status options and maps typed submit errors', () => {
		expect(TODO_FORM_STATUS_OPTIONS.some(o => o.value === 'eliminada')).toBe(false)
		expect(resolveTodoSubmitErrorTitle(new ForbiddenError('403'))).toContain('403')
		expect(resolveTodoSubmitErrorTitle(new BadRequestError('400', 400))).toContain('400')
		expect(resolveTodoSubmitErrorTitle(new Error('unknown'))).toBe(
			'No se pudo guardar la tarea'
		)
	})

	it('builds bulk visibility options, appends placeholders, and maps bulk errors', () => {
		expect(
			buildBulkVisibilityOptions({
				canCreateTeam: true,
				canAssign: false,
				canUseTeamVisibility: false
			})
		).toEqual([{ value: 'equipo', label: 'Equipo (Cola)', disabled: true }])

		expect(appendBulkPlaceholder('', '{{serial}}')).toBe('{{serial}}')
		expect(appendBulkPlaceholder('Equipo', '{{serial}}')).toBe('Equipo {{serial}}')

		expect(resolveBulkSubmitErrorTitle(new ForbiddenError('403'), 'excel')).toContain('Excel')
		expect(resolveBulkSubmitErrorTitle(new BadRequestError('400', 400), 'json')).toContain(
			'300'
		)
	})
})
