import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import { SoftwareWorkspace } from './SoftwareWorkspace'

const mockHasPermission = vi.fn()
const mockUseSoftwareList = vi.fn()
const mockUseSoftwareLicensesList = vi.fn()
const mockUseSoftwareAssignmentsList = vi.fn()
const mockSaveSoftware = vi.fn()
const mockDeleteSoftware = vi.fn()
const mockSaveLicense = vi.fn()
const mockDeleteLicense = vi.fn()
const mockAssignSoftware = vi.fn()
const mockUnassignSoftware = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isCategoryAllowed: () => true,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/employee/cargo/infra/hook/useGetAllCargo', () => ({
	useGetAllCargo: () => ({
		data: { data: [{ id: 'cargo-1', name: 'Cajero' }], info: { total: 1, page: 1, totalPage: 1 } },
		isLoading: false
	})
}))

vi.mock('@/entities/category/infra/hook/useGetAllCategory', () => ({
	useGetAllCategory: () => ({
		data: { data: [{ id: 'cat-1', name: 'Laptops' }], info: { total: 1, page: 1, totalPage: 1 } },
		isLoading: false
	})
}))

vi.mock(
	'@/entities/devices/features/operatingSystem/operatingSystemFamily/infra/hook/useGetAllOperatingSystem',
	() => ({
		useGetAllOperatingSystemFamily: () => ({
			data: {
				data: [
					{ id: '1', name: 'Windows' },
					{ id: '2', name: 'Linux' }
				],
				info: { total: 2, page: 1, totalPage: 1 }
			},
			isLoading: false
		})
	})
)

vi.mock('@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch', () => ({
	useGetAllDevicesInputSearch: () => ({
		data: {
			data: [
				{
					id: 'dev-1',
					serial: 'SN-PC-01',
					category: { name: 'Laptop' },
					brand: { name: 'Lenovo' },
					model: { name: 'ThinkPad' }
				}
			],
			info: { total: 1, page: 1, totalPage: 1 }
		},
		isLoading: false
	})
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetAllEmployee', () => ({
	useGetAllEmployees: () => ({
		data: {
			data: [{ id: 'emp-1', userName: 'jdoe', name: 'Juan', lastName: 'Pérez' }],
			info: { total: 1, page: 1, totalPage: 1 }
		},
		isLoading: false
	})
}))

vi.mock('@/entities/software/infra/useSoftwareQueries', () => ({
	useSoftwareDashboard: () => ({
		data: {
			totals: {
				totalSoftware: 1,
				activeSoftware: 1,
				totalLicenses: 1,
				activeLicenses: 1,
				expiredLicenses: 0,
				expiringSoon30Days: 0,
				activeAssignments: 1,
				totalSeats: 10,
				usedSeats: 1,
				availableSeats: 9
			},
			licensesByStatus: [{ status: 'ACTIVE', count: 1 }],
			expiringLicenses: [],
			topAssignedSoftware: [
				{
					softwareId: 'sw-1',
					softwareName: 'LibreOffice',
					publisher: 'The Document Foundation',
					activeAssignments: 1
				}
			]
		},
		isLoading: false,
		isError: false,
		refetch: vi.fn()
	}),
	useSoftwareList: (params: unknown, enabled = true) =>
		enabled
			? mockUseSoftwareList(params)
			: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
	useSoftwareLicensesList: (params: unknown, enabled = true) =>
		enabled
			? mockUseSoftwareLicensesList(params)
			: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
	useSoftwareAssignmentsList: (params: unknown, enabled = true) =>
		enabled
			? mockUseSoftwareAssignmentsList(params)
			: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
	useSaveSoftwareMutation: () => ({ mutateAsync: mockSaveSoftware, isPending: false }),
	useDeleteSoftwareMutation: () => ({ mutateAsync: mockDeleteSoftware, isPending: false }),
	useSaveLicenseMutation: () => ({ mutateAsync: mockSaveLicense, isPending: false }),
	useDeleteLicenseMutation: () => ({ mutateAsync: mockDeleteLicense, isPending: false }),
	useAssignSoftwareMutation: () => ({ mutateAsync: mockAssignSoftware, isPending: false }),
	useUnassignSoftwareMutation: () => ({ mutateAsync: mockUnassignSoftware, isPending: false }),
	useApplySoftwareProfileMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useSoftwareProfilesList: () => ({
		data: {
			data: [
				{
					id: 'prof-1',
					name: 'Estándar Base',
					description: 'Paquete obligatorio corporativo',
					isBaseDefault: true,
					isActive: true,
					version: 1,
					cargos: [{ id: 'cargo-1', name: 'Cajero' }],
					categories: [{ id: 'cat-1', name: 'Laptops' }],
					items: [
						{
							id: 'item-1',
							profileId: 'prof-1',
							softwareId: 'sw-1',
							defaultLicenseId: null,
							isRequired: true,
							notes: null
						}
					]
				}
			],
			info: { total: 1, page: 1, totalPage: 1 }
		},
		isLoading: false,
		isError: false,
		refetch: vi.fn()
	}),
	useSaveSoftwareProfileMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
	useDeleteSoftwareProfileMutation: () => ({ mutateAsync: vi.fn(), isPending: false })
}))

