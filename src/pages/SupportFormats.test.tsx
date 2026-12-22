import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/app/providers/AuthContext'
import { expectNoA11yViolations } from '@/test/a11y'
import SupportFormats from './SupportFormats'

vi.mock('@/entities/employee/employee/infra/ui/EmployeeComboBox', () => ({
	EmployeeCombobox: ({ label }: { label?: string }) => (
		<div data-testid="employee-combobox">{label ?? 'Empleado'}</div>
	)
}))

vi.mock('@/entities/devices/devices/infra/ui/DeviceComboBox', () => ({
	DeviceCombobox: () => <div data-testid="device-combobox">Dispositivo</div>
}))

describe('SupportFormats page', () => {
	it('integra Seo, DynamicBreadcrumb, PageTitle y pestañas accesibles', async () => {
		const authValue = {
			auth: {
				user: {
					employee: { name: 'Andres', lastName: 'Maneiro' }
				}
			}
		} as unknown as React.ContextType<typeof AuthContext>

		const { container } = render(
			<MemoryRouter initialEntries={['/support-formats']}>
				<AuthContext.Provider value={authValue}>
					<SupportFormats />
				</AuthContext.Provider>
			</MemoryRouter>
		)

		expect(document.title).toBe('Formatos de Soporte Técnico')
		expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
		expect(screen.getByText('Formatos de Soporte')).toBeInTheDocument()
		expect(
			screen.getByRole('heading', { level: 1, name: /Formatos de Soporte Técnico/i })
		).toBeInTheDocument()

		expect(
			screen.getByRole('tab', { name: 'Control de Instalación de Equipos' })
		).toBeInTheDocument()
		expect(screen.getByRole('tab', { name: 'Traslado de Activos' })).toBeInTheDocument()
		expect(screen.getByRole('tab', { name: 'Análisis de Capacidad' })).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
