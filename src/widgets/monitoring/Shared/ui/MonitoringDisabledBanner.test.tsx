import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MonitoringDisabledBanner } from './MonitoringDisabledBanner'

let mockCanReadSettings = true
let mockSettings: Array<{
	key: string
	value: string
	group: string
	type: string
}> = []

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: () => mockCanReadSettings
	})
}))

vi.mock('@/entities/appSettings/infra/hook/useGetAllAppSettings', () => ({
	useGetAllAppSettings: (enabled = true) => ({
		data: enabled ? mockSettings : undefined
	})
}))

describe('MonitoringDisabledBanner', () => {
	beforeEach(() => {
		mockCanReadSettings = true
		mockSettings = []
	})

	it('muestra aviso Pausado y enlace a Configuración cuando el monitoreo está apagado en settings', () => {
		mockSettings = [
			{
				key: 'DEVICE_MONITORING_ENABLED',
				value: 'false',
				group: 'device_monitoring',
				type: 'boolean'
			}
		]

		render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="device" />
			</MemoryRouter>
		)

		expect(
			screen.getByText('Monitoreo automático de dispositivos desactivado')
		).toBeInTheDocument()
		expect(screen.getByText('Pausado')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Ir a Configuración' })).toHaveAttribute(
			'href',
			'/settings'
		)
	})

	it('no muestra el aviso cuando el monitoreo está activo', () => {
		mockSettings = [
			{
				key: 'LOCATION_MONITORING_ENABLED',
				value: 'true',
				group: 'location_monitoring',
				type: 'boolean'
			}
		]

		const { container } = render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="location" />
			</MemoryRouter>
		)

		expect(container).toBeEmptyDOMElement()
	})

	it('soporta isEnabledOverride=false para usuarios sin settings:read-list', () => {
		mockCanReadSettings = false

		render(
			<MemoryRouter>
				<MonitoringDisabledBanner scope="location" isEnabledOverride={false} />
			</MemoryRouter>
		)

		expect(
			screen.getByText('Monitoreo automático de ubicaciones desactivado')
		).toBeInTheDocument()
		expect(screen.queryByRole('link', { name: 'Ir a Configuración' })).not.toBeInTheDocument()
	})
})