function RouteProbe() {
	const { pathname, search } = useLocation()
	return (
		<>
			<output data-testid="software-pathname">{pathname}</output>
			<output data-testid="software-search">{search}</output>
		</>
	)
}

describe('SoftwareWorkspace', () => {
	beforeEach(() => {
		vi.clearAllMocks()

		mockUseSoftwareList.mockReturnValue({
			data: {
				data: [
					{
						id: 'sw-1',
						name: 'LibreOffice 25',
						publisher: 'The Document Foundation',
						softwareType: 'OFFICE',
						licenseModel: 'OPEN_SOURCE',
						approvalStatus: 'APPROVED',
						isActive: true,
						compatibleOsFamilies: ['1', '2']
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseSoftwareLicensesList.mockReturnValue({
			data: {
				data: [
					{
						id: 'lic-1',
						softwareId: 'sw-1',
						software: {
							id: 'sw-1',
							name: 'LibreOffice 25',
							publisher: 'The Document Foundation',
							licenseModel: 'OPEN_SOURCE'
						},
						contractCode: 'CTR-2026-01',
						licenseKey: 'ABCD-1234-WXYZ',
						totalSeats: 10,
						usedSeats: 2,
						purchaseDate: '2026-01-10',
						expirationDate: '2027-01-10',
						status: 'ACTIVE'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseSoftwareAssignmentsList.mockReturnValue({
			data: {
				data: [
					{
						id: 'asg-1',
						softwareId: 'sw-1',
						software: {
							id: 'sw-1',
							name: 'LibreOffice 25',
							publisher: 'The Document Foundation'
						},
						softwareLicenseId: 'lic-1',
						softwareLicense: {
							id: 'lic-1',
							contractCode: 'CTR-2026-01',
							status: 'ACTIVE'
						},
						deviceId: 'dev-1',
						device: { id: 'dev-1', serial: 'SN-PC-01' },
						employeeId: 'emp-1',
						employee: {
							id: 'emp-1',
							name: 'Juan',
							lastName: 'Pérez',
							userName: 'jdoe'
						},
						installedVersion: '25.2',
						status: 'INSTALLED',
						assignedAt: '2026-02-01'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		const allowed = new Set<string>([
			PERMISSIONS.SOFTWARE.READ_LIST,
			PERMISSIONS.SOFTWARE.CREATE,
			PERMISSIONS.SOFTWARE.UPDATE,
			PERMISSIONS.SOFTWARE.DELETE,
			PERMISSIONS.SOFTWARE_LICENSES.READ_LIST,
			PERMISSIONS.SOFTWARE_LICENSES.CREATE,
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST,
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.ASSIGN,
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.UNASSIGN
		])

		mockHasPermission.mockImplementation((permission?: string) =>
			permission ? allowed.has(permission) : true
		)
	})

	it('renderiza catálogo, KPIs, pestañas por permiso y cumple accesibilidad', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/software']}>
				<main>
					<h1>Gestión de Software</h1>
					<SoftwareWorkspace />
				</main>
			</MemoryRouter>
		)

		expect(screen.getByText('Aplicaciones en catálogo')).toBeInTheDocument()
		expect(screen.getByText('LibreOffice 25')).toBeInTheDocument()
		expect(screen.getAllByText('Windows').length).toBeGreaterThan(0)
		expect(screen.getAllByText('Aprobado').length).toBeGreaterThan(0)
		expect(screen.getByRole('button', { name: 'Nuevo software' })).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})

	it('permite cambiar entre pestañas de licencias (con clave enmascarada) y asignaciones', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/software']}>
				<SoftwareWorkspace />
				<RouteProbe />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('tab', { name: 'Licencias' }))
		expect(screen.getByTestId('software-search')).toHaveTextContent('?tab=licenses')
		expect(screen.getByText('CTR-2026-01')).toBeInTheDocument()
		expect(screen.getByText('••••-••••-WXYZ')).toBeInTheDocument()
		expect(screen.getByText('8 / 10')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: /Mostrar clave de LibreOffice 25/i }))
		expect(screen.getByText('ABCD-1234-WXYZ')).toBeInTheDocument()

		await user.click(screen.getByRole('tab', { name: 'Asignaciones' }))
		expect(screen.getByTestId('software-search')).toHaveTextContent('?tab=assignments')
		expect(screen.getByRole('link', { name: 'SN-PC-01' })).toHaveAttribute(
			'href',
			'/device/dev-1'
		)
		expect(screen.getByRole('link', { name: 'Juan Pérez' })).toHaveAttribute(
			'href',
			'/employee/emp-1'
		)

		await user.click(screen.getByRole('button', { name: 'Desasignar' }))
		await waitFor(() => {
			expect(
				screen.getByRole('button', { name: 'Confirmar baja' })
			).toBeInTheDocument()
		})
		await user.click(screen.getByRole('button', { name: 'Confirmar baja' }))

		await waitFor(() => {
			expect(mockUnassignSoftware).toHaveBeenCalledWith({
				id: 'asg-1',
				payload: { status: 'UNINSTALLED', notes: undefined }
			})
		})
	})

	it('muestra alerta cuando el usuario no tiene permisos en el módulo de software', () => {
		mockHasPermission.mockReturnValue(false)

		render(
			<MemoryRouter initialEntries={['/software']}>
				<SoftwareWorkspace />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('heading', { name: 'Sin permisos para el módulo de Software' })
		).toBeInTheDocument()
	})

	it('navega a las páginas /form/software-profile/* y abre el modal para aplicar perfil a equipo', async () => {
		const user = userEvent.setup()
		mockHasPermission.mockImplementation(() => true)

		render(
			<MemoryRouter initialEntries={['/software?tab=profiles']}>
				<SoftwareWorkspace />
				<RouteProbe />
			</MemoryRouter>
		)

		expect(screen.getAllByText('Estándar Base').length).toBeGreaterThan(0)

		await user.click(
			screen.getByRole('button', { name: 'Aplicar perfil Estándar Base a un equipo' })
		)
		expect(screen.getByText('Aplicar perfil estándar a equipo')).toBeInTheDocument()
		await user.click(screen.getByRole('button', { name: 'Cancelar' }))

		await user.click(screen.getByRole('button', { name: 'Nuevo perfil' }))
		expect(screen.getByTestId('software-pathname')).toHaveTextContent(
			'/form/software-profile/add'
		)
	})

	it('navega a edición de perfil estándar al pulsar editar', async () => {
		const user = userEvent.setup()
		mockHasPermission.mockImplementation(() => true)

		render(
			<MemoryRouter initialEntries={['/software?tab=profiles']}>
				<SoftwareWorkspace />
				<RouteProbe />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Editar perfil Estándar Base' }))
		expect(screen.getByTestId('software-pathname')).toHaveTextContent(
			'/form/software-profile/edit/prof-1'
		)
	})
})
