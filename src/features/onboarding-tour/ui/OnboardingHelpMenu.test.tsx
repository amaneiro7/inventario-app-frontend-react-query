import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { expectNoA11yViolations } from '@/test/a11y'
import { OnboardingHelpMenu } from './OnboardingHelpMenu'

const mockHasPermission = vi.fn<(permission?: Permission) => boolean>()
const mockStartOnboardingTour = vi.fn()

vi.mock('@/features/auth/hook/usePermissionCheck', () => ({
	usePermissionCheck: () => ({
		hasPermission: mockHasPermission,
		isLoadingPermissions: false
	})
}))

vi.mock('../lib/startOnboardingTour', () => ({
	startOnboardingTour: (...args: unknown[]) => mockStartOnboardingTour(...args)
}))

describe('OnboardingHelpMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockStartOnboardingTour.mockResolvedValue(true)
		mockHasPermission.mockReturnValue(true)
	})

	it('muestra la guía contextual de To-Do, el recorrido general y enlace a Manuales', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/todos']}>
				<OnboardingHelpMenu />
			</MemoryRouter>
		)

		const trigger = screen.getByRole('button', { name: 'Ayuda y guía rápida' })
		expect(trigger).toHaveAttribute('data-tour', 'help-menu')
		await expectNoA11yViolations(container)

		await user.click(trigger)

		const contextualItem = await screen.findByRole('menuitem', {
			name: /Guía de esta pantalla: Módulo To-Do/i
		})
		expect(
			screen.getByRole('menuitem', { name: 'Recorrido general de la aplicación' })
		).toBeInTheDocument()
		expect(
			screen.getByRole('menuitem', { name: 'Manuales y Base de Conocimiento' })
		).toHaveAttribute('href', '/knowledge-base')

		await user.click(contextualItem)
		expect(mockStartOnboardingTour).toHaveBeenCalledWith('todos', {
			userId: undefined
		})
	})

	it('oculta el acceso a Manuales cuando el usuario no tiene permiso MANUALS.READ_LIST', async () => {
		const user = userEvent.setup()
		mockHasPermission.mockImplementation(
			permission => permission !== PERMISSIONS.MANUALS.READ_LIST
		)

		render(
			<MemoryRouter initialEntries={['/']}>
				<OnboardingHelpMenu />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Ayuda y guía rápida' }))

		expect(
			await screen.findByRole('menuitem', { name: 'Recorrido general de la aplicación' })
		).toBeInTheDocument()
		expect(
			screen.queryByRole('menuitem', { name: /Guía de esta pantalla:/i })
		).not.toBeInTheDocument()
		expect(
			screen.queryByRole('menuitem', { name: 'Manuales y Base de Conocimiento' })
		).not.toBeInTheDocument()
	})
})
