import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import DeviceDetail from './DeviceDetail'
import EmployeeDetail from './EmployeeDetail'
import LocationDetail from './LocationDetail'

const mockHasPermission = vi.fn()
const mockUseGetDevice = vi.fn()
const mockUseGetEmployee = vi.fn()
const mockUseGetLocation = vi.fn()
const mockUseGetAllDevicesInputSearch = vi.fn()
const mockUseGetAllEmployees = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/devices/devices/infra/hook/useGetDevices', () => ({
	useGetDevice: (args: unknown) => mockUseGetDevice(args)
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetEmployee', () => ({
	useGetEmployee: (args: unknown) => mockUseGetEmployee(args)
}))

vi.mock('@/entities/locations/locations/infra/hook/useGetLocation', () => ({
	useGetLocation: (args: unknown) => mockUseGetLocation(args)
}))

vi.mock('@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch', () => ({
	useGetAllDevicesInputSearch: (query: unknown, options: unknown) =>
		mockUseGetAllDevicesInputSearch(query, options)
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetAllEmployee', () => ({
	useGetAllEmployees: (query: unknown, options: unknown) =>
		mockUseGetAllEmployees(query, options)
}))

vi.mock('@/entities/software/infra/useSoftwareQueries', () => ({
	useSoftwareAssignmentsList: () => ({
		data: { data: [], info: { total: 0, page: 1, totalPage: 0 } },
		isLoading: false
	}),
	useDeviceSoftwareCompliance: () => ({
		data: {
			deviceId: 'dev-1',
			cargoId: null,
			categoryId: 'cat-1',
			isCompliant: true,
			applicableProfiles: [],
			missingRequired: [],
			missingOptional: [],
			extraAssigned: []
		},
		isLoading: false
	}),
	useApplySoftwareProfileMutation: () => ({
		mutateAsync: vi.fn(),
		isPending: false
	})
}))

vi.mock('@/entities/todo/infra/useTodoQueries', () => ({
	useTodosList: () => ({
		data: {
			data: [
				{
					id: 'todo-linked-1',
					title: 'Validar agente EDR vinculado',
					description: null,
					parentId: null,
					status: 'pendiente',
					visibility: 'equipo',
					priority: 'HIGH',
					dueDate: '2026-12-30',
					unidadId: 'uni-1',
					assignedTo: null,
					deviceId: 'dev-1',
					locationId: null,
					employeeId: null,
					version: 1
				}
			],
			info: { total: 1, page: 1, totalPage: 1 }
		},
		isLoading: false,
		isError: false,
		refetch: vi.fn()
	}),
	useTodoDetail: () => ({ data: undefined, isLoading: false, isError: false, refetch: vi.fn() }),
	useSaveTodoMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useClaimTodoMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useAddTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useUpdateTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useDeleteTodoChecklistMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useAddTodoCommentMutation: () => ({ mutateAsync: vi.fn(), isPending: false })
}))

