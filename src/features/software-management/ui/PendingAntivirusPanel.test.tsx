import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { PendingAntivirusPanel } from './PendingAntivirusPanel'

const mutateAsyncMock = vi.fn().mockResolvedValue({ message: 'Asignado' })
const refetchMock = vi.fn()

vi.mock('@/entities/locations/locations/infra/ui/LocationComboBox', () => ({
	LocationCombobox: () => <div data-testid="location-combobox" />
}))

vi.mock('@/entities/software/infra/useSoftwareQueries', () => ({
	usePendingSoftwareDevices: () => ({
		data: {
			data: [
				{
					id: 'dev-100',
					serial: 'SN-AV-001',
					activo: 'ACT-100',
					statusId: '1',
					statusName: 'En Uso',
					categoryId: '1',
					categoryName: 'Computadoras',
					brandName: 'Dell',
					modelName: 'OptiPlex 7010',
					computerName: 'PC-SEC-01',
					ipAddress: '10.10.20.5',
					locationId: 'loc-1',
					locationName: 'Piso 2',
					siteName: 'Sede Principal',
					employeeId: 'emp-1',
					employeeName: 'Ana Pérez',
					employeeUserName: 'aperez',
					createdAt: '2026-12-30T10:00:00.000Z',
					updatedAt: '2026-12-30T10:00:00.000Z'
				}
			],
			total: 1,
			page: 1,
			pageSize: 25,
			totalPages: 1,
			availableTargetSoftware: [
				{
					id: 'sw-eset',
					name: 'ESET Endpoint',
					publisher: 'ESET',
					softwareType: 'ANTIVIRUS',
					approvalStatus: 'APPROVED'
				}
			]
		},
		isLoading: false,
		isFetching: false,
		isError: false,
		refetch: refetchMock
	}),
	useAssignSoftwareMutation: () => ({
		mutateAsync: mutateAsyncMock,
		isPending: false
	})
}))

describe('PendingAntivirusPanel', () => {
	beforeEach(() => {
		mutateAsyncMock.mockClear()
	})

	it('renderiza equipos pendientes, enlace al equipo y permite marcar antivirus instalado en 1 clic', async () => {
		const { container } = render(
			<MemoryRouter>
				<PendingAntivirusPanel canAssign />
			</MemoryRouter>
		)

		expect(screen.getByText('Pendientes de Antivirus')).toBeInTheDocument()
		expect(screen.getByText('1 equipo(s)')).toBeInTheDocument()

		const deviceLink = screen.getByRole('link', { name: 'PC-SEC-01' })
		expect(deviceLink).toHaveAttribute('href', '/device/dev-100')

		fireEvent.click(screen.getByRole('button', { name: 'Marcar instalado' }))
		expect(mutateAsyncMock).toHaveBeenCalledWith({
			softwareId: 'sw-eset',
			deviceId: 'dev-100',
			notes: 'Antivirus verificado e instalado desde Pendientes de Antivirus'
		})

		await expectNoA11yViolations(container)
	})

	it('oculta selector y muestra badge Solo lectura cuando canAssign es false', () => {
		render(
			<MemoryRouter>
				<PendingAntivirusPanel canAssign={false} />
			</MemoryRouter>
		)

		expect(screen.queryByLabelText('Antivirus a instalar (1 clic)')).not.toBeInTheDocument()
		expect(screen.queryByRole('button', { name: 'Marcar instalado' })).not.toBeInTheDocument()
		expect(screen.getByText('Solo lectura')).toBeInTheDocument()
	})
})
