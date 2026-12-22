import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import InventoryAudit from './InventoryAudit'

const mockHasPermission = vi.fn()
const mockUseGetAllDevicesInputSearch = vi.fn()
const mockUseGetAllEmployees = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch', () => ({
	useGetAllDevicesInputSearch: (query: unknown) => mockUseGetAllDevicesInputSearch(query)
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetAllEmployee', () => ({
	useGetAllEmployees: (query: unknown, options: unknown) =>
		mockUseGetAllEmployees(query, options)
}))

describe('InventoryAudit page (/audit)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		const allowed = new Set<string>([
			PERMISSIONS.DEVICES.READ_LIST,
			PERMISSIONS.DEVICES.READ,
			PERMISSIONS.EMPLOYEES.READ_LIST
		])
		mockHasPermission.mockImplementation((permission?: string) =>
			permission ? allowed.has(permission) : true
		)

		mockUseGetAllDevicesInputSearch.mockReturnValue({
			data: {
				data: [
					{
						id: 'dev-1',
						serial: 'SN-ORPHAN',
						activo: 'ACT-1',
						categoryId: CategoryOptions.LAPTOP,
						statusId: StatusOptions.INUSE,
						employeeId: '',
						locationId: 'loc-1',
						status: { id: StatusOptions.INUSE, name: 'En Uso' },
						category: { id: CategoryOptions.LAPTOP, name: 'Laptops' },
						brand: { name: 'Dell' },
						model: { name: 'Latitude' },
						location: { id: 'loc-1', name: 'Sede Centro' },
						computer: { computerName: 'PC-SIN-DUENO', ipAddress: '10.0.0.5' }
					},
					{
						id: 'dev-2',
						serial: 'SN-NO-IP',
						activo: 'ACT-2',
						categoryId: CategoryOptions.COMPUTER,
						statusId: StatusOptions.INUSE,
						employeeId: 'emp-1',
						locationId: 'loc-1',
						status: { id: StatusOptions.INUSE, name: 'En Uso' },
						category: { id: CategoryOptions.COMPUTER, name: 'Computadoras' },
						brand: { name: 'HP' },
						model: { name: 'ProDesk' },
						employee: {
							id: 'emp-1',
							name: 'Carla',
							lastName: 'Rojas',
							userName: 'crojas',
							isStillWorking: true
						},
						location: { id: 'loc-1', name: 'Sede Centro' },
						computer: { computerName: 'PC-SIN-RED', ipAddress: '' }
					}
				],
				info: { total: 2, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseGetAllEmployees.mockReturnValue({
			data: { data: [], info: { total: 0, page: 1, totalPage: 0 } },
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})
	})

	it('renderiza hallazgos, KPIs, enlaces a ficha/edición y cumple axe-core', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/audit']}>
				<main>
					<InventoryAudit />
				</main>
			</MemoryRouter>
		)

		expect(document.title).toBe('Auditoría de Inventario')
		expect(
			screen.getByRole('heading', { level: 1, name: 'Auditoría de Inventario' })
		).toBeInTheDocument()
		expect(screen.getByText('PC-SIN-DUENO')).toBeInTheDocument()
		expect(screen.getByText('PC-SIN-RED')).toBeInTheDocument()

		expect(screen.getByRole('link', { name: 'Ver ficha de PC-SIN-DUENO' })).toHaveAttribute(
			'href',
			'/device/dev-1'
		)
		expect(screen.getByRole('link', { name: 'Corregir PC-SIN-DUENO' })).toHaveAttribute(
			'href',
			'/form/device/edit/dev-1'
		)

		await expectNoA11yViolations(container)
	})

	it('filtra por severidad y búsqueda, y permite limpiar los filtros', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/audit']}>
				<main>
					<InventoryAudit />
				</main>
			</MemoryRouter>
		)

		await user.selectOptions(screen.getByLabelText('Severidad'), 'high')
		expect(screen.getByText('PC-SIN-DUENO')).toBeInTheDocument()
		expect(screen.queryByText('PC-SIN-RED')).not.toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
		expect(screen.getByText('PC-SIN-RED')).toBeInTheDocument()

		await user.type(screen.getByLabelText('Buscar hallazgo'), 'SN-NO-IP')
		expect(screen.queryByText('PC-SIN-DUENO')).not.toBeInTheDocument()
		expect(screen.getByText('PC-SIN-RED')).toBeInTheDocument()
	})

	it('muestra alerta de éxito sin inconsistencias y reintento ante error de carga', async () => {
		const user = userEvent.setup()
		const refetch = vi.fn()

		mockUseGetAllDevicesInputSearch.mockReturnValueOnce({
			data: { data: [], info: { total: 0, page: 1, totalPage: 0 } },
			isLoading: false,
			isError: false,
			refetch
		})

		const { container, rerender } = render(
			<MemoryRouter initialEntries={['/audit']}>
				<main>
					<InventoryAudit />
				</main>
			</MemoryRouter>
		)

		expect(screen.getByRole('alert')).toHaveTextContent('Sin inconsistencias detectadas')
		await expectNoA11yViolations(container)

		mockUseGetAllDevicesInputSearch.mockReturnValue({
			data: undefined,
			isLoading: false,
			isError: true,
			refetch
		})

		rerender(
			<MemoryRouter initialEntries={['/audit']}>
				<main>
					<InventoryAudit />
				</main>
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Reintentar' }))
		expect(refetch).toHaveBeenCalled()
		await expectNoA11yViolations(container)
	})
})
