import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import Todos from './Todos'

const mockHasPermission = vi.fn()
const mockUseTodosList = vi.fn()
const mockUseTodoBatchesList = vi.fn()
const mockClaimMutateAsync = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/employee/unidad/infra/hook/useGetAllUnidad', () => ({
	useGetAllUnidad: () => ({
		data: { data: [{ id: 'uni-1', name: 'Soporte Técnico' }], info: { total: 1 } },
		isLoading: false
	})
}))

vi.mock('@/entities/user/infra/hooks/useGetAlUser', () => ({
	useGetAllUser: () => ({
		data: { data: [{ id: 'usr-1', userName: 'amaneiro' }], info: { total: 1 } },
		isLoading: false
	})
}))

vi.mock('@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch', () => ({
	useGetAllDevicesInputSearch: () => ({
		data: { data: [], info: { total: 0 } },
		isLoading: false
	})
}))

vi.mock('@/entities/todo/infra/useTodoQueries', () => ({
	useTodosList: (params: unknown, enabled = true) =>
		enabled ? mockUseTodosList(params) : { data: undefined, isLoading: false, isError: false },
	useTodoDetail: () => ({ data: undefined, isLoading: false, isError: false, refetch: vi.fn() }),
	useTodoBatchesList: (params: unknown, enabled = true) =>
		enabled
			? mockUseTodoBatchesList(params)
			: { data: undefined, isLoading: false, isError: false },
	useTodoBatchDetail: () => ({ data: undefined, isLoading: false }),
	useSaveTodoMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useClaimTodoMutation: () => ({ mutateAsync: mockClaimMutateAsync, isPending: false }),
	useDeleteTodoMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useAddTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useUpdateTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useDeleteTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useAddTodoCommentMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useCreateTodoBulkMutation: () => ({ mutateAsync: vi.fn(), isPending: false })
}))

describe('Todos (/todos)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockHasPermission.mockImplementation((perm?: string) =>
			[
				PERMISSIONS.TODOS.READ_LIST,
				PERMISSIONS.TODOS.READ,
				PERMISSIONS.TODOS.CREATE,
				PERMISSIONS.TODOS.CREATE_TEAM,
				PERMISSIONS.TODOS.CREATE_BULK,
				PERMISSIONS.TODOS.ASSIGN,
				PERMISSIONS.TODOS.CLAIM,
				PERMISSIONS.TODOS.UPDATE,
				PERMISSIONS.TODOS.DELETE
			].includes(perm as never)
		)

		mockUseTodosList.mockReturnValue({
			isLoading: false,
			isError: false,
			refetch: vi.fn(),
			data: {
				data: [
					{
						id: 'todo-team-1',
						title: 'Cambiar memoria RAM en Agencia 04',
						description: null,
						parentId: null,
						status: 'pendiente',
						visibility: 'equipo',
						priority: 'HIGH',
						dueDate: '2026-12-30',
						unidadId: 'uni-1',
						unidad: { id: 'uni-1', name: 'Soporte Técnico' },
						assignedTo: null,
						assignedUser: null,
						deviceId: null,
						locationId: null,
						employeeId: null,
						version: 1
					},
					{
						id: 'todo-priv-1',
						title: 'Nota privada personal',
						description: null,
						parentId: null,
						status: 'en_progreso',
						visibility: 'privada',
						priority: 'LOW',
						dueDate: null,
						unidadId: null,
						assignedTo: null,
						deviceId: null,
						locationId: null,
						employeeId: null,
						version: 0
					}
				],
				info: { total: 2, page: 1, totalPage: 1 }
			}
		})

		mockUseTodoBatchesList.mockReturnValue({
			isLoading: false,
			isError: false,
			refetch: vi.fn(),
			data: {
				data: [
					{
						id: 'batch-1',
						name: 'Lote Q4 Agencias',
						sourceType: 'EXCEL',
						totalCount: 10,
						completedCount: 4,
						progressPercent: 40,
						createdAt: '2026-12-20T00:00:00.000Z'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			}
		})
	})

	it('renderiza tareas, permite tomar tarea de equipo, cambiar a Lotes Masivos y cumple accesibilidad', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/todos']}>
				<Todos />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('heading', { name: 'Gestión de Tareas (To-Do)' })
		).toBeInTheDocument()
		expect(screen.getByText('Cambiar memoria RAM en Agencia 04')).toBeInTheDocument()
		expect(screen.getByText('Nota privada personal')).toBeInTheDocument()
		expect(screen.getByText('Solo tú')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Tomar tarea' }))
		expect(mockClaimMutateAsync).toHaveBeenCalledWith({
			id: 'todo-team-1',
			startImmediately: true
		})

		await user.click(screen.getByRole('tab', { name: 'Lotes Masivos' }))
		expect(screen.getByText('Lote Q4 Agencias')).toBeInTheDocument()
		expect(screen.getByText('4 / 10')).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})

	it('muestra aviso sin unidad asignada y contador maximo de 300 equipos en Lote Masivo', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/todos']}>
				<Todos />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Lote masivo' }))
		const bulkDialog = screen.getByRole('dialog')
		expect(
			within(bulkDialog).getByText('Sin unidad organizacional asignada')
		).toBeInTheDocument()
		expect(within(bulkDialog).getByText('Equipos seleccionados (0 / 300)')).toBeInTheDocument()
	})
})
