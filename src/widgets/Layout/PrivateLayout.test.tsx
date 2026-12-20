import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/app/providers/AuthContext'
import { ThemeContext } from '@/app/providers/ThemeContext'
import { PrivateLayout } from './PrivateLayout'

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: () => true,
		isLoadingPermissions: false
	})
}))

function renderWithProviders(ui: React.ReactElement) {
	const authValue = {
		auth: {
			user: {
				id: 'user-1',
				employee: { name: 'Andres', lastName: 'Maneiro', userName: 'amaneiro' }
			},
			logout: vi.fn()
		}
	} as unknown as React.ContextType<typeof AuthContext>

	return render(
		<MemoryRouter initialEntries={['/']}>
			<ThemeContext.Provider
				value={{
					theme: 'light',
					resolvedTheme: 'light',
					setTheme: vi.fn(),
					toggleTheme: vi.fn()
				}}
			>
				<AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>
			</ThemeContext.Provider>
		</MemoryRouter>
	)
}

describe('PrivateLayout (feature flag VITE_NAV_LAYOUT)', () => {
	it('renderiza la barra lateral GLPI cuando layoutMode es glpi', async () => {
		renderWithProviders(
			<PrivateLayout layoutMode="glpi">
				<div>Contenido principal</div>
			</PrivateLayout>
		)

		expect(
			await screen.findByLabelText('Barra lateral de módulos', {}, { timeout: 4000 })
		).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Saltar al contenido principal' })).toHaveAttribute(
			'href',
			'#main-content'
		)
		expect(screen.getByText('Contenido principal')).toBeInTheDocument()
	})

	it('renderiza el encabezado clásico cuando layoutMode es legacy', async () => {
		renderWithProviders(
			<PrivateLayout layoutMode="legacy">
				<div>Contenido clásico</div>
			</PrivateLayout>
		)

		expect(
			await screen.findByRole('navigation', { name: 'Navegación de usuario' }, { timeout: 4000 })
		).toBeInTheDocument()
		expect(
			await screen.findByRole(
				'button',
				{ name: 'Botón para cerrar sesión del usuario' },
				{ timeout: 4000 }
			)
		).toBeInTheDocument()
		expect(screen.queryByLabelText('Barra lateral de módulos')).not.toBeInTheDocument()
		expect(screen.getByText('Contenido clásico')).toBeInTheDocument()
	})
})
