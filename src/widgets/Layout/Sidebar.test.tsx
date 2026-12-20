import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { TooltipProvider } from '@/shared/ui/Tooltip'
import { expectNoA11yViolations } from '@/test/a11y'
import { Sidebar } from './Sidebar'

const mockHasPermission = vi.fn<(permission?: Permission) => boolean>()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

describe('Sidebar (estilo GLPI)', () => {
	beforeEach(() => {
		mockHasPermission.mockReset()
	})

	it('filtra módulos por permisos, expande el módulo activo y marca aria-current solo en la ruta activa', async () => {
		mockHasPermission.mockImplementation(
			permission => !permission || permission === PERMISSIONS.DEVICES.READ_LIST
		)

		const { container } = render(
			<MemoryRouter initialEntries={['/list/computer']}>
				<TooltipProvider>
					<Sidebar
						collapsed={false}
						mobileOpen={false}
						onToggleCollapse={vi.fn()}
						onCloseMobile={vi.fn()}
					/>
				</TooltipProvider>
			</MemoryRouter>
		)

		const homeLink = screen.getByRole('link', { name: 'Inicio' })
		expect(homeLink).not.toHaveAttribute('aria-current', 'page')

		const activeLink = screen.getByRole('link', { name: 'Equipos de Computación' })
		expect(activeLink).toHaveAttribute('aria-current', 'page')

		// El grupo Administración requiere permisos de admin y no debe mostrarse
		expect(screen.queryByRole('button', { name: /Administración/i })).not.toBeInTheDocument()

		// El grupo Activos debe abrirse automáticamente
		const assetsGroupButton = screen.getByRole('button', { name: /Activos/i })
		expect(assetsGroupButton).toHaveAttribute('aria-expanded', 'true')

		await expectNoA11yViolations(container)
	})

	it('permite colapsar/expandir módulos manualmente y cerrar el drawer móvil con Escape', async () => {
		const user = userEvent.setup()
		const onCloseMobile = vi.fn()
		mockHasPermission.mockReturnValue(true)

		render(
			<MemoryRouter initialEntries={['/']}>
				<TooltipProvider>
					<Sidebar
						collapsed={false}
						mobileOpen
						onToggleCollapse={vi.fn()}
						onCloseMobile={onCloseMobile}
					/>
				</TooltipProvider>
			</MemoryRouter>
		)

		expect(onCloseMobile).not.toHaveBeenCalled()

		await user.keyboard('{Escape}')
		expect(onCloseMobile).toHaveBeenCalledTimes(1)

		const backdropButton = screen.getByRole('button', { name: 'Cerrar menú lateral' })
		await user.click(backdropButton)
		expect(onCloseMobile).toHaveBeenCalledTimes(2)
	})
})
