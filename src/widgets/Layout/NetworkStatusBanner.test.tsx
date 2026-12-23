import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as healthService from '@/shared/api/healthService'
import { NetworkStatusBanner } from './NetworkStatusBanner'

describe('NetworkStatusBanner', () => {
	afterEach(() => {
		Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
		vi.restoreAllMocks()
		vi.useRealTimers()
	})

	it('muestra alerta cuando se pierde la conexión y confirmación al reconectar', () => {
		vi.useFakeTimers()
		vi.spyOn(healthService, 'fetchBackendHealth').mockResolvedValue(null)
		Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })

		render(<NetworkStatusBanner />)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()

		act(() => {
			Object.defineProperty(navigator, 'onLine', { value: false, configurable: true })
			window.dispatchEvent(new Event('offline'))
		})

		expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión a la red')

		act(() => {
			Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
			window.dispatchEvent(new Event('online'))
		})

		expect(screen.getByRole('alert')).toHaveTextContent('Conexión restablecida')

		act(() => {
			vi.advanceTimersByTime(4500)
		})

		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
	})

	it('muestra aviso cuando GET /api/v1/health reporta estado degraded o error', async () => {
		vi.spyOn(healthService, 'fetchBackendHealth').mockResolvedValue({
			status: 'degraded',
			timestamp: '2026-12-22T22:00:00.000Z',
			uptimeSeconds: 120,
			services: { postgres: 'ok', redis: 'down' }
		})

		render(<NetworkStatusBanner />)

		await waitFor(() => {
			expect(screen.getByRole('alert')).toHaveTextContent('Rendimiento degradado en el servidor')
			expect(screen.getByRole('alert')).toHaveTextContent('redis: down')
		})
	})
})
