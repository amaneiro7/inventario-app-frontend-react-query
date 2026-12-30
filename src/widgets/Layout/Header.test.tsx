import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/app/providers/AuthContext'
import { ThemeContext } from '@/app/providers/ThemeContext'
import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import { Header } from './Header'

const mockHasPermission = vi.fn<(permission?: Permission) => boolean>()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('@/features/notifications/ui/NotificationCenter', () => ({
	NotificationCenter: () => null
}))

describe('Header (Topbar estilo GLPI)', () => {
	beforeEach(() => {
		mockHasPermission.mockReset()
		mockHasPermission.mockReturnValue(true)
	})

	it('muestra el contexto de ruta, toggles de sidebar y menú de usuario con cierre de sesión confirmado', async () => {
		const user = userEvent.setup()
		const logout = vi.fn()
		const onToggleSidebar = vi.fn()
		const onToggleMobileMenu = vi.fn()

		const authValue = {
			auth: {
				user: {
					id: 'user-1',
					lastLoginAt: '2026-12-19T10:00:00.000Z',
					lastLoginIp: '10.10.1.50',
					employee: {
						name: 'Andres',
						lastName: 'Maneiro',
						userName: 'amaneiro'
					}
				},
				logout
			}
		} as unknown as React.ContextType<typeof AuthContext>

		const { container } = render(
			<MemoryRouter initialEntries={['/list/computer']}>
				<ThemeContext.Provider
					value={{
						theme: 'light',
						resolvedTheme: 'light',
						setTheme: vi.fn(),
						toggleTheme: vi.fn()
					}}
				>
					<AuthContext.Provider value={authValue}>
						<Header
							sidebarCollapsed={false}
							mobileMenuOpen={false}
							onToggleSidebar={onToggleSidebar}
							onToggleMobileMenu={onToggleMobileMenu}
						/>
					</AuthContext.Provider>
				</ThemeContext.Provider>
			</MemoryRouter>
		)

		expect(screen.getByText('Equipos de Computación')).toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Contraer barra lateral' }))
		expect(onToggleSidebar).toHaveBeenCalledTimes(1)

		await user.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }))
		expect(onToggleMobileMenu).toHaveBeenCalledTimes(1)

		await expectNoA11yViolations(container)

		await user.click(screen.getByRole('button', { name: 'Menú de usuario' }))
		expect(await screen.findByText(/IP: 10\.10\.1\.50/)).toBeInTheDocument()
		expect(screen.getByRole('menuitem', { name: 'Mi perfil' })).toBeInTheDocument()
		expect(
			screen.getByRole('menuitem', { name: 'Gestión de usuarios' })
		).toHaveAttribute('href', '/user-management')
		expect(screen.getByRole('menuitem', { name: 'Configuración' })).toHaveAttribute(
			'href',
			'/settings'
		)

		await user.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }))

		const confirmButton = await screen.findByRole('button', { name: 'Sí' })
		await user.click(confirmButton)
		expect(logout).toHaveBeenCalledTimes(1)
	})

	it('oculta Configuración cuando el usuario no tiene permiso SETTINGS.UPDATE', async () => {
		const user = userEvent.setup()
		mockHasPermission.mockImplementation(permission => permission === PERMISSIONS.USERS.READ_LIST)

		const authValue = {
			auth: {
				user: {
					id: 'user-2',
					employee: { name: 'Ana', lastName: 'Perez', userName: 'aperez' }
				},
				logout: vi.fn()
			}
		} as unknown as React.ContextType<typeof AuthContext>

		render(
			<MemoryRouter initialEntries={['/']}>
				<ThemeContext.Provider
					value={{
						theme: 'dark',
						resolvedTheme: 'dark',
						setTheme: vi.fn(),
						toggleTheme: vi.fn()
					}}
				>
					<AuthContext.Provider value={authValue}>
						<Header
							sidebarCollapsed
							mobileMenuOpen={false}
							onToggleSidebar={vi.fn()}
							onToggleMobileMenu={vi.fn()}
						/>
					</AuthContext.Provider>
				</ThemeContext.Provider>
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Menú de usuario' }))
		expect(await screen.findByRole('menuitem', { name: 'Gestión de usuarios' })).toBeInTheDocument()
		expect(screen.queryByRole('menuitem', { name: 'Configuración' })).not.toBeInTheDocument()
	})
})
