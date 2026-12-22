import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import ListEmployee from './ListEmployee'

const mockCleanFilters = vi.fn()
const mockApplySavedFilters = vi.fn()
const mockDownload = vi.fn()

vi.mock('@/entities/employee/employee/infra/hook/useEmployeeFilters', () => ({
	useEmployeeFilter: () => ({
		handleChange: vi.fn(),
		cleanFilters: mockCleanFilters,
		applySavedFilters: mockApplySavedFilters,
		handlePageSize: vi.fn(),
		handlePageClick: vi.fn(),
		handleMultipleChange: vi.fn(),
		handleSort: vi.fn(),
		isStillWorking: 'true',
		userName: 'amaneiro'
	})
}))

vi.mock('@/entities/employee/employee/infra/hook/useGetAllEmployee', () => ({
	useGetAllEmployees: () => ({
		data: { data: [], info: { total: 18, page: 1, totalPage: 1 } },
		isLoading: false
	})
}))

vi.mock('@/shared/lib/hooks/useDownloadExcelService', () => ({
	useDownloadExcelService: () => ({
		download: mockDownload,
		isDownloading: false
	})
}))

vi.mock('@/features/employee-filter/ui/EmployeePrimaryFilter', () => ({
	EmployeePrimaryFilter: () => <div data-testid="employee-primary-filter">Filtros empleado</div>
}))

vi.mock('@/widgets/tables/EmployeeTable', () => ({
	TableEmployeeWrapper: () => <div data-testid="employee-table-wrapper">Tabla empleados</div>
}))

describe('ListEmployee integration', () => {
	beforeEach(() => {
		localStorage.clear()
		mockCleanFilters.mockReset()
		mockApplySavedFilters.mockReset()
		mockDownload.mockReset()
	})

	it('renderiza filtros, vistas guardadas y tabla sin violaciones de accesibilidad', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/list/usuarios']}>
				<ListEmployee />
			</MemoryRouter>
		)

		expect(screen.getByTestId('employee-primary-filter')).toBeInTheDocument()
		expect(screen.getByTestId('employee-table-wrapper')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Guardar vista' }))
		await user.type(
			screen.getByRole('textbox', { name: 'Nombre de la vista de filtros' }),
			'Activos'
		)
		await user.click(screen.getByRole('button', { name: 'Confirmar guardado de vista' }))
		await user.click(screen.getByRole('button', { name: 'Activos' }))

		expect(mockApplySavedFilters).toHaveBeenCalledWith({
			isStillWorking: 'true',
			userName: 'amaneiro'
		})

		await expectNoA11yViolations(container)
	})
})
