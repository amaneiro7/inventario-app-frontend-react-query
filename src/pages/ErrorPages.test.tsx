import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { expectNoA11yViolations } from '@/test/a11y'
import { NotFoundState } from '@/widgets/FormContainer/NotFoundState'
import UnauthorizedPage from './403'
import NotFound from './404'
import ErrorPage from './500'

describe('Páginas de error y fallbacks (dark mode + A11y)', () => {
	it('renderiza página 403 con tokens semánticos del tema y enlace al inicio sin violaciones', async () => {
		const { container } = render(
			<MemoryRouter>
				<UnauthorizedPage />
			</MemoryRouter>
		)

		expect(container.querySelector('main')?.className).toContain('bg-background')
		expect(screen.getByRole('heading', { level: 1, name: 'Acceso Denegado' })).toBeInTheDocument()
		expect(screen.getByRole('link', { name: /Volver al inicio/i })).toHaveAttribute('href', '/')
		await expectNoA11yViolations(container)
	})

	it('renderiza página 404 con tokens semánticos del tema y enlace al inicio sin violaciones', async () => {
		const { container } = render(
			<MemoryRouter>
				<NotFound />
			</MemoryRouter>
		)

		expect(container.querySelector('main')?.className).toContain('bg-background')
		expect(
			screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })
		).toBeInTheDocument()
		expect(screen.getByRole('link', { name: /Volver al inicio/i })).toHaveAttribute('href', '/')
		await expectNoA11yViolations(container)
	})

	it('renderiza página 500 sin depender de Router y ejecuta onReset', async () => {
		const user = userEvent.setup()
		const handleReset = vi.fn()

		const { container } = render(<ErrorPage onReset={handleReset} />)
		expect(container.querySelector('main')?.className).toContain('bg-background')

		await user.click(screen.getByRole('button', { name: 'Vuelva a intentar' }))
		expect(handleReset).toHaveBeenCalledTimes(1)
		expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')

		await expectNoA11yViolations(container)
	})

	it('renderiza WidgetErrorFallback y NotFoundState con tokens semánticos y accesibilidad', async () => {
		const user = userEvent.setup()
		const handleReset = vi.fn()

		const { container } = render(
			<div>
				<WidgetErrorFallback message="Error al cargar" onReset={handleReset} />
				<NotFoundState />
			</div>
		)

		expect(screen.getByRole('alert')).toHaveTextContent('Error al cargar')
		await user.click(screen.getByRole('button', { name: 'Reintentar' }))
		expect(handleReset).toHaveBeenCalledTimes(1)
		expect(screen.getByText('No se encontró el elemento')).toBeInTheDocument()

		await expectNoA11yViolations(container)
	})
})
