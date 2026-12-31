import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '@/test/a11y'
import LegacyTickets from './LegacyTickets'

describe('LegacyTickets page (/legacy-tickets)', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('renderiza la bandeja inicial con muestra local, KPIs y cumple axe-core', async () => {
		const { container } = render(
			<MemoryRouter initialEntries={['/legacy-tickets']}>
				<main>
					<LegacyTickets />
				</main>
			</MemoryRouter>
		)

		expect(document.title).toBe('Tickets SharePoint (Legacy)')
		expect(
			screen.getByRole('heading', { level: 1, name: 'Tickets SharePoint (Legacy)' })
		).toBeInTheDocument()
		expect(screen.getByText('Muestra local de demostración')).toBeInTheDocument()
		expect(screen.getByText('Walkaren Paredes')).toBeInTheDocument()
		expect(screen.getByText('Andres Maneiro')).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})

	it('filtra por búsqueda, estatus y SLA vencido, y permite limpiar filtros', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/legacy-tickets']}>
				<main>
					<LegacyTickets />
				</main>
			</MemoryRouter>
		)

		await user.selectOptions(screen.getByLabelText('Estatus'), 'Finalizado')
		expect(screen.getByText('Walkaren Paredes')).toBeInTheDocument()
		expect(screen.queryByText('Andres Maneiro')).not.toBeInTheDocument()

		await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
		expect(screen.getByText('Andres Maneiro')).toBeInTheDocument()

		await user.click(screen.getByLabelText('Mostrar solo casos con SLA vencido'))
		expect(screen.getByText('Andres Maneiro')).toBeInTheDocument()
		expect(screen.queryByText('Walkaren Paredes')).not.toBeInTheDocument()
	})

	it('abre el modal de detalle sanitizado sin violaciones de accesibilidad', async () => {
		const user = userEvent.setup()

		const { container } = render(
			<MemoryRouter initialEntries={['/legacy-tickets']}>
				<main>
					<LegacyTickets />
				</main>
			</MemoryRouter>
		)

		await user.click(screen.getByRole('button', { name: 'Ver detalle del ticket 108294' }))

		expect(
			screen.getByRole('heading', { level: 2, name: /Ticket #108294/i })
		).toBeInTheDocument()
		expect(
			screen.getByText('Revisión de enlace de agencia y configuración de estación de trabajo.')
		).toBeInTheDocument()

		await expectNoA11yViolations(container)

		await user.click(screen.getByRole('button', { name: 'Cerrar detalle del ticket' }))
	})

	it('permite cargar archivos JSON de SharePoint y maneja errores de formato', async () => {
		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={['/legacy-tickets']}>
				<main>
					<LegacyTickets />
				</main>
			</MemoryRouter>
		)

		const input = screen.getByLabelText('Cargar archivos JSON de tickets')

		const validJson = new File(
			[
				JSON.stringify({
					d: {
						results: [
							{
								Id: 200501,
								Title: 'mrodriguez',
								Nombre: 'María Rodríguez',
								Zona: 'Agencia Valencia',
								Prioridad: 'Alta',
								Status: 'En Proceso',
								GroupsDepId: 3576,
								descripcion: 'Solicitud cargada desde archivo JSON.'
							}
						]
					}
				})
			],
			'Items-abril.json',
			{ type: 'application/json' }
		)
		Object.defineProperty(validJson, 'text', {
			value: async () =>
				JSON.stringify({
					d: {
						results: [
							{
								Id: 200501,
								Title: 'mrodriguez',
								Nombre: 'María Rodríguez',
								Zona: 'Agencia Valencia',
								Prioridad: 'Alta',
								Status: 'En Proceso',
								GroupsDepId: 3576,
								descripcion: 'Solicitud cargada desde archivo JSON.'
							}
						]
					}
				})
		})

		await user.upload(input, validJson)

		await waitFor(() => {
			expect(screen.getByText('María Rodríguez')).toBeInTheDocument()
		})
		expect(screen.getByText('Items-abril.json')).toBeInTheDocument()

		const badFile = new File(['{invalid json'], 'Items.json', { type: 'application/json' })
		Object.defineProperty(badFile, 'text', { value: async () => '{invalid json' })

		await user.upload(input, badFile)
		await waitFor(() => {
			expect(screen.getByRole('alert')).toHaveTextContent(
				'Error al procesar la fuente de tickets'
			)
		})

		await user.click(screen.getByRole('button', { name: 'Usar muestra' }))
		expect(screen.getByText('Walkaren Paredes')).toBeInTheDocument()
	})
})
