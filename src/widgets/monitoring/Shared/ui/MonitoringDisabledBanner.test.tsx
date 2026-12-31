import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MonitoringDisabledBanner } from './MonitoringDisabledBanner'

let mockCanReadSettings = true
let mockMonitoringStatus:
	| {
			deviceMonitoring: { enabled: boolean }
			locationMonitoring: { enabled: boolean }
	  }
	| undefined

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: () => mockCanReadSettings
	})
}))

vi.mock('@/entities/appSettings/infra/hook/useMonitoringStatus', () => ({
	useMonitoringStatus: (enabled = true) => ({
		data: enabled ? mockMonitoringStatus : undefined
	})
}))

describe('MonitoringDisabledBanner', () => {
	beforeEach(() => {
		mockCanReadSettings = true
		mockMonitoringStatus = undefined
	})

	it('muestra aviso Pausado para usuarios de monitoreo sin settings:read-list cuando enabled es false', () => {
		mockCanReadSettings = false
		mockMonitoringStatus = {
			deviceMonitoring: { enabled: false },
			locationMonitoring: { enabled: true }
		}

		render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="device" />
			</MemoryRouter>
		)

		expect(
			screen.getByText('Monitoreo automático de dispositivos desactivado')
		).toBeInTheDocument()
		expect(screen.getByText('Pausado')).toBeInTheDocument()
		expect(screen.queryByRole('link', { name: 'Ir a Configuración' })).not.toBeInTheDocument()
	})

	it('muestra enlace a Configuración cuando tiene settings:read-list y ubicación está apagada', () => {
		mockCanReadSettings = true
		mockMonitoringStatus = {
			deviceMonitoring: { enabled: true },
			locationMonitoring: { enabled: false }
		}

		render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="location" />
			</MemoryRouter>
		)

		expect(
			screen.getByText('Monitoreo automático de ubicaciones desactivado')
		).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Ir a Configuración' })).toHaveAttribute(
			'href',
			'/settings'
		)
	})

	it('no muestra el aviso cuando el monitoreo está activo', () => {
		mockMonitoringStatus = {
			deviceMonitoring: { enabled: true },
			locationMonitoring: { enabled: true }
		}

		const { container } = render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="location" />
			</MemoryRouter>
		)

		expect(container).toBeEmptyDOMElement()
	})
})
