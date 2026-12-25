import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useNavigationProgressStore } from '@/shared/lib/navigation/useNavigationProgressStore'
import { RouteProgressBar } from './RouteProgressBar'

function NavTrigger() {
	const navigate = useNavigate()
	return (
		<button type="button" onClick={() => navigate('/destino')}>
			Ir a destino
		</button>
	)
}

describe('RouteProgressBar', () => {
	beforeEach(() => {
		useNavigationProgressStore.getState().finishNavigation()
	})

	it('permanece oculta cuando no hay navegación pendiente', () => {
		render(
			<MemoryRouter initialEntries={['/inicio']}>
				<RouteProgressBar />
			</MemoryRouter>
		)

		expect(screen.queryByRole('status')).toBeNull()
	})

	it('muestra la barra al iniciar navegación y la oculta al finalizar o cambiar de ruta', async () => {
		render(
			<MemoryRouter initialEntries={['/inicio']}>
				<RouteProgressBar />
				<Routes>
					<Route path="/inicio" element={<NavTrigger />} />
					<Route path="/destino" element={<div>Destino</div>} />
				</Routes>
			</MemoryRouter>
		)

		act(() => {
			useNavigationProgressStore.getState().startNavigation('/destino')
		})

		expect(screen.getByRole('status')).toBeInTheDocument()
		expect(screen.getByText('Cargando sección...')).toBeInTheDocument()

		act(() => {
			screen.getByRole('button', { name: 'Ir a destino' }).click()
		})

		expect(await screen.findByText('Destino')).toBeInTheDocument()
		expect(screen.queryByRole('status')).toBeNull()
	})
})
