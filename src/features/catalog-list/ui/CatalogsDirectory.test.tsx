import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import { CatalogsDirectory } from './CatalogsDirectory'

const mockHasPermission = vi.fn()
const mockUseGetAllBrands = vi.fn()
const mockUseGetAllProcessor = vi.fn()
const mockUseGetAllOperatingSystem = vi.fn()
const mockUseGetAllCargo = vi.fn()
const mockUseGetAllUnidad = vi.fn()
const mockUseGetAllCity = vi.fn()
const mockUseGetAllSites = vi.fn()
const mockUseGetAllISPLink = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/brand/infra/hooks/useGetAllBrand', () => ({
	useGetAllBrands: (query: unknown) => mockUseGetAllBrands(query)
}))

vi.mock('@/entities/devices/features/processor/infra/hooks/useGetAllProcessors', () => ({
	useGetAllProcessor: (query: unknown) => mockUseGetAllProcessor(query)
}))

vi.mock(
	'@/entities/devices/features/operatingSystem/operatingSystem/infra/hook/useGetAllOperatingSystem',
	() => ({
		useGetAllOperatingSystem: (query: unknown) => mockUseGetAllOperatingSystem(query)
	})
)

vi.mock('@/entities/employee/cargo/infra/hook/useGetAllCargo', () => ({
	useGetAllCargo: (query: unknown) => mockUseGetAllCargo(query)
}))

vi.mock('@/entities/employee/unidad/infra/hook/useGetAllUnidad', () => ({
	useGetAllUnidad: (query: unknown) => mockUseGetAllUnidad(query)
}))

vi.mock('@/entities/locations/city/infra/hook/useGetAllCity', () => ({
	useGetAllCity: (query: unknown) => mockUseGetAllCity(query)
}))

vi.mock('@/entities/locations/site/infra/hook/useGetAllSite', () => ({
	useGetAllSites: (query: unknown) => mockUseGetAllSites(query)
}))

vi.mock('@/entities/locations/ispLinks/infra/hook/useGetAllISPLink', () => ({
	useGetAllISPLink: (query: unknown) => mockUseGetAllISPLink(query)
}))

function LocationSearchProbe() {
	const { search } = useLocation()
	return <output data-testid="search-params">{search}</output>
}

