import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/app/providers/AuthContext'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import PaymentSchedules from './PaymentSchedules'

const mockUseUserPermissions = vi.fn()

vi.mock('@/features/auth/hook/useUserPermissions', () => ({
	useUserPermissions: () => mockUseUserPermissions()
}))

vi.mock('@/widgets/PaymentSchedule', () => ({
	PaymentSchedulesContent: () => <div data-testid="payment-schedules-content">Calendario</div>
}))

vi.mock('@/widgets/Layout/PrivateLayout', () => ({
	PrivateLayout: ({ children }: React.PropsWithChildren) => (
		<div data-testid="private-layout">{children}</div>
	)
}))

function renderPage(auth: { isLogged: boolean; userType?: UserTypeEnum | null }) {
	const authValue = {
		auth: {
			isLogged: auth.isLogged,
			userType: auth.userType ?? null,
			user: auth.isLogged ? { userType: auth.userType ?? null } : null
		}
	} as unknown as React.ContextType<typeof AuthContext>

	return render(
		<MemoryRouter initialEntries={['/payment-schedules']}>
			<AuthContext.Provider value={authValue}>
				<Suspense fallback={<div>Cargando...</div>}>
					<PaymentSchedules />
				</Suspense>
			</AuthContext.Provider>
		</MemoryRouter>
	)
}

describe('PaymentSchedules layout selection', () => {
	beforeEach(() => {
		mockUseUserPermissions.mockReset()
	})

	it('renderiza PublicLayout con enlace Volver al Login para usuarios no autenticados', async () => {
		mockUseUserPermissions.mockReturnValue({ data: undefined, isLoading: false })

		renderPage({ isLogged: false })

		const backLink = await screen.findByRole('link', { name: /Volver al Login/i })
		expect(backLink).toHaveAttribute('href', '/login')
		expect(screen.queryByTestId('private-layout')).not.toBeInTheDocument()
		expect(await screen.findByTestId('payment-schedules-content')).toBeInTheDocument()
	})

	it('mantiene a usuarios PORTAL en PublicLayout con enlace Volver al Portal', async () => {
		mockUseUserPermissions.mockReturnValue({
			data: { userType: UserTypeEnum.PORTAL, permissions: ['tickets:read-own'] },
			isLoading: false
		})

		renderPage({ isLogged: true, userType: UserTypeEnum.PORTAL })

		const backLink = await screen.findByRole('link', { name: /Volver al Portal/i })
		expect(backLink).toHaveAttribute('href', '/portal')
		expect(screen.queryByTestId('private-layout')).not.toBeInTheDocument()
		expect(await screen.findByTestId('payment-schedules-content')).toBeInTheDocument()
	})

	it('renderiza PrivateLayout para usuarios internos STAFF con permisos', async () => {
		mockUseUserPermissions.mockReturnValue({
			data: { userType: UserTypeEnum.STAFF, permissions: ['devices:read-list'] },
			isLoading: false
		})

		renderPage({ isLogged: true, userType: UserTypeEnum.STAFF })

		expect(await screen.findByTestId('private-layout')).toBeInTheDocument()
		expect(screen.queryByRole('link', { name: /Volver al Portal/i })).not.toBeInTheDocument()
		expect(screen.queryByRole('link', { name: /Volver al Login/i })).not.toBeInTheDocument()
		expect(await screen.findByTestId('payment-schedules-content')).toBeInTheDocument()
	})
})
