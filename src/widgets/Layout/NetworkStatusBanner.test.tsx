import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NetworkStatusBanner } from './NetworkStatusBanner'

describe('NetworkStatusBanner', () => {
	afterEach(() => {
		Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
		vi.useRealTimers()
	})

	it('muestra alerta cuando se pierde la conexión y confirmación al reconectar', () => {
		vi.useFakeTimers()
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
})
