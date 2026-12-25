import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import { KnowledgeBaseWorkspace } from './KnowledgeBaseWorkspace'

const mockHasPermission = vi.fn()
const mockUseManualsList = vi.fn()
const mockUseKnownErrorsList = vi.fn()
const mockSaveManual = vi.fn()
const mockPublishManual = vi.fn()
const mockDeleteManual = vi.fn()
const mockSaveKnownError = vi.fn()
const mockIncrementOccurrence = vi.fn()
const mockVerifyKnownError = vi.fn()
const mockDeleteKnownError = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/entities/category/infra/hook/useGetAllCategory', () => ({
	useGetAllCategory: () => ({ data: { data: [], info: { total: 0, page: 1, totalPage: 0 } } })
}))

vi.mock('@/entities/model/models/infra/hook/useGetAllModel', () => ({
	useGetAllModel: () => ({ data: { data: [], info: { total: 0, page: 1, totalPage: 0 } } })
}))

vi.mock('@/entities/software/infra/useSoftwareQueries', () => ({
	useSoftwareList: () => ({ data: { data: [], info: { total: 0, page: 1, totalPage: 0 } } })
}))

vi.mock(
	'@/entities/devices/features/operatingSystem/operatingSystemFamily/infra/hook/useGetAllOperatingSystem',
	() => ({
		useGetAllOperatingSystemFamily: () => ({
			data: { data: [], info: { total: 0, page: 1, totalPage: 0 } }
		})
	})
)

vi.mock('@/entities/knowledgeBase/infra/useKnowledgeBaseQueries', () => ({
	useKnowledgeBaseDashboard: () => ({
		data: {
			totals: {
				totalManuals: 1,
				publishedManuals: 1,
				draftManuals: 0,
				archivedManuals: 0,
				totalKnownErrors: 1,
				verifiedKnownErrors: 1,
				unverifiedKnownErrors: 0,
				totalOccurrences: 3
			},
			manualsByStatus: [{ key: 'PUBLISHED', count: 1 }],
			manualsByFormat: [{ key: 'MARKDOWN', count: 1 }],
			knownErrorsBySeverity: [{ key: 'HIGH', count: 1 }],
			knownErrorsByStatus: [{ key: 'WORKAROUND', count: 1 }],
			topRecurringKnownErrors: [],
			recentPublishedManuals: []
		},
		isLoading: false,
		isError: false,
		refetch: vi.fn()
	}),
	useManualsList: (params: unknown, enabled = true) =>
		enabled
			? mockUseManualsList(params)
			: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
	useKnownErrorsList: (params: unknown, enabled = true) =>
		enabled
			? mockUseKnownErrorsList(params)
			: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
	useSaveManualMutation: () => ({ mutateAsync: mockSaveManual, isPending: false }),
	usePublishManualMutation: () => ({ mutateAsync: mockPublishManual, isPending: false }),
	useDeleteManualMutation: () => ({ mutateAsync: mockDeleteManual, isPending: false }),
	useSaveKnownErrorMutation: () => ({ mutateAsync: mockSaveKnownError, isPending: false }),
	useIncrementKnownErrorOccurrenceMutation: () => ({
		mutateAsync: mockIncrementOccurrence,
		isPending: false
	}),
	useVerifyKnownErrorMutation: () => ({ mutateAsync: mockVerifyKnownError, isPending: false }),
	useDeleteKnownErrorMutation: () => ({ mutateAsync: mockDeleteKnownError, isPending: false }),
	useDownloadManualPdfMutation: () => ({ mutateAsync: vi.fn(), isPending: false })
}))

function KbRouteProbe() {
	const { pathname, search } = useLocation()
	return (
		<>
			<output data-testid="kb-pathname">{pathname}</output>
			<output data-testid="kb-search">{search}</output>
		</>
	)
}