describe('CatalogsDirectory', () => {
	beforeEach(() => {
		vi.clearAllMocks()

		const defaultResponse = {
			data: {
				data: [],
				info: { total: 0, page: 1, totalPage: 0 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		}

		mockUseGetAllBrands.mockReturnValue({
			data: {
				data: [
					{
						id: 'brand-1',
						name: 'Lenovo',
						categories: [{ id: 'cat-1', name: 'Laptops', mainCategoryId: 'mc-1' }],
						updatedAt: '2026-06-15T12:00:00.000Z'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseGetAllProcessor.mockReturnValue({
			data: {
				data: [
					{
						id: 'proc-1',
						name: 'Intel Core i7-13700',
						productCollection: 'Core i7',
						numberModel: '13700',
						cores: 16,
						threads: true,
						frequency: '2.10 GHz',
						createdAt: '2026-06-15T12:00:00.000Z',
						updatedAt: '2026-06-15T12:00:00.000Z'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseGetAllOperatingSystem.mockReturnValue(defaultResponse)
		mockUseGetAllCargo.mockReturnValue(defaultResponse)
		mockUseGetAllUnidad.mockReturnValue(defaultResponse)
		mockUseGetAllCity.mockReturnValue(defaultResponse)
		mockUseGetAllSites.mockReturnValue(defaultResponse)
		mockUseGetAllISPLink.mockReturnValue(defaultResponse)

		const allowedPermissions = new Set<string>([
			PERMISSIONS.BRANDS.READ_LIST,
			PERMISSIONS.BRANDS.CREATE,
			PERMISSIONS.BRANDS.READ,
			PERMISSIONS.PROCESSORS.READ_LIST,
			PERMISSIONS.PROCESSORS.READ
		])
		mockHasPermission.mockImplementation((permission?: string) =>
			permission ? allowedPermissions.has(permission) : true
		)
	})

	it('renderiza pestañas permitidas, filas del catálogo, enlaces de acción y cumple accesibilidad', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/list/catalogs']}>
				<main>
					<h1>Catálogos del Sistema</h1>
					<CatalogsDirectory />
				</main>
			</MemoryRouter>
		)

		expect(screen.getByRole('tab', { name: 'Marcas' })).toHaveAttribute('aria-selected', 'true')
		expect(screen.getByRole('tab', { name: 'Procesadores' })).toBeInTheDocument()
		expect(screen.queryByRole('tab', { name: 'Cargos' })).not.toBeInTheDocument()

		expect(screen.getByRole('heading', { level: 2, name: 'Marcas' })).toBeInTheDocument()
		expect(screen.getByText('Lenovo')).toBeInTheDocument()
		expect(screen.getByText('Laptops')).toBeInTheDocument()

		expect(screen.getByRole('link', { name: 'Nueva marca' })).toHaveAttribute(
			'href',
			'/form/brand/add'
		)
		expect(screen.getByRole('link', { name: 'Editar marca Lenovo' })).toHaveAttribute(
			'href',
			'/form/brand/edit/brand-1'
		)

		await expectNoA11yViolations(container)
	})

	it('sincroniza la pestaña activa con ?tab= y oculta acciones de creación sin permiso', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/list/catalogs']}>
				<CatalogsDirectory />
				<LocationSearchProbe />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('tab', { name: 'Procesadores' }))

		expect(screen.getByTestId('search-params')).toHaveTextContent('?tab=processor')
		expect(screen.getByText('Intel Core i7-13700')).toBeInTheDocument()
		expect(screen.getByText('16 núcleos · 2.10 GHz')).toBeInTheDocument()
		expect(screen.queryByRole('link', { name: 'Nuevo procesador' })).not.toBeInTheDocument()
		expect(
			screen.getByRole('link', { name: 'Editar procesador Intel Core i7-13700' })
		).toHaveAttribute('href', '/form/processor/edit/proc-1')
	})

	it('filtra por búsqueda y permite limpiar el campo', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/list/catalogs?tab=brand']}>
				<CatalogsDirectory />
			</MemoryRouter>
		)

		const searchInput = screen.getByLabelText('Buscar en Marcas')
		await user.type(searchInput, 'Dell')

		await waitFor(() => {
			expect(mockUseGetAllBrands).toHaveBeenLastCalledWith(
				expect.objectContaining({ name: 'Dell', pageNumber: 1 })
			)
		})

		await user.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }))
		expect(searchInput).toHaveValue('')
	})

	it('muestra alerta accesible cuando el usuario no tiene permisos para consultar catálogos', async () => {
		mockHasPermission.mockReturnValue(false)

		const { container } = render(
			<MemoryRouter initialEntries={['/list/catalogs']}>
				<CatalogsDirectory />
			</MemoryRouter>
		)

		expect(screen.getByRole('alert')).toHaveTextContent(
			'Sin permisos para consultar catálogos'
		)
		await expectNoA11yViolations(container)
	})

	it('muestra alerta de error con acción de reintento cuando falla la consulta', async () => {
		const user = userEvent.setup()
		const refetch = vi.fn()
		mockUseGetAllBrands.mockReturnValue({
			data: undefined,
			isLoading: false,
			isError: true,
			refetch
		})

		const { container } = render(
			<MemoryRouter initialEntries={['/list/catalogs?tab=brand']}>
				<main>
					<h1>Catálogos del Sistema</h1>
					<CatalogsDirectory />
				</main>
			</MemoryRouter>
		)

		expect(screen.getByRole('alert')).toHaveTextContent(
			'No se pudo cargar el catálogo de Marcas'
		)
		await user.click(screen.getByRole('button', { name: 'Reintentar' }))
		expect(refetch).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
