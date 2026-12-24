import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import LocationExplorer from './LocationExplorer'

const mockHasPermission = vi.fn()
const mockUseLocationTreeCatalog = vi.fn()
const mockUseLocationExplorerDevices = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/features/location-explorer/model/useLocationExplorerDevices', () => ({
	useLocationTreeCatalog: () => mockUseLocationTreeCatalog(),
	useLocationExplorerDevices: (args: unknown) => mockUseLocationExplorerDevices(args)
}))

describe('LocationExplorer (/explorer/locations)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockHasPermission.mockReturnValue(true)

		mockUseLocationTreeCatalog.mockReturnValue({
			isLoading: false,
			isError: false,
			refetch: vi.fn(),
			data: {
				data: [
					{
						id: 'loc-1',
						name: 'Piso 3 - Soporte',
						typeOfSiteId: '1',
						siteId: 'site-1',
						subnet: '10.10.3.0',
						locationStatusId: '1',
						agencyClassification: 'A',
						typeOfSite: { id: '1', name: 'Administrativa' },
						locationStatus: { id: '1', name: 'Activa' },
						ispLinks: [],
						createdAt: '',
						updatedAt: '',
						site: {
							id: 'site-1',
							name: 'Torre Central',
							address: 'Av. Este',
							cityId: 'city-1',
							city: {
								id: 'city-1',
								name: 'Caracas',
								stateId: 'state-1',
								state: {
									id: 'state-1',
									name: 'Distrito Capital',
									regionId: 'reg-1',
									region: {
										id: 'reg-1',
										name: 'Capital',
										administrativeRegionId: 'adm-1',
										administrativeRegion: {
											id: 'adm-1',
											name: 'Zona Metropolitana'
										}
									}
								}
							}
						}
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			}
		})

		mockUseLocationExplorerDevices.mockImplementation(
			({ selectedNode }: { selectedNode: { label: string } | null }) => ({
				devices: selectedNode
					? [
							{
								id: 'dev-100',
								serial: 'SN-PC-100',
								activo: 'ACT-100',
								categoryId: '1',
								statusId: '1',
								brandId: 'b-1',
								modelId: 'm-1',
								employeeId: 'emp-1',
								locationId: 'loc-1',
								observation: '',
								stockNumber: '',
								status: { id: '1', name: 'En Uso' },
								category: { id: '1', name: 'Computadoras', mainCategoryId: '1' },
								brand: { id: 'b-1', name: 'Dell', categories: [], updatedAt: '' },
								model: {
									id: 'm-1',
									name: 'OptiPlex 7010',
									brandId: 'b-1',
									categoryId: '1'
								},
								employee: {
									id: 'emp-1',
									userName: 'jperez',
									name: 'Juan',
									lastName: 'Pérez'
								},
								location: {
									id: 'loc-1',
									name: 'Piso 3 - Soporte',
									site: { name: 'Torre Central' }
								},
								computer: {
									computerName: 'PC-SOPORTE-01',
									ipAddress: '10.10.3.25',
									macAddress: 'AA:BB:CC:DD:EE:FF',
									memoryRamCapacity: 16,
									memoryRam: ['8', '8']
								}
							}
						]
					: [],
				total: selectedNode ? 1 : 0,
				totalPages: 1,
				isMultiLocationSite: false,
				isLoading: false,
				isFetching: false,
				isError: false,
				refetch: vi.fn()
			})
		)
	})

	it('renderiza el árbol jerárquico, lista los hostnames al seleccionar un nodo y cumple accesibilidad', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/explorer/locations']}>
				<LocationExplorer />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('heading', { name: 'Explorador por Ubicaciones' })
		).toBeInTheDocument()
		expect(
			screen.getByText('Selecciona una ubicación en el árbol')
		).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: /^Zona Metropolitana/i }))

		expect(screen.getByText('PC-SOPORTE-01')).toBeInTheDocument()
		expect(screen.getByText(/IP: 10.10.3.25/)).toBeInTheDocument()
		expect(screen.getByText(/Usuario: jperez/)).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Ver detalle de PC-SOPORTE-01' })
		).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
