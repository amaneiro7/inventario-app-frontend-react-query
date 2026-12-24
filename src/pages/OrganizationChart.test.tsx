import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import OrganizationChart from './OrganizationChart'

const mockHasPermission = vi.fn()
const mockUseGetAllUnidad = vi.fn()
const mockUseGetAllEmployees = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/employee/unidad/infra/hook/useGetAllUnidad', () => ({
	useGetAllUnidad: (query: unknown) => mockUseGetAllUnidad(query)
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetAllEmployee', () => ({
	useGetAllEmployees: (query: unknown, options: unknown) =>
		mockUseGetAllEmployees(query, options)
}))

describe('OrganizationChart (/organization)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockHasPermission.mockReturnValue(true)

		mockUseGetAllUnidad.mockReturnValue({
			isLoading: false,
			isError: false,
			refetch: vi.fn(),
			data: {
				data: [
					{
						id: 'u-1',
						name: 'Presidencia',
						level: 1,
						parentId: null,
						codigoInterno: 'PRES-01',
						centroDeCosto: 'CC-100',
						isUnitActive: true,
						cargos: [],
						full_chain: { levels: ['Presidencia'], text: 'Presidencia' },
						updatedAt: ''
					},
					{
						id: 'u-2',
						name: 'VP Tecnología',
						level: 3,
						parentId: 'u-1',
						codigoInterno: 'VPT-01',
						centroDeCosto: 'CC-200',
						isUnitActive: true,
						cargos: [
							{ id: 'c-1', name: 'Especialista TI' },
							{ id: 'c-2', name: 'Coordinador Redes' }
						],
						full_chain: {
							levels: ['Presidencia', 'VP Tecnología'],
							text: 'Presidencia / VP Tecnología'
						},
						updatedAt: ''
					}
				],
				info: { total: 2, page: 1, totalPage: 1 }
			}
		})

		mockUseGetAllEmployees.mockImplementation((query: { unidadId?: string }) => ({
			isLoading: false,
			isFetching: false,
			isError: false,
			refetch: vi.fn(),
			data: {
				data:
					query.unidadId === 'u-2'
						? [
								{
									id: 'emp-1',
									userName: 'amaneiro',
									name: 'Andrés',
									lastName: 'Maneiro',
									email: 'amaneiro@empresa.com',
									isStillWorking: true,
									type: 'regular',
									cargo: { id: 'c-1', name: 'Especialista TI' },
									location: { id: 'loc-1', name: 'Piso 4 - TI' },
									extension: [],
									phone: [],
									devices: [],
									history: null,
									updatedAt: ''
								}
							]
						: [],
				info: { total: query.unidadId === 'u-2' ? 1 : 0, page: 1, totalPage: 1 }
			}
		}))
	})

	it('renderiza el organigrama, permite navegar a subunidades, filtrar cargos y cumple accesibilidad', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/organization']}>
				<OrganizationChart />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('heading', { name: 'Organigrama Empresarial' })
		).toBeInTheDocument()
		expect(screen.getByRole('heading', { name: 'Presidencia' })).toBeInTheDocument()
		expect(screen.getByText('Unidades dependientes directas (1)')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: /^VP Tecnología/i }))

		expect(screen.getByRole('heading', { name: 'VP Tecnología' })).toBeInTheDocument()
		expect(screen.getByText('Andrés Maneiro')).toBeInTheDocument()
		expect(screen.getByText('@amaneiro')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Especialista TI' }))
		expect(mockUseGetAllEmployees).toHaveBeenLastCalledWith(
			expect.objectContaining({
				unidadId: 'u-2',
				cargoId: 'c-1'
			}),
			expect.anything()
		)

		await expectNoA11yViolations(container)
	})
})
