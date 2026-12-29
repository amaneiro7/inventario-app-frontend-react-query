import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PrivateLayout } from './PrivateLayout'

vi.mock('./Sidebar', () => ({
	Sidebar: ({
		collapsed,
		onToggleCollapse
	}: {
		collapsed: boolean
		onToggleCollapse: () => void
	}) => (
		<aside aria-label="Barra lateral de módulos" data-collapsed={String(collapsed)}>
			<button type="button" onClick={onToggleCollapse}>
				Toggle sidebar
			</button>
		</aside>
	)
}))

vi.mock('./Header', () => ({
	Header: ({ onToggleSidebar }: { onToggleSidebar: () => void }) => (
		<header>
			<button type="button" onClick={onToggleSidebar}>
				Toggle header sidebar
			</button>
		</header>
	)
}))

vi.mock('./Main', () => ({
	Main: ({ children }: React.PropsWithChildren) => <main id="main-content">{children}</main>
}))

vi.mock('./Footer', () => ({
	Footer: () => <footer>Pie de página</footer>
}))

vi.mock('./NetworkStatusBanner', () => ({
	NetworkStatusBanner: () => null
}))

describe('PrivateLayout', () => {
	beforeEach(() => {
		window.localStorage.clear()
	})

	it('renderiza la barra lateral GLPI, enlace de salto y contenido principal', async () => {
		render(
			<PrivateLayout>
				<div>Contenido principal</div>
			</PrivateLayout>
		)

		expect(await screen.findByLabelText('Barra lateral de módulos')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Saltar al contenido principal' })).toHaveAttribute(
			'href',
			'#main-content'
		)
		expect(await screen.findByText('Contenido principal')).toBeInTheDocument()
		expect(await screen.findByText('Pie de página')).toBeInTheDocument()
	})

	it('persiste el estado colapsado del menú lateral en localStorage', async () => {
		const user = userEvent.setup()
		render(
			<PrivateLayout>
				<div>Contenido principal</div>
			</PrivateLayout>
		)

		const sidebar = await screen.findByLabelText('Barra lateral de módulos')
		expect(sidebar).toHaveAttribute('data-collapsed', 'false')

		await user.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
		expect(sidebar).toHaveAttribute('data-collapsed', 'true')
		expect(window.localStorage.getItem('glpi-sidebar-collapsed')).toBe('true')

		await user.click(await screen.findByRole('button', { name: 'Toggle header sidebar' }))
		expect(sidebar).toHaveAttribute('data-collapsed', 'false')
		expect(window.localStorage.getItem('glpi-sidebar-collapsed')).toBe('false')
	})
})
