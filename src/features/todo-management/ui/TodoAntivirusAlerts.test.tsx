import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import type { TodoDto } from '@/entities/todo/domain/todo.types'
import { TodoFiltersBar } from './TodoFiltersBar'
import { TodoTasksTable } from './TodoTasksTable'

vi.mock('@/features/saved-filters/ui/SavedFiltersBar', () => ({
	SavedFiltersBar: () => <div data-testid="saved-filters-bar" />
}))

const ANTIVIRUS_TODO: TodoDto = {
	id: 'todo-av-1',
	title: '[Antivirus] Instalar protección en PC-SEC-01',
	description: 'Equipo puesto En Uso sin antivirus registrado.',
	status: 'pendiente',
	priority: 'alta',
	visibility: 'equipo',
	createdBy: 'user-1',
	assignedTo: null,
	unidadId: 'uni-sec',
	unidad: { id: 'uni-sec', name: 'Seguridad Informática' },
	deviceId: 'dev-100',
	device: {
		id: 'dev-100',
		serial: 'SN-AV-001',
		computer: { computerName: 'PC-SEC-01' }
	},
	locationId: 'loc-1',
	location: { id: 'loc-1', name: 'Piso 2' },
	dueDate: null,
	completedAt: null,
	createdAt: '2026-12-30T10:00:00.000Z',
	updatedAt: '2026-12-30T10:00:00.000Z'
} as unknown as TodoDto

describe('To-Do alertas [Antivirus]', () => {
	it('TodoFiltersBar activa y desactiva el filtro rápido de alertas [Antivirus]', () => {
		const onSearchChange = vi.fn()
		const { rerender } = render(
			<MemoryRouter>
				<TodoFiltersBar
					search=""
					statusFilter=""
					visibilityFilter=""
					priorityFilter=""
					onSearchChange={onSearchChange}
					onStatusChange={vi.fn()}
					onVisibilityChange={vi.fn()}
					onPriorityChange={vi.fn()}
					savedFiltersQuery={{}}
					onApplySavedFilters={vi.fn()}
				/>
			</MemoryRouter>
		)

		const toggleBtn = screen.getByRole('button', { name: /Solo alertas \[Antivirus\]/i })
		expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

		fireEvent.click(toggleBtn)
		expect(onSearchChange).toHaveBeenCalledWith('[Antivirus]')

		rerender(
			<MemoryRouter>
				<TodoFiltersBar
					search="[Antivirus]"
					statusFilter=""
					visibilityFilter=""
					priorityFilter=""
					onSearchChange={onSearchChange}
					onStatusChange={vi.fn()}
					onVisibilityChange={vi.fn()}
					onPriorityChange={vi.fn()}
					savedFiltersQuery={{}}
					onApplySavedFilters={vi.fn()}
				/>
			</MemoryRouter>
		)

		expect(screen.getByRole('button', { name: /Solo alertas \[Antivirus\]/i })).toHaveAttribute(
			'aria-pressed',
			'true'
		)
	})

	it('TodoTasksTable resalta tareas [Antivirus] y muestra enlaces a equipo y registro', () => {
		render(
			<MemoryRouter>
				<TodoTasksTable
					rows={[ANTIVIRUS_TODO]}
					total={1}
					totalPages={1}
					pageNumber={1}
					pageSize={25}
					isLoading={false}
					isError={false}
					isFetching={false}
					isStaleData={false}
					isClaimPending={false}
					canClaim
					canReadDetail
					canUpdate={false}
					canDelete={false}
					onClaim={vi.fn()}
					onViewDetail={vi.fn()}
					onEdit={vi.fn()}
					onDelete={vi.fn()}
					onPageChange={vi.fn()}
					onPageSizeChange={vi.fn()}
				/>
			</MemoryRouter>
		)

		expect(screen.getByText('Antivirus')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Ver equipo' })).toHaveAttribute(
			'href',
			'/device/dev-100'
		)
		expect(screen.getByRole('link', { name: 'Registrar antivirus' })).toHaveAttribute(
			'href',
			'/software?tab=pending-antivirus'
		)
	})
})
