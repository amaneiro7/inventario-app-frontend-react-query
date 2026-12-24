import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { expectNoA11yViolations } from '@/test/a11y'
import { DeviceBulkActionsBar } from './DeviceBulkActionsBar'

const mockUseHasPermission = vi.fn<() => boolean>()

vi.mock('@/features/auth/hook/useHasPermission', () => ({
	useHasPermission: () => mockUseHasPermission()
}))

describe('DeviceBulkActionsBar', () => {
	beforeEach(() => {
		mockUseHasPermission.mockReset()
	})

	it('no renderiza nada cuando selectedCount es 0', () => {
		mockUseHasPermission.mockReturnValue(true)

		const { container } = render(
			<MemoryRouter>
				<DeviceBulkActionsBar
					selectedCount={0}
					selectedDevices={[]}
					onClearSelection={vi.fn()}
				/>
			</MemoryRouter>
		)

		expect(container).toBeEmptyDOMElement()
	})

	it('muestra acciones permitidas y cumple accesibilidad con Design System', async () => {
		const user = userEvent.setup()
		const handleClear = vi.fn()
		mockUseHasPermission.mockReturnValue(true)

		const devices = [{ id: 'dev-1', serial: 'SER-1' }] as unknown as DeviceDto[]

		const { container } = render(
			<MemoryRouter>
				<DeviceBulkActionsBar
					selectedCount={1}
					selectedDevices={devices}
					onClearSelection={handleClear}
				/>
			</MemoryRouter>
		)

		expect(screen.getByText('1 equipo seleccionado')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Crear envío' })).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Crear tareas (To-Do)' })).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Copiar seriales' })).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeInTheDocument()

		const writeText = vi.fn().mockResolvedValue(undefined)
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		})

		await user.click(screen.getByRole('button', { name: 'Copiar seriales' }))
		expect(writeText).toHaveBeenCalledWith('SER-1')

		await user.click(screen.getByRole('button', { name: 'Limpiar' }))
		expect(handleClear).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)
	})
})