describe('KnowledgeBaseWorkspace', () => {
	beforeEach(() => {
		vi.clearAllMocks()

		mockUseManualsList.mockReturnValue({
			data: {
				data: [
					{
						id: 'man-1',
						title: 'Manual VPN Corporativa',
						slug: 'manual-vpn',
						summary: 'Pasos de conexión remota',
						manualType: 'CONFIGURATION',
						format: 'HYBRID',
						content: '## Paso 1\nAbrir cliente VPN.',
						documentVersion: '1.2',
						status: 'DRAFT',
						hasFile: true,
						fileName: 'vpn-guide.pdf',
						updatedAt: '2026-06-15'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		mockUseKnownErrorsList.mockReturnValue({
			data: {
				data: [
					{
						id: 'ke-1',
						code: 'ERR-VPN-01',
						technicalCode: 'ERR_CONNECTION_RESET',
						title: 'Desconexión de túnel VPN',
						symptoms: 'Se desconecta luego de 30 segundos',
						rootCause: 'MTU incompatible en enlace',
						resolutionSteps: 'Ajustar MTU a 1380',
						severity: 'CRITICAL',
						status: 'ACTIVE',
						occurrenceCount: 4,
						updatedAt: '2026-06-16'
					}
				],
				info: { total: 1, page: 1, totalPage: 1 }
			},
			isLoading: false,
			isError: false,
			refetch: vi.fn()
		})

		const allowed = new Set<string>([
			PERMISSIONS.MANUALS.READ_LIST,
			PERMISSIONS.MANUALS.CREATE,
			PERMISSIONS.MANUALS.UPDATE,
			PERMISSIONS.MANUALS.PUBLISH,
			PERMISSIONS.MANUALS.DOWNLOAD,
			PERMISSIONS.MANUALS.DELETE,
			PERMISSIONS.KNOWN_ERRORS.READ_LIST,
			PERMISSIONS.KNOWN_ERRORS.CREATE,
			PERMISSIONS.KNOWN_ERRORS.UPDATE,
			PERMISSIONS.KNOWN_ERRORS.VERIFY,
			PERMISSIONS.KNOWN_ERRORS.DELETE
		])

		mockHasPermission.mockImplementation((permission?: string) =>
			permission ? allowed.has(permission) : true
		)
	})

	it('renderiza manuales, KPIs y cumple accesibilidad con axe-core', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/knowledge-base']}>
				<main>
					<h1>Base de Conocimiento</h1>
					<KnowledgeBaseWorkspace />
				</main>
			</MemoryRouter>
		)

		expect(screen.getByText('Manual VPN Corporativa')).toBeInTheDocument()
		expect(screen.getByText('v1.2')).toBeInTheDocument()
		expect(screen.getByText('PDF')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Nuevo manual' })).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})

	it('permite cambiar a Errores Conocidos, incrementar ocurrencia (+1) y verificar estado', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/knowledge-base']}>
				<KnowledgeBaseWorkspace />
				<KbRouteProbe />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('tab', { name: 'Errores Conocidos' }))
		expect(screen.getByTestId('kb-search')).toHaveTextContent('?tab=known-errors')
		expect(screen.getByText('ERR-VPN-01')).toBeInTheDocument()
		expect(screen.getByText('Desconexión de túnel VPN')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Sumar ocurrencia a ERR-VPN-01' }))
		expect(mockIncrementOccurrence).toHaveBeenCalledWith('ke-1')

		await user.click(screen.getByRole('button', { name: 'Verificar ERR-VPN-01' }))
		await user.click(screen.getByRole('button', { name: 'Actualizar estado' }))

		await waitFor(() => {
			expect(mockVerifyKnownError).toHaveBeenCalledWith({
				id: 'ke-1',
				status: 'MITIGATED'
			})
		})
	})

	it('muestra alerta cuando el usuario carece de permisos en Base de Conocimiento', () => {
		mockHasPermission.mockReturnValue(false)

		render(
			<MemoryRouter initialEntries={['/knowledge-base']}>
				<KnowledgeBaseWorkspace />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('heading', { name: 'Sin permisos para la Base de Conocimiento' })
		).toBeInTheDocument()
	})

	it('navega a /form/manual/* y /form/known-error/* desde los paneles', async () => {
		const user = userEvent.setup()

		const { unmount } = render(
			<MemoryRouter initialEntries={['/knowledge-base?tab=manuals']}>
				<KnowledgeBaseWorkspace />
				<KbRouteProbe />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Nuevo manual' }))
		expect(screen.getByTestId('kb-pathname')).toHaveTextContent('/form/manual/add')
		unmount()

		const editManualRender = render(
			<MemoryRouter initialEntries={['/knowledge-base?tab=manuals']}>
				<KnowledgeBaseWorkspace />
				<KbRouteProbe />
			</MemoryRouter>
		)
		await user.click(screen.getByRole('button', { name: 'Editar Manual VPN Corporativa' }))
		expect(screen.getByTestId('kb-pathname')).toHaveTextContent('/form/manual/edit/man-1')
		editManualRender.unmount()

		const addKeRender = render(
			<MemoryRouter initialEntries={['/knowledge-base?tab=known-errors']}>
				<KnowledgeBaseWorkspace />
				<KbRouteProbe />
			</MemoryRouter>
		)
		await user.click(screen.getByRole('button', { name: 'Nuevo error conocido' }))
		expect(screen.getByTestId('kb-pathname')).toHaveTextContent('/form/known-error/add')
		addKeRender.unmount()

		render(
			<MemoryRouter initialEntries={['/knowledge-base?tab=known-errors']}>
				<KnowledgeBaseWorkspace />
				<KbRouteProbe />
			</MemoryRouter>
		)
		await user.click(screen.getByRole('button', { name: 'Editar ERR-VPN-01' }))
		expect(screen.getByTestId('kb-pathname')).toHaveTextContent('/form/known-error/edit/ke-1')
	})
})
