import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import { NotificationCenter } from './NotificationCenter'

const mockUseNotificationCenter = vi.fn()

vi.mock('../model/useNotificationCenter', () => ({
	useNotificationCenter: () => mockUseNotificationCenter()
}))

describe('NotificationCenter', () => {
	beforeEach(() => {
		mockUseNotificationCenter.mockReset()
	})

	it('no renderiza nada cuando el usuario no tiene fuentes de alertas habilitadas', () => {
		mockUseNotificationCenter.mockReturnValue({
			notifications: [],
			unreadCount: 0,
			totalCount: 0,
			urgentCount: 0,
			isLoading: false,
			isFetching: false,
			hasAnySource: false,
			canCheckTickets: false,
			canCheckTodos: false,
			isSeen: () => false,
			markAsSeen: vi.fn(),
			markAllAsSeen: vi.fn(),
			refresh: vi.fn()
		})

		const { container } = render(
			<MemoryRouter>
				<NotificationCenter />
			</MemoryRouter>
		)

		expect(container).toBeEmptyDOMElement()
	})

	it('muestra badge de no leídas, abre el menú, permite marcar todas como leídas y cumple axe-core', async () => {
		const user = userEvent.setup()
		const markAllAsSeen = vi.fn()
		const markAsSeen = vi.fn()

		mockUseNotificationCenter.mockReturnValue({
			notifications: [
				{
					id: 'ticket-sla-breached-1',
					category: 'sla',
					severity: 'danger',
					title: 'SLA vencido · TK-101',
					description: 'Sin enlace en agencia',
					to: '/tickets?ticket=1',
					timestamp: '2026-12-30T14:00:00.000Z'
				}
			],
			unreadCount: 1,
			totalCount: 1,
			urgentCount: 1,
			isLoading: false,
			isFetching: false,
			hasAnySource: true,
			canCheckTickets: true,
			canCheckTodos: true,
			isSeen: () => false,
			markAsSeen,
			markAllAsSeen,
			refresh: vi.fn()
		})

		const { container } = render(
			<MemoryRouter>
				<NotificationCenter />
			</MemoryRouter>
		)

		const trigger = screen.getByRole('button', { name: 'Notificaciones (1 sin leer)' })
		expect(trigger).toHaveTextContent('1')
		await expectNoA11yViolations(container)

		await user.click(trigger)

		expect(await screen.findByText('SLA vencido · TK-101')).toBeInTheDocument()
		expect(screen.getByRole('menuitem', { name: /Ver tickets/i })).toHaveAttribute(
			'href',
			'/tickets'
		)
		expect(screen.getByRole('menuitem', { name: /Ver tareas/i })).toHaveAttribute(
			'href',
			'/todos'
		)

		await user.click(screen.getByRole('button', { name: /Marcar leídas/i }))
		expect(markAllAsSeen).toHaveBeenCalledTimes(1)
	})

	it('muestra estado vacío cuando no hay alertas pendientes', async () => {
		const user = userEvent.setup()

		mockUseNotificationCenter.mockReturnValue({
			notifications: [],
			unreadCount: 0,
			totalCount: 0,
			urgentCount: 0,
			isLoading: false,
			isFetching: false,
			hasAnySource: true,
			canCheckTickets: false,
			canCheckTodos: true,
			isSeen: () => true,
			markAsSeen: vi.fn(),
			markAllAsSeen: vi.fn(),
			refresh: vi.fn()
		})

		render(
			<MemoryRouter>
				<NotificationCenter />
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Notificaciones' }))
		expect(
			await screen.findByText('Todo al día. No tienes alertas pendientes.')
		).toBeInTheDocument()
	})
})
