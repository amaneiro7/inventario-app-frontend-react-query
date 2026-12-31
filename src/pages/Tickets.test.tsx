import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import Tickets from './Tickets'

vi.mock('@/features/tickets/ui/TicketsConsoleWorkspace', () => ({
	TicketsConsoleWorkspace: () => (
		<section aria-label="Consola de Mesa de Ayuda">Consola mockeada</section>
	)
}))

describe('Tickets page (/tickets)', () => {
	it('renderiza encabezado, breadcrumb y la consola de tickets sin violaciones de accesibilidad', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/tickets']}>
				<main>
					<Tickets />
				</main>
			</MemoryRouter>
		)

		expect(document.title).toBe('Mesa de Ayuda y Tickets')
		expect(
			screen.getByRole('heading', { level: 1, name: 'Mesa de Ayuda y Tickets' })
		).toBeInTheDocument()
		expect(screen.getByText('Consola mockeada')).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
