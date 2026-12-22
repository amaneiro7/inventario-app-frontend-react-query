import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import ListComputer from './ListComputer'

const mockCleanFilters = vi.fn()
const mockApplySavedFilters = vi.fn()
const mockDownload = vi.fn()

vi.mock('@/entities/devices/devices/infra/hook/useComputerFilters', () => ({
	useComputerFilter: () => ({
		cleanFilters: mockCleanFilters,
		applySavedFilters: mockApplySavedFilters,
		handlePageSize: vi.fn(),
		handlePageClick: vi.fn(),
		handleSort: vi.fn(),
		handleChange: vi.fn(),
		handleMultipleChange: vi.fn(),
		mainCategoryId: '1',
		serial: 'SN-123',
		statusId: '1'
	})
}))

vi.mock('@/entities/devices/devices/infra/hook/useGetAllComputerDevices', () => ({
	useGetAllComputerDevices: () => ({
		devices: { data: [], info: { total: 42, page: 1, totalPage: 2 } },
		isLoading: false
	})
}))

vi.mock('@/shared/lib/hooks/useDownloadExcelService', () => ({
	useDownloadExcelService: () => ({
		download: mockDownload,
		isDownloading: false
	})
}))

vi.mock('@/features/computer-filter/ui/ComputerPrimaryFilter', () => ({
	ComputerPrimaryFilter: () => <div data-testid="computer-primary-filter">Filtros PC</div>
}))

vi.mock('@/entities/devices/devices/infra/ui/ComputerOrderByComboBox', () => ({
	ComputerOrderByCombobox: () => <div data-testid="computer-orderby">Ordenar por</div>
}))

vi.mock('@/widgets/tables/ComputerTable/ComputerTable', () => ({
	TableWrapper: () => <div data-testid="computer-table-wrapper">Tabla computadoras</div>
}))

describe('ListComputer integration', () => {
	beforeEach(() => {
		localStorage.clear()
		mockCleanFilters.mockReset()
		mockApplySavedFilters.mockReset()
		mockDownload.mockReset()
	})

	it('renderiza pestañas de categoría, total, vistas guardadas y ejecuta limpiar/descargar cumpliendo A11y', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/list/computer']}>
				<ListComputer />
			</MemoryRouter>
		)

		expect(
			screen.getByRole('navigation', { name: 'Categorías de dispositivos' })
		).toBeInTheDocument()
		expect(screen.getByText('42 registros')).toBeInTheDocument()
		expect(screen.getByTestId('computer-primary-filter')).toBeInTheDocument()
		expect(screen.getByTestId('computer-table-wrapper')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Guardar vista' }))
		await user.type(
			screen.getByRole('textbox', { name: 'Nombre de la vista de filtros' }),
			'Activos SN'
		)
		await user.click(screen.getByRole('button', { name: 'Confirmar guardado de vista' }))
		await user.click(screen.getByRole('button', { name: 'Activos SN' }))

		expect(mockApplySavedFilters).toHaveBeenCalledWith({ serial: 'SN-123', statusId: '1' })

		await user.click(screen.getByRole('button', { name: 'Limpiar' }))
		expect(mockCleanFilters).toHaveBeenCalledTimes(1)

		await user.click(screen.getByRole('button', { name: 'Descargar' }))
		expect(mockDownload).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