describe('Detail pages (/device/:id, /employee/:id, /location/:id)', () => {
	beforeEach(() => {
		vi.clearAllMocks()

		const allowed = new Set<string>([
			PERMISSIONS.DEVICES.READ,
			PERMISSIONS.DEVICES.READ_LIST,
			PERMISSIONS.EMPLOYEES.READ,
			PERMISSIONS.EMPLOYEES.READ_LIST,
			PERMISSIONS.LOCATIONS.READ,
			PERMISSIONS.LOCATIONS.READ_LIST,
			PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD
		])
		mockHasPermission.mockImplementation((permission?: string) =>
			permission ? allowed.has(permission) : true
		)

		mockUseGetDevice.mockReturnValue({
			data: {
				id: 'dev-1',
				serial: 'SN-100',
				activo: 'ACT-100',
				categoryId: 'cat-1',
				statusId: '1',
				brandId: 'brand-1',
				modelId: 'model-1',
				employeeId: 'emp-1',
				locationId: 'loc-1',
				observation: 'Equipo operativo',
				stockNumber: 'STK-1',
				status: { id: '1', name: 'En Uso' },
				category: { id: 'cat-1', name: 'Laptops', mainCategoryId: 'mc-1' },
				brand: { id: 'brand-1', name: 'Lenovo', categories: [], updatedAt: '' },
				model: { id: 'model-1', name: 'ThinkPad T14', brandId: 'brand-1', categoryId: 'cat-1' },
				employee: {
					id: 'emp-1',
					userName: 'amaneiro',
					type: 'regular',
					name: 'Andrés',
					lastName: 'Maneiro',
					email: 'andres@empresa.com',
					isStillWorking: true,
					employeeCode: 'E001',
					nationality: 'V',
					cedula: 12345678,
					locationId: 'loc-1',
					unidadId: 'uni-1',
					cargoId: 'car-1',
					extension: [],
					phone: [],
					unidad: { id: 'uni-1', name: 'Tecnología', full_chain: { levels: ['TI'] } },
					cargo: { id: 'car-1', name: 'Analista' }
				},
				location: {
					id: 'loc-1',
					name: 'Sede Principal',
					typeOfSite: { id: 'ts-1', name: 'Torre' },
					site: {
						id: 'site-1',
						name: 'Edificio Central',
						address: 'Av. Principal',
						city: {
							id: 'city-1',
							name: 'Caracas',
							state: {
								id: 'st-1',
								name: 'Distrito Capital',
								region: {
									id: 'reg-1',
									name: 'Capital',
									administrativeRegion: { id: 'ar-1', name: 'Centro' }
								}
							}
						}
					}
				},
				computer: {
					computerName: 'PC-TI-01',
					ipAddress: '10.0.0.15',
					macAddress: 'AA:BB:CC:DD:EE:FF',
					memoryRamCapacity: 16,
					memoryRam: ['8', '8'],
					processor: { productCollection: 'Core i7', numberModel: '13700', cores: 16, frequency: '2.1 GHz' },
					hardDriveCapacity: { id: 'hd-1', name: '512' },
					hardDriveType: { id: 'hdt-1', name: 'NVMe' },
					operatingSystem: { id: 'os-1', name: 'Windows 11 Pro', buildNumber: '22621', version: '23H2' },
					operatingSystemArq: { id: 'arq-1', name: '64-bit' }
				},
				hardDrive: null,
				printer: null,
				parentDevice: null,
				peripherals: [
					{
						id: 'mon-1',
						serial: 'MON-01',
						activo: 'ACT-200',
						categoryId: 'cat-2',
						statusId: '1',
						category: { id: 'cat-2', name: 'Monitores' },
						status: { id: '1', name: 'En Uso' }
					}
				],
				history: []
			},
			isLoading: false,
			isError: false,
			isNotFound: false,
			refetch: vi.fn()
		})

		mockUseGetEmployee.mockReturnValue({
			data: {
				id: 'emp-1',
				userName: 'amaneiro',
				type: 'regular',
				name: 'Andrés',
				lastName: 'Maneiro',
				email: 'andres@empresa.com',
				isStillWorking: true,
				employeeCode: 'E001',
				nationality: 'V',
				cedula: 12345678,
				locationId: 'loc-1',
				unidadId: 'uni-1',
				cargoId: 'car-1',
				extension: ['02125551234'],
				phone: ['04141234567'],
				location: { id: 'loc-1', name: 'Sede Principal' },
				unidad: { id: 'uni-1', name: 'Tecnología', full_chain: { levels: ['Vicepresidencia TI'] } },
				cargo: { id: 'car-1', name: 'Ingeniero' },
				devices: [],
				history: [],
				updatedAt: '2026-06-15T12:00:00.000Z'
			},
			isLoading: false,
			isError: false,
			isNotFound: false,
			refetch: vi.fn()
		})

		mockUseGetLocation.mockReturnValue({
			data: {
				id: 'loc-1',
				name: 'Sede Principal',
				typeOfSiteId: 'ts-1',
				siteId: 'site-1',
				subnet: '10.10.0.0/24',
				locationStatusId: '1',
				agencyClassification: 'Torre Administrativa',
				typeOfSite: { id: 'ts-1', name: 'Torre' },
				locationStatus: { id: '1', name: 'Operativa' },
				ispLinks: [{ id: 'isp-1', name: 'Cantv Metro' }],
				site: {
					id: 'site-1',
					name: 'Edificio Central',
					address: 'Av. Principal #1',
					cityId: 'city-1',
					city: {
						id: 'city-1',
						name: 'Caracas',
						stateId: 'st-1',
						state: {
							id: 'st-1',
							name: 'Distrito Capital',
							regionId: 'reg-1',
							region: {
								id: 'reg-1',
								name: 'Capital',
								administrativeRegionId: 'ar-1',
								administrativeRegion: { id: 'ar-1', name: 'Centro' }
							}
						}
					}
				},
				createdAt: '2026-06-01T10:00:00.000Z',
				updatedAt: '2026-06-15T10:00:00.000Z'
			},
			isLoading: false,
			isError: false,
			isNotFound: false,
			refetch: vi.fn()
		})

		mockUseGetAllDevicesInputSearch.mockReturnValue({
			data: {
				data: [
					{
						id: 'dev-1',
						serial: 'SN-100',
						category: { name: 'Laptops' },
						brand: { name: 'Lenovo' },
						model: { name: 'ThinkPad T14' },
						statusId: '1',
						status: { name: 'En Uso' },
						computer: { computerName: 'PC-TI-01' }
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseGetAllEmployees.mockReturnValue({
			data: {
				data: [
					{
						id: 'emp-1',
						userName: 'amaneiro',
						name: 'Andrés',
						lastName: 'Maneiro',
						isStillWorking: true,
						cargo: { name: 'Ingeniero' }
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})
	})

	it('renderiza la ficha de DeviceDetail con vínculos cruzados y cumple axe-core', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/device/dev-1']}>
				<main>
					<Routes>
						<Route path="/device/:id" element={<DeviceDetail />} />
					</Routes>
				</main>
			</MemoryRouter>
		)

		expect(document.title).toContain('PC-TI-01')
		expect(screen.getByRole('heading', { level: 1, name: 'PC-TI-01' })).toBeInTheDocument()
		const editLinks = screen.getAllByRole('link', { name: 'Editar' })
		expect(editLinks[0]).toHaveAttribute('href', '/form/device/edit/dev-1')
		expect(screen.getByRole('link', { name: 'Ver ficha del empleado' })).toHaveAttribute(
			'href',
			'/employee/emp-1'
		)
		expect(screen.getByRole('link', { name: 'Ver ficha de ubicación' })).toHaveAttribute(
			'href',
			'/location/loc-1'
		)
		expect(screen.getByRole('link', { name: 'MON-01' })).toHaveAttribute(
			'href',
			'/device/mon-1'
		)

		await expectNoA11yViolations(container)
	})

	it('renderiza EmployeeDetail con breadcrumb, datos organizacionales y accesibilidad', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/employee/emp-1']}>
				<main>
					<Routes>
						<Route path="/employee/:id" element={<EmployeeDetail />} />
					</Routes>
				</main>
			</MemoryRouter>
		)

		expect(screen.getByRole('heading', { level: 1, name: 'Andrés Maneiro' })).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Ver ubicación' })).toHaveAttribute(
			'href',
			'/location/loc-1'
		)
		expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute(
			'href',
			'/form/employee/edit/emp-1'
		)

		await expectNoA11yViolations(container)
	})

	it('renderiza LocationDetail con conectividad, equipos y empleados asociados', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/location/loc-1']}>
				<main>
					<Routes>
						<Route path="/location/:id" element={<LocationDetail />} />
					</Routes>
				</main>
			</MemoryRouter>
		)

		expect(screen.getByRole('heading', { level: 1, name: 'Sede Principal' })).toBeInTheDocument()
		expect(screen.getByText('Cantv Metro')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'PC-TI-01' })).toHaveAttribute(
			'href',
			'/device/dev-1'
		)
		expect(screen.getByRole('link', { name: 'Andrés Maneiro' })).toHaveAttribute(
			'href',
			'/employee/emp-1'
		)
		expect(screen.getByRole('link', { name: 'Monitoreo' })).toHaveAttribute(
			'href',
			'/monitoring/location'
		)

		await expectNoA11yViolations(container)
	})

	it('muestra estado de no encontrado y reintento ante errores de carga', async () => {
		const user = userEvent.setup()
		const refetch = vi.fn()
		mockUseGetDevice.mockReturnValue({
			data: undefined,
			isLoading: false,
			isError: true,
			isNotFound: false,
			refetch
		})

		const { container } = render(
			<MemoryRouter initialEntries={['/device/missing']}>
				<main>
					<Routes>
						<Route path="/device/:id" element={<DeviceDetail />} />
					</Routes>
				</main>
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Reintentar' }))
		expect(refetch).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
